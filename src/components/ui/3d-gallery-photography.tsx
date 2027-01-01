/**
 * InfiniteGallery — 3D photography gallery.
 *
 * Based on "3D Gallery Photography" by moazamtrade on 21st.dev
 * (https://21st.dev/@moazamtrade/components/3d-gallery-photography),
 * source provided by the site owner. Adapted for this portfolio with
 * performance and interaction fixes, keeping the original visual effect
 * (cloth curve, depth blur, fade, hover wave):
 *
 * - speed / zSpacing / visibleCount / falloff are actually forwarded to
 *   the scene and used (the original demo props were dropped).
 * - Velocity and plane positions live in refs and meshes are updated
 *   imperatively in useFrame — no React state updates per frame
 *   (the original setScrollVelocity in useFrame re-rendered at ~60fps).
 * - Wheel input only adds gallery velocity; it never preventDefaults,
 *   so the page keeps scrolling. Listeners attach to this component's
 *   own container, not document.querySelector('canvas').
 * - Arrow keys only act while the gallery is in the viewport and the
 *   user is not typing in a form field.
 * - Touch: horizontal drag drives the gallery, vertical swipe still
 *   scrolls the page (touch-action: pan-y).
 * - Textures load behind Suspense with a static fallback, use
 *   SRGBColorSpace, and materials/textures/geometry are disposed.
 * - Blur shader reduced from 25 taps to 9 and scaled down on small
 *   screens; DPR is capped (<= 1.5 on mobile).
 * - Motion is continuous by design (site owner's request): the gallery
 *   starts flying as soon as textures are ready, keeps moving while
 *   hovered and while scrolled off-screen, and interaction impulses
 *   always decay back to a positive base velocity — never to zero.
 *   The only stops are the explicit `paused` prop (pause button /
 *   prefers-reduced-motion in the hero) and the browser throttling
 *   requestAnimationFrame in a hidden tab; returning resumes in place
 *   with no position reset.
 */
import {
  Component,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';

export type GalleryImageItem = string | { src: string; alt?: string };

interface FadeSettings {
  fadeIn: { start: number; end: number };
  fadeOut: { start: number; end: number };
}

interface BlurSettings {
  blurIn: { start: number; end: number };
  blurOut: { start: number; end: number };
  maxBlur: number;
}

export interface InfiniteGalleryProps {
  images: GalleryImageItem[];
  speed?: number;
  zSpacing?: number;
  visibleCount?: number;
  falloff?: { near: number; far: number };
  fadeSettings?: FadeSettings;
  blurSettings?: BlurSettings;
  /** Freeze autoplay/interaction motion (rendering also stops). */
  paused?: boolean;
  /** Static content shown while textures load / if WebGL fails. */
  fallback?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

interface PlaneData {
  index: number;
  z: number;
  imageIndex: number;
  x: number;
  y: number;
}

/** Continuous forward speed the gallery always returns to. */
const baseVelocityFor = (speed: number) => 1.9 * speed;
/** Velocity floor: interaction can slow the gallery, never stop/reverse it. */
const minVelocityFor = (speed: number) => baseVelocityFor(speed) * 0.75;
const MAX_VELOCITY = 16;

const createClothMaterial = () =>
  new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: {
      map: { value: null },
      opacity: { value: 0 },
      blurAmount: { value: 0 },
      scrollForce: { value: 0 },
      time: { value: 0 },
      isHovered: { value: 0 },
    },
    vertexShader: `
      uniform float scrollForce;
      uniform float time;
      uniform float isHovered;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec3 pos = position;

        // Smooth curving based on scroll force (original cloth effect).
        float curveIntensity = scrollForce * 0.3;
        float distanceFromCenter = length(pos.xy);
        float curve = distanceFromCenter * distanceFromCenter * curveIntensity;

        float ripple1 = sin(pos.x * 2.0 + scrollForce * 3.0) * 0.02;
        float ripple2 = sin(pos.y * 2.5 + scrollForce * 2.0) * 0.015;
        float clothEffect = (ripple1 + ripple2) * abs(curveIntensity) * 2.0;

        // Flag-like wave while hovered.
        float flagWave = 0.0;
        if (isHovered > 0.5) {
          float wavePhase = pos.x * 3.0 + time * 8.0;
          float dampening = smoothstep(-0.5, 0.5, pos.x);
          flagWave = sin(wavePhase) * 0.1 * dampening;
          flagWave += sin(pos.x * 5.0 + time * 12.0) * 0.03 * dampening;
        }

        pos.z -= (curve + clothEffect + flagWave);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
      }
    `,
    fragmentShader: `
      uniform sampler2D map;
      uniform float opacity;
      uniform float blurAmount;
      uniform float scrollForce;
      varying vec2 vUv;

      void main() {
        vec4 color = texture2D(map, vUv);

        // 3x3 blur (9 taps instead of the original 25) — same look,
        // far cheaper on mobile GPUs.
        if (blurAmount > 0.01) {
          vec2 texelSize = 1.0 / vec2(textureSize(map, 0));
          vec4 blurred = vec4(0.0);
          float total = 0.0;
          for (float x = -1.0; x <= 1.0; x += 1.0) {
            for (float y = -1.0; y <= 1.0; y += 1.0) {
              vec2 offset = vec2(x, y) * texelSize * blurAmount * 2.0;
              float weight = 1.0 / (1.0 + length(vec2(x, y)));
              blurred += texture2D(map, vUv + offset) * weight;
              total += weight;
            }
          }
          color = blurred / total;
        }

        float curveHighlight = abs(scrollForce) * 0.05;
        color.rgb += vec3(curveHighlight * 0.1);
        gl_FragColor = vec4(color.rgb, color.a * opacity);
      }
    `,
  });

