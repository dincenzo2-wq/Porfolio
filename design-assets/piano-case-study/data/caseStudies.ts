import {
  Lightbulb,
  ListChecks,
  Moon,
  Palette,
  Scissors,
  Sun,
  Video,
  type LucideIcon,
} from 'lucide-react';

import pianoCover from '../images/piano-cover-wide.jpg';
import pianoKeys from '../images/piano-keys-closeup.jpg';
import pianoHands from '../images/piano-hands-playing.jpg';
import pianoWood from '../images/piano-wood-detail.jpg';
import pianoSheet from '../images/piano-sheet-music.jpg';
import pianoPedal from '../images/piano-pedal-detail.jpg';
import pianoRoom from '../images/piano-room-wide.jpg';

import twilightSmile from '../../../src/assets/images/frame_twilight_smile_1794594694410.jpg';
import desertSilhouette from '../../../src/assets/images/reel_desert_silhouette_1794581941944.jpg';
import duskMotion from '../../../src/assets/images/frame_dusk_motion_1794594695412.jpg';
import saigonNeon from '../../../src/assets/images/reel_saigon_neon_1794581940924.jpg';
import crimsonStage from '../../../src/assets/images/frame_crimson_stage_1794594695664.jpg';
import monochromeStage from '../../../src/assets/images/reel_monochrome_stage_1794581942937.jpg';

export interface CaseStudyStep {
  label: string;
  icon: LucideIcon;
}

export interface CaseStudyResult {
  value: string;
  label: string;
}

export interface CaseStudyImage {
  src: string;
  alt: string;
  /** CSS object-position for the 4:5 crop. */
  position?: string;
}

export interface CaseStudy {
  id: string;
  tabLabel: string;
  italicLabel: string;
  title: string;
  meta: string[];
  challenge: string;
  approach: string;
  steps: CaseStudyStep[];
  results: CaseStudyResult[];
  /** Local MP4/WebM path or YouTube / Vimeo / Drive embed URL; empty hides video CTAs. */
  videoUrl: string;
  /** Poster shown in the 16:9 video frame before playing. */
  videoPoster: string;
  /** Six cropped stills shown under the video frame. */
  images: CaseStudyImage[];
  /** Structured project facts (optional; falls back to meta when omitted). */
  client?: string;
  year?: string;
  role?: string;
  deliverables?: string[];
  /** Short cover summary + large editorial pull quote. */
  summary?: string;
  pullQuote?: string;
}

/**
 * Sample case studies rendered in the public "Dá»± Ã¡n" section.
 * Swap copy, images, video URLs and numbers here when real project data is ready.
 */
export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'quiet-corners',
    tabLabel: 'Quiet Corners',
    italicLabel: 'Piano Showroom Film',
    title: 'QUIET CORNERS',
    meta: ['PIANO SHOWROOM', 'VIDEO THÆ¯Æ NG HIá»†U', 'Bá»˜ áº¢NH EDITORIAL', '2026'],
    summary:
      'Phim thÆ°Æ¡ng hiá»‡u vÃ  bá»™ áº£nh editorial cho showroom piano â€” Ã¡nh sÃ¡ng cuá»‘i ngÃ y, cháº¥t liá»‡u gá»— vÃ  nhá»¯ng khoáº£ng láº·ng trong khÃ´ng gian sá»‘ng.',
    pullQuote:
      'KhÃ´ng cáº§n ká»ƒ ká»¹ thuáº­t. Chá»‰ cáº§n Ä‘á»ƒ ngÆ°á»i xem cáº£m nháº­n Ä‘Æ°á»£c sá»± thÆ° giÃ£n cá»§a cÃ¢y Ä‘Ã n trong khÃ´ng gian sá»‘ng.',
    challenge:
      'Ná»™i dung vá» Ä‘Ã n piano thÆ°á»ng náº·ng thÃ´ng sá»‘ ká»¹ thuáº­t, khÃ³ giÃºp ngÆ°á»i xem cáº£m nháº­n Ä‘Æ°á»£c sá»± thÆ° giÃ£n vÃ  váº» Ä‘áº¹p cá»§a cÃ¢y Ä‘Ã n trong khÃ´ng gian sá»‘ng hiá»‡n Ä‘áº¡i.',
    approach:
      'Khai thÃ¡c Ã¡nh sÃ¡ng tá»± nhiÃªn cuá»‘i ngÃ y, káº¿t há»£p cÃ¡c gÃ³c mÃ¡y cáº­n cháº¥t liá»‡u gá»—, chuyá»ƒn Ä‘á»™ng phÃ­m mÆ°á»£t vÃ  Ã¢m thanh thu trá»±c tiáº¿p táº¡i chá»— Ä‘á»ƒ ká»ƒ cÃ¢u chuyá»‡n nhÆ° má»™t gÃ³c nghá»‰ ngÆ¡i sau giá» lÃ m.',
    steps: [
      { label: 'Chá»n phÃ­m Ä‘Ã n', icon: Lightbulb },
      { label: 'Ãnh sÃ¡ng cá»­a sá»•', icon: Sun },
      { label: 'Quay cáº­n phÃ­m', icon: Video },
      { label: 'Chá»‰nh mÃ u gá»—', icon: Palette },
    ],
    results: [
      { value: '12+', label: 'Khung hÃ¬nh piano' },
      { value: '4K50', label: 'Chuáº©n mÃ u Ä‘iá»‡n áº£nh' },
    ],
    client: 'Piano Showroom',
    year: '2026',
    role: 'Quay phim Â· Dá»±ng phim Â· Chá»‰nh mÃ u',
    deliverables: ['Phim thÆ°Æ¡ng hiá»‡u 16:9', 'Bá»™ áº£nh editorial piano', 'Báº£n cáº¯t dá»c 9:16'],
    // Piano footage not delivered yet; poster & stills are piano assets, video CTAs stay hidden.
    videoUrl: '',
    videoPoster: pianoCover,
    images: [
      {
        src: pianoHands,
        alt: 'BÃ n tay ngÆ°á»i chÆ¡i piano dÆ°á»›i Ã¡nh sÃ¡ng cá»­a sá»•',
        position: '50% 50%',
      },
      {
        src: pianoKeys,
        alt: 'Cáº­n cáº£nh phÃ­m Ä‘Ã n piano trong náº¯ng chiá»u',
        position: '50% 50%',
      },
      {
        src: pianoSheet,
        alt: 'Báº£n nháº¡c má»Ÿ trÃªn ká»‡ Ä‘Ã n grand piano',
        position: '50% 50%',
      },
      {
        src: pianoWood,
        alt: 'Chi tiáº¿t khung Ä‘á»“ng, dÃ¢y Ä‘Ã n vÃ  bÃºa Ä‘Ã n piano',
        position: '50% 50%',
      },
      {
        src: pianoPedal,
        alt: 'Chi tiáº¿t ba bÃ n Ä‘áº¡p Ä‘á»“ng vÃ  chÃ¢n Ä‘Ã n piano trÃªn sÃ n gá»—',
        position: '50% 50%',
      },
      {
        src: pianoRoom,
        alt: 'CÃ¢y Ä‘Ã n upright piano trong gÃ³c phÃ²ng ngáº­p náº¯ng',
        position: '50% 50%',
      },
    ],
  },
  {
    id: 'saigon-neon',
    tabLabel: 'Saigon Neon',
    italicLabel: 'Commercial Film',
    title: 'SAIGON NEON',
    meta: ['THá»œI TRANG ÄÆ¯á»œNG PHá»', 'TVC NGáº®N', 'REELS', '2026'],
    summary:
      'Chuá»—i video ngáº¯n nhá»‹p cáº¯t nhanh vÃ  bá»™ áº£nh tÄ©nh cho bá»™ sÆ°u táº­p thá»i trang Ä‘Æ°á»ng phá»‘ â€” láº¥y Ã¡nh sÃ¡ng thá»±c táº¿ SÃ i GÃ²n vá» Ä‘Ãªm lÃ m cháº¥t liá»‡u.',
    pullQuote:
      'Nhá»‹p cáº¯t nhanh, Ã¡nh sÃ¡ng thá»±c táº¿ SÃ i GÃ²n vá» Ä‘Ãªm, tÃ´ng mÃ u tÆ°Æ¡ng pháº£n máº¡nh giá»¯a video dá»c vÃ  áº£nh tÄ©nh.',
    challenge:
      'ThÆ°Æ¡ng hiá»‡u cáº§n bá»™ hÃ¬nh áº£nh ra máº¯t bá»™ sÆ°u táº­p má»›i mang nÄƒng lÆ°á»£ng Ä‘Ã´ thá»‹ ban Ä‘Ãªm nhÆ°ng váº«n giá»¯ Ä‘Æ°á»£c Ä‘á»™ sáº¡ch vÃ  sáº¯c nÃ©t cá»§a cháº¥t liá»‡u sáº£n pháº©m.',
    approach:
      'Sáº£n xuáº¥t chuá»—i video ngáº¯n nhá»‹p cáº¯t nhanh káº¿t há»£p Ã¡nh sÃ¡ng thá»±c táº¿ táº¡i SÃ i GÃ²n vá» Ä‘Ãªm, Ä‘á»“ng bá»™ tÃ´ng mÃ u tÆ°Æ¡ng pháº£n máº¡nh giá»¯a video dá»c vÃ  bá»™ áº£nh tÄ©nh.',
    steps: [
      { label: 'Tiá»n ká»³', icon: ListChecks },
      { label: 'Quay Ä‘Ãªm', icon: Moon },
      { label: 'Dá»±ng nhá»‹p', icon: Scissors },
      { label: 'Háº­u ká»³', icon: Palette },
    ],
    results: [
      { value: '2.4M+', label: 'LÆ°á»£t xem' },
      { value: '+115%', label: 'Truy cáº­p trang' },
    ],
    videoUrl: '/videos/dem-khong-ngu.mp4',
    videoPoster: saigonNeon,
    images: [
      {
        src: saigonNeon,
        alt: 'Háº»m SÃ i GÃ²n vá» Ä‘Ãªm sau mÆ°a',
        position: '50% 52%',
      },
      {
        src: duskMotion,
        alt: 'Chuyá»ƒn Ä‘á»™ng trÃªn phá»‘ lÃºc cháº¡ng váº¡ng',
        position: '46% 40%',
      },
      {
        src: crimsonStage,
        alt: 'SÃ¢n kháº¥u Ä‘á» dÆ°á»›i Ã¡nh Ä‘Ã¨n',
        position: '50% 44%',
      },
      {
        src: twilightSmile,
        alt: 'ChÃ¢n dung Ä‘Ãªm bÃªn Ã¡nh Ä‘Ã¨n thÃ nh phá»‘',
        position: '55% 34%',
      },
      {
        src: monochromeStage,
        alt: 'VÅ© cÃ´ng dÆ°á»›i luá»“ng sÃ¡ng',
        position: '50% 42%',
      },
      {
        src: desertSilhouette,
        alt: 'Xe lao Ä‘i trong Ä‘Ãªm',
        position: '55% 63%',
      },
    ],
  },
];