interface GallerySceneProps {
  images: { src: string; alt: string }[];
  speed: number;
  zSpacing: number;
  visibleCount: number;
  falloff: { near: number; far: number };
  fadeSettings: FadeSettings;
  blurSettings: BlurSettings;
  blurScale: number;
  offsetScale: number;
  paused: boolean;
  /** Shared mutable interaction state owned by the DOM wrapper. */
  interaction: React.MutableRefObject<{
    velocity: number;
    parallaxX: number;
    parallaxY: number;
  }>;
  onReady: () => void;
}

function GalleryScene({
  images,
  speed,
  zSpacing,
  visibleCount,
  falloff,
  fadeSettings,
  blurSettings,
  blurScale,
  offsetScale,
  paused,
  interaction,
  onReady,
}: GallerySceneProps) {
  const gl = useThree((state) => state.gl);
  const textures = useTexture(images.map((img) => img.src));
  const meshRefs = useRef<(THREE.Mesh | null)[]>([]);
  const hoveredRef = useRef(-1);
  const readyRef = useRef(false);

  const depthRange = Math.max(zSpacing * visibleCount, 1);
  const totalImages = images.length;

  const materials = useMemo(
    () => Array.from({ length: visibleCount }, () => createClothMaterial()),
    [visibleCount]
  );
  const geometry = useMemo(() => new THREE.PlaneGeometry(1, 1, 24, 24), []);

  // Deterministic spatial distribution: golden-angle spiral so frames
  // spread across all four quadrants (the original pattern clustered
  // almost everything below centre) and never sit dead-centre.
  const spatialPositions = useMemo(() => {
    const positions: { x: number; y: number }[] = [];
    for (let i = 0; i < visibleCount; i++) {
      const angle = i * 2.399963 + 0.6; // golden angle, fixed seed
      const radius = 1.35 + (i % 5) * 0.58;
      positions.push({
        x: Math.cos(angle) * radius * 1.55 * offsetScale,
        y: Math.sin(angle) * radius * 1.0 * offsetScale,
      });
    }
    return positions;
  }, [visibleCount, offsetScale]);

  const planesRef = useRef<PlaneData[]>([]);
  useEffect(() => {
    planesRef.current = Array.from({ length: visibleCount }, (_, i) => ({
      index: i,
      z: (depthRange / Math.max(visibleCount, 1)) * i,
      imageIndex: totalImages > 0 ? i % totalImages : 0,
      x: spatialPositions[i]?.x ?? 0,
      y: spatialPositions[i]?.y ?? 0,
    }));
  }, [depthRange, spatialPositions, totalImages, visibleCount]);

  // Texture colour space + anisotropy; dispose GPU resources on unmount.
  useEffect(() => {
    const maxAnisotropy = Math.min(4, gl.capabilities.getMaxAnisotropy());
    textures.forEach((texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = maxAnisotropy;
      texture.needsUpdate = true;
    });
    if (!readyRef.current) {
      readyRef.current = true;
      onReady();
    }
  }, [textures, gl, onReady]);

  useEffect(
    () => () => {
      materials.forEach((material) => material.dispose());
      geometry.dispose();
      textures.forEach((texture) => texture.dispose());
    },
    [materials, geometry, textures]
  );

  useFrame((state, delta) => {
    if (paused) return;
    const dt = Math.min(delta, 0.05);
    const stateRef = interaction.current;
    const baseVelocity = baseVelocityFor(speed);

    // Continuous motion: velocity always eases back to the positive
    // base speed. Wheel/drag/key impulses only add on top of it and
    // decay into it — there is no idle wait and no full stop, whether
    // the pointer is hovering the hero or the page is scrolled away.
    stateRef.velocity += (baseVelocity - stateRef.velocity) * Math.min(1, dt * 1.6);
    const velocity = THREE.MathUtils.clamp(
      stateRef.velocity,
      minVelocityFor(speed),
      MAX_VELOCITY
    );
    stateRef.velocity = velocity;

    // Gentle pointer parallax on the camera.
    const camera = state.camera;
    camera.position.x += (stateRef.parallaxX * 0.45 - camera.position.x) * Math.min(1, dt * 3);
    camera.position.y += (-stateRef.parallaxY * 0.3 - camera.position.y) * Math.min(1, dt * 3);
    camera.lookAt(0, 0, -12);

    const time = state.clock.getElapsedTime();
    const scrollForce = THREE.MathUtils.clamp(velocity * 0.14, -1.2, 1.2);
    const imageAdvance = totalImages > 0 ? visibleCount % totalImages || totalImages : 0;

    planesRef.current.forEach((plane, i) => {
      const mesh = meshRefs.current[i];
      const material = materials[i];
      if (!mesh || !material) return;

      let newZ = plane.z + velocity * dt;
      if (newZ >= depthRange) {
        const wraps = Math.floor(newZ / depthRange);
        newZ -= depthRange * wraps;
        if (imageAdvance > 0 && totalImages > 0) {
          plane.imageIndex = (plane.imageIndex + wraps * imageAdvance) % totalImages;
        }
      } else if (newZ < 0) {
        const wraps = Math.ceil(-newZ / depthRange);
        newZ += depthRange * wraps;
        if (imageAdvance > 0 && totalImages > 0) {
          plane.imageIndex =
            (((plane.imageIndex - wraps * imageAdvance) % totalImages) + totalImages) %
            totalImages;
        }
      }
      plane.z = newZ;

      const texture = textures[plane.imageIndex];
      if (!texture) return;
      const image = texture.image as { width?: number; height?: number } | undefined;
      const aspect = image?.width && image?.height ? image.width / image.height : 16 / 10;
      const planeHeight = 1.95;
      mesh.scale.set(planeHeight * aspect, planeHeight, 1);
      // All planes live in front of the camera: z=0 is far, z=depthRange is at the lens.
      mesh.position.set(plane.x, plane.y, plane.z - depthRange);
      mesh.visible = true;

      // Fade + blur from normalized depth (fadeSettings/blurSettings),
      // additionally windowed by falloff distance from the camera.
      const normalized = plane.z / depthRange;
      let opacity = 1;
      if (normalized < fadeSettings.fadeIn.start) opacity = 0;
      else if (normalized <= fadeSettings.fadeIn.end) {
        opacity =
          (normalized - fadeSettings.fadeIn.start) /
          Math.max(fadeSettings.fadeIn.end - fadeSettings.fadeIn.start, 0.0001);
      } else if (normalized >= fadeSettings.fadeOut.start && normalized <= fadeSettings.fadeOut.end) {
        opacity =
          1 -
          (normalized - fadeSettings.fadeOut.start) /
            Math.max(fadeSettings.fadeOut.end - fadeSettings.fadeOut.start, 0.0001);
      } else if (normalized > fadeSettings.fadeOut.end) opacity = 0;

      const distanceAhead = depthRange - plane.z; // >0 in front of camera
      if (distanceAhead > falloff.far) opacity = 0;
      else if (distanceAhead > falloff.far * 0.72) {
        opacity *= 1 - (distanceAhead - falloff.far * 0.72) / (falloff.far * 0.28);
      }
      if (distanceAhead < -falloff.near) opacity = 0;
      else if (distanceAhead < falloff.near) {
        opacity *= Math.max(0, (distanceAhead + falloff.near) / (falloff.near * 2));
      }
      opacity = THREE.MathUtils.clamp(opacity, 0, 1);

      let blur = 0;
      if (normalized <= blurSettings.blurIn.end) {
        const progress =
          (normalized - blurSettings.blurIn.start) /
          Math.max(blurSettings.blurIn.end - blurSettings.blurIn.start, 0.0001);
        blur = blurSettings.maxBlur * (1 - THREE.MathUtils.clamp(progress, 0, 1));
      } else if (normalized >= blurSettings.blurOut.start) {
        const progress =
          (normalized - blurSettings.blurOut.start) /
          Math.max(blurSettings.blurOut.end - blurSettings.blurOut.start, 0.0001);
        blur = blurSettings.maxBlur * THREE.MathUtils.clamp(progress, 0, 1);
      }

      material.uniforms.map.value = texture;
      material.uniforms.opacity.value = opacity;
      material.uniforms.blurAmount.value = blur * blurScale;
      material.uniforms.time.value = time;
      material.uniforms.scrollForce.value = scrollForce;
      material.uniforms.isHovered.value = hoveredRef.current === i ? 1 : 0;
    });
  });

  if (totalImages === 0) return null;

  return (
    <>
      {Array.from({ length: visibleCount }, (_, i) => (
        <mesh
          key={i}
          ref={(mesh) => {
            meshRefs.current[i] = mesh;
          }}
          geometry={geometry}
          material={materials[i]}
          visible={false}
          onPointerEnter={() => {
            hoveredRef.current = i;
          }}
          onPointerLeave={() => {
            if (hoveredRef.current === i) hoveredRef.current = -1;
          }}
        />
      ))}
    </>
  );
}

class GalleryErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export default function InfiniteGallery({
  images,
  speed = 1,
  zSpacing = 3,
  visibleCount = 12,
  falloff = { near: 3.5, far: 30 },
  fadeSettings = {
    fadeIn: { start: 0.02, end: 0.22 },
    fadeOut: { start: 0.78, end: 0.97 },
  },
  blurSettings = {
    blurIn: { start: 0.0, end: 0.18 },
    blurOut: { start: 0.82, end: 1.0 },
    maxBlur: 5.0,
  },
  paused = false,
  fallback = null,
  className = 'h-96 w-full',
  style,
}: InfiniteGalleryProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  // Starts above base velocity so the gallery is visibly flying on the
  // first rendered frame, then settles into the continuous base speed —
  // no interaction or idle wait needed.
  const interactionRef = useRef({
    velocity: baseVelocityFor(speed) * 1.7,
    parallaxX: 0,
    parallaxY: 0,
  });
  const inViewRef = useRef(true);
  const [webglSupported, setWebglSupported] = useState(true);
  const [texturesReady, setTexturesReady] = useState(false);
  const [isSmallScreen] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 640
  );

  const normalizedImages = useMemo(
    () =>
      images
        .map((img) =>
          typeof img === 'string' ? { src: img, alt: '' } : { src: img.src, alt: img.alt ?? '' }
        )
        .filter((img) => img.src && img.src.trim().length > 0),
    [images]
  );

  const handleReady = useCallback(() => setTexturesReady(true), []);

  useEffect(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl =
        canvas.getContext('webgl2') ||
        canvas.getContext('webgl') ||
        canvas.getContext('experimental-webgl');
      if (!gl) setWebglSupported(false);
    } catch {
      setWebglSupported(false);
    }
  }, []);

  // Interaction: wheel adds velocity but never blocks page scroll;
  // horizontal drag drives the gallery; vertical touch scrolls the page.
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const state = interactionRef.current;

    const onWheel = (event: WheelEvent) => {
      // No preventDefault: the page keeps scrolling, the gallery just
      // picks up speed as you pass through the hero. Scrolling up can
      // only ease it toward the floor velocity, never stop/reverse it.
      state.velocity = THREE.MathUtils.clamp(
        state.velocity + event.deltaY * 0.006 * speed,
        minVelocityFor(speed),
        MAX_VELOCITY
      );
    };

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    const onPointerDown = (event: PointerEvent) => {
      dragging = true;
      lastX = event.clientX;
      lastY = event.clientY;
    };
    const onPointerMove = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      state.parallaxX = ((event.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
      state.parallaxY = ((event.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
      if (!dragging) return;
      const dx = event.clientX - lastX;
      const dy = event.clientY - lastY;
      lastX = event.clientX;
      lastY = event.clientY;
      // Horizontal drag for touch/pen (vertical swipe scrolls the page
      // via touch-action: pan-y); mouse drag may use both axes.
      const delta = event.pointerType === 'mouse' ? dx - dy : dx;
      if (delta !== 0) {
        state.velocity = THREE.MathUtils.clamp(
          state.velocity + delta * 0.045 * speed,
          minVelocityFor(speed),
          MAX_VELOCITY
        );
      }
    };
    const endDrag = () => {
      dragging = false;
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (!inViewRef.current) return;
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      const target = event.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      event.preventDefault();
      state.velocity = THREE.MathUtils.clamp(
        state.velocity + (event.key === 'ArrowRight' ? 3.2 : -3.2) * speed,
        minVelocityFor(speed),
        MAX_VELOCITY
      );
    };

    container.addEventListener('wheel', onWheel, { passive: true });
    container.addEventListener('pointerdown', onPointerDown);
    container.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('pointerdown', onPointerDown);
      container.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [speed]);

  // Track visibility only to scope the arrow-key handler. Rendering
  // deliberately does NOT pause off-screen: the owner wants the frames
  // to have kept moving while the visitor is further down the page, so
  // scrolling back up never finds a frozen hero. (DPR/plane caps above
  // bound the GPU cost; a hidden tab is throttled by the browser.)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? false;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  if (!webglSupported || normalizedImages.length === 0) {
    return (
      <div className={className} style={style} aria-hidden="true">
        {fallback}
      </div>
    );
  }

  const effectiveVisibleCount = isSmallScreen ? Math.min(visibleCount, 8) : visibleCount;

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ touchAction: 'pan-y', ...style }}
      aria-hidden="true"
    >
      {!texturesReady && <div className="absolute inset-0">{fallback}</div>}
      <GalleryErrorBoundary fallback={fallback}>
        {/* Cross-fade from the static fallback into the already-moving
            gallery once textures land — no frozen first frame. */}
        <div
          className="absolute inset-0"
          style={{
            opacity: texturesReady ? 1 : 0,
            transition: 'opacity 700ms ease-out',
          }}
        >
        <Canvas
          camera={{ position: [0, 0, 0], fov: 55, near: 0.1, far: 80 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
          dpr={isSmallScreen ? [1, 1.5] : [1, 1.75]}
          frameloop={paused ? 'never' : 'always'}
          style={{ touchAction: 'pan-y' }}
        >
          <Suspense fallback={null}>
            <GalleryScene
              images={normalizedImages}
              speed={speed}
              zSpacing={zSpacing}
              visibleCount={effectiveVisibleCount}
              falloff={falloff}
              fadeSettings={fadeSettings}
              blurSettings={blurSettings}
              blurScale={isSmallScreen ? 0.45 : 1}
              offsetScale={isSmallScreen ? 0.5 : 1.15}
              paused={paused}
              interaction={interactionRef}
              onReady={handleReady}
            />
          </Suspense>
        </Canvas>
        </div>
      </GalleryErrorBoundary>
    </div>
  );
}
