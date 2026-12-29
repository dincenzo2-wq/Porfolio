/**
 * Dev-only comment layer: pin sticky notes on any element of the page.
 * Mounted only when import.meta.env.DEV. Never included in production builds.
 *
 * Usage:
 *  - Click the floating button (bottom-right) to enter comment mode.
 *  - Click any element to drop a note, type, Ctrl+Enter or Save.
 *  - The list button shows all notes for this page; "Copy feedback" copies
 *    a markdown report of every note to the clipboard for the AI agent.
 *  - Notes persist in localStorage per page path.
 */

type Note = {
  id: string;
  sel: string;
  fallbackText: string;
  text: string;
  page: string;
  createdAt: number;
};

const LS_KEY = 'portfolio-dev-comments-v1';
const NOTE_W = 260;

function loadAll(): Note[] {
  try {
    const arr = JSON.parse(localStorage.getItem(LS_KEY) || '[]');
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}
function saveAll(notes: Note[]) {
  try {
    localStorage.setItem(LS_KEY, JSON.stringify(notes));
  } catch {
    /* storage full — ignore */
  }
}

function pageKey() {
  return location.pathname;
}

function snippet(el: Element | null): string {
  if (!el) return '';
  return (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 140);
}

function cssPath(el: Element): string {
  const parts: string[] = [];
  let cur: Element | null = el;
  let depth = 0;
  while (cur && cur !== document.body && cur !== document.documentElement && depth < 24) {
    depth++;
    const id = cur.getAttribute && cur.getAttribute('id');
    if (id && /^[A-Za-z][\w-]{0,60}$/.test(id)) {
      parts.unshift('#' + id);
      break;
    }
    let p = (cur.tagName || '').toLowerCase();
    const parent: Element | null = cur.parentElement;
    if (parent) {
      const tag = cur.tagName;
      const sib = Array.from(parent.children).filter((c) => (c as Element).tagName === tag);
      if (sib.length > 1) p += `:nth-of-type(${sib.indexOf(cur as Element) + 1})`;
    }
    parts.unshift(p);
    cur = parent;
  }
  return parts.join(' > ');
}

function resolveAnchor(sel: string): Element | null {
  try {
    return document.querySelector(sel);
  } catch {
    return null;
  }
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

function noteBox(rect: DOMRect) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let left = rect.right + 10;
  if (left + NOTE_W > vw - 8) left = rect.left - NOTE_W - 10;
  left = clamp(left, 8, Math.max(8, vw - NOTE_W - 8));
  const top = clamp(rect.top + 4, 8, vh - 60);
  return { left, top };
}

const css = `
.pcl-capture { position: fixed; inset: 0; z-index: 2147483000; cursor: crosshair; background: transparent; }
.pcl-hover { position: fixed; z-index: 2147483001; pointer-events: none; outline: 2px dashed #f5a623; outline-offset: 1px; background: rgba(245,166,35,0.08); border-radius: 4px; }
.pcl-banner { position: fixed; left: 50%; top: 12px; transform: translateX(-50%); z-index: 2147483002; pointer-events: none; padding: 6px 14px; border-radius: 999px; font-size: 12.5px; font-family: system-ui, sans-serif; color: #1a1a1a; background: #fffbe6; border: 1px solid rgba(245,166,35,0.55); box-shadow: 0 4px 16px rgba(0,0,0,0.18); }
.pcl-note { width: 260px; position: fixed; z-index: 2147483003; border-radius: 10px; padding: 8px; box-shadow: 0 6px 20px rgba(0,0,0,0.25); border: 1px solid rgba(245,166,35,0.55); background: #fffbe6; color: #1a1a1a; font-size: 12.5px; line-height: 1.45; font-family: system-ui, sans-serif; }
.pcl-note-new { outline: 2px solid #f5a623; }
.pcl-note-text { white-space: pre-wrap; word-break: break-word; max-height: 180px; overflow: auto; margin-bottom: 6px; }
.pcl-note-lost { color: #b3261e; font-size: 11.5px; margin-bottom: 6px; }
.pcl-note-input { width: 100%; min-height: 64px; resize: vertical; font: inherit; color: inherit; background: #fff; border: 1px solid rgba(0,0,0,0.2); border-radius: 6px; padding: 6px; box-sizing: border-box; }
.pcl-row { display: flex; gap: 4px; justify-content: flex-end; }
.pcl-btn { font: inherit; font-size: 12px; padding: 2px 8px; border-radius: 6px; border: 1px solid rgba(0,0,0,0.25); background: #fff; color: inherit; cursor: pointer; }
.pcl-btn-primary { border-color: rgba(36,123,191,0.6); background: rgba(36,123,191,0.12); }
.pcl-btn-danger { border-color: rgba(179,38,30,0.5); color: #b3261e; }
.pcl-corner { position: fixed; right: 14px; bottom: 14px; z-index: 2147483003; display: flex; gap: 6px; }
.pcl-toggle { width: 36px; height: 36px; border-radius: 50%; border: 1px solid rgba(0,0,0,0.25); background: #fff; color: #1a1a1a; cursor: pointer; font-size: 15px; box-shadow: 0 4px 14px rgba(0,0,0,0.22); }
.pcl-toggle-active { outline: 2px solid #f5a623; }
.pcl-list { position: fixed; right: 14px; bottom: 58px; z-index: 2147483003; width: 320px; max-height: 55vh; overflow: auto; border-radius: 10px; border: 1px solid rgba(0,0,0,0.2); background: #fff; color: #1a1a1a; box-shadow: 0 10px 30px rgba(0,0,0,0.3); font-size: 12.5px; font-family: system-ui, sans-serif; }
.pcl-list-head { display: flex; justify-content: space-between; align-items: center; gap: 6px; padding: 8px 10px; font-weight: 600; border-bottom: 1px solid rgba(0,0,0,0.12); position: sticky; top: 0; background: #fff; }
.pcl-list-empty { padding: 12px; opacity: 0.7; }
.pcl-list-item { padding: 8px 10px; border-bottom: 1px solid rgba(0,0,0,0.08); cursor: pointer; }
.pcl-list-item:hover { background: rgba(245,166,35,0.12); }
.pcl-list-text { white-space: pre-wrap; word-break: break-word; }
.pcl-list-place { margin-top: 2px; opacity: 0.6; font-size: 11.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
`;

function buildReport(): string {
  const page = pageKey();
  const notes = loadAll().filter((n) => n.page === page);
  if (notes.length === 0) return '_Không có comment nào trên trang này._';
  const lines: string[] = [`## Feedback trang \`${page}\``];
  notes.forEach((n, i) => {
    const el = resolveAnchor(n.sel);
    const place = el ? snippet(el) : n.fallbackText;
    lines.push(
      `${i + 1}. **${n.text}**`,
      `   - Vị trí: \`${n.sel}\`${place ? ` — "${place}"` : ''}`,
    );
  });
  return lines.join('\n');
}

export function mountCommentLayer() {
  if (typeof document === 'undefined') return;
  if ((window as unknown as { __pclMounted?: boolean }).__pclMounted) return;
  (window as unknown as { __pclMounted?: boolean }).__pclMounted = true;

  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'pcl-root';
  document.body.appendChild(root);

  let mode = false;
  let listOpen = false;
  let editingId: string | null = null;
  const cleanups: Array<() => void> = [];

  const el = (tag: string, cls: string, parent: HTMLElement, text?: string) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    parent.appendChild(e);
    return e;
  };

  // Floating buttons
  const corner = el('div', 'pcl-corner', root);
  const toggle = el('button', 'pcl-toggle', corner, '💬');
  toggle.title = 'Comment mode';
  const listBtn = el('button', 'pcl-toggle', corner, '≡');
  listBtn.title = 'Comment list';

  const list = el('div', 'pcl-list', root) as HTMLDivElement;
  list.style.display = 'none';

  let capture: HTMLDivElement | null = null;
  let hover: HTMLDivElement | null = null;
  let banner: HTMLDivElement | null = null;
  const noteEls = new Map<string, HTMLElement>();

  function renderList() {
    list.innerHTML = '';
    const page = pageKey();
    const notes = loadAll().filter((n) => n.page === page);
    const head = el('div', 'pcl-list-head', list);
    head.appendChild(el('span', '', head, `Comments (${notes.length})`));
    const clear = el('button', 'pcl-btn pcl-btn-danger', head, 'Xóa hết');
    clear.onclick = () => {
      saveAll(loadAll().filter((n) => n.page !== page));
      renderNotes();
      renderList();
    };
    if (notes.length === 0) el('div', 'pcl-list-empty', list, 'Chưa có comment nào trên trang này');
    notes.forEach((n) => {
      const item = el('div', 'pcl-list-item', list);
      el('div', 'pcl-list-text', item, n.text || '(trống)');
      el('div', 'pcl-list-place', item, n.fallbackText || n.sel);
      item.onclick = () => {
        const target = resolveAnchor(n.sel);
        if (target && target.scrollIntoView) target.scrollIntoView({ block: 'center', behavior: 'smooth' });
        editingId = n.id;
        renderNotes();
        listOpen = false;
        list.style.display = 'none';
        listBtn.classList.remove('pcl-toggle-active');
      };
    });
    const copy = el('button', 'pcl-btn pcl-btn-primary', head, 'Copy feedback');
    copy.title = 'Copy báo cáo markdown để dán vào chat';
    copy.onclick = async () => {
      const report = buildReport();
      try {
        await navigator.clipboard.writeText(report);
        copy.textContent = '✓ Đã copy';
        setTimeout(() => (copy.textContent = 'Copy feedback'), 1500);
      } catch {
        // fallback: prompt + select
        window.prompt('Copy báo cáo:', report);
      }
    };
  }

  function notePos(n: Note) {
    const anchor = resolveAnchor(n.sel);
    if (!anchor) return { left: 12, top: 70, lost: true };
    const rect = anchor.getBoundingClientRect();
    return { ...noteBox(rect), lost: false };
  }

  function renderNotes() {
    const page = pageKey();
    const notes = loadAll().filter((n) => n.page === page);
    const ids = new Set(notes.map((n) => n.id));
    for (const [id, node] of noteEls) {
      if (!ids.has(id)) {
        node.remove();
        noteEls.delete(id);
      }
    }
    notes.forEach((n) => {
      if (noteEls.has(n.id)) return;
      const card = el('div', 'pcl-note', root) as HTMLDivElement;
      noteEls.set(n.id, card);
      card.addEventListener('click', (e) => e.stopPropagation());
      card.addEventListener('mousedown', (e) => e.stopPropagation());

      const render = () => {
        const pos = notePos(n);
        card.style.left = pos.left + 'px';
        card.style.top = pos.top + 'px';
        card.classList.toggle('pcl-note-new', editingId === n.id);
        card.innerHTML = '';
        if (editingId === n.id) {
          const ta = el('textarea', 'pcl-note-input', card) as HTMLTextAreaElement;
          ta.value = n.text;
          setTimeout(() => {
            ta.focus();
            ta.select();
          }, 0);
          const save = () => {
            const text = ta.value.trim();
            if (text) {
              const all = loadAll();
              const i = all.findIndex((x) => x.id === n.id);
              if (i >= 0) {
                all[i] = { ...all[i], text };
                saveAll(all);
              }
            }
            editingId = null;
            render();
            renderList();
          };
          ta.onkeydown = (e) => {
            if (e.key === 'Escape') {
              editingId = null;
              render();
            }
            if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) save();
          };
          const row = el('div', 'pcl-row', card);
          const ok = el('button', 'pcl-btn pcl-btn-primary', row, 'Save');
          ok.onclick = save;
          const cancel = el('button', 'pcl-btn', row, 'Hủy');
          cancel.onclick = () => {
            editingId = null;
            render();
          };
        } else {
          el('div', 'pcl-note-text', card, n.text);
          if (pos.lost) el('div', 'pcl-note-lost', card, 'Vị trí gốc không còn trên trang');
          const row = el('div', 'pcl-row', card);
          const edit = el('button', 'pcl-btn', row, '✎');
          edit.title = 'Edit';
          edit.onclick = () => {
            editingId = n.id;
            render();
          };
          const send = el('button', 'pcl-btn pcl-btn-primary', row, 'Copy 1 note');
          send.title = 'Copy note này';
          send.onclick = async () => {
            const target = resolveAnchor(n.sel);
            const place = target ? snippet(target) : n.fallbackText;
            const md = `- **${n.text}** — vị trí: \`${n.sel}\`${place ? ` ("${place}")` : ''}`;
            try {
              await navigator.clipboard.writeText(md);
              send.textContent = '✓';
              setTimeout(() => (send.textContent = 'Copy 1 note'), 1200);
            } catch {
              window.prompt('Copy:', md);
            }
          };
          const del = el('button', 'pcl-btn pcl-btn-danger', row, '✕');
          del.title = 'Delete';
          del.onclick = () => {
            saveAll(loadAll().filter((x) => x.id !== n.id));
            card.remove();
            noteEls.delete(n.id);
            renderList();
          };
        }
      };
      render();
      // reposition tick
      const timer = setInterval(() => {
        if (!document.body.contains(card)) {
          clearInterval(timer);
          return;
        }
        if (editingId !== n.id) {
          const pos = notePos(n);
          card.style.left = pos.left + 'px';
          card.style.top = pos.top + 'px';
        }
      }, 400);
      cleanups.push(() => clearInterval(timer));
    });
  }

  function enterMode() {
    mode = true;
    capture = el('div', 'pcl-capture', root) as HTMLDivElement;
    hover = el('div', 'pcl-hover', root) as HTMLDivElement;
    banner = el('div', 'pcl-banner', root, 'Chế độ comment — bấm vào vùng cần ghi chú · Esc để thoát') as HTMLDivElement;
    toggle.classList.add('pcl-toggle-active');
    capture.addEventListener('mousemove', onMove);
    capture.addEventListener('click', onPick);
    cleanups.push(() => {
      capture?.removeEventListener('mousemove', onMove);
      capture?.removeEventListener('click', onPick);
    });
  }
  function exitMode() {
    mode = false;
    toggle.classList.remove('pcl-toggle-active');
    capture?.remove();
    hover?.remove();
    banner?.remove();
    capture = null;
    hover = null;
    banner = null;
  }
  function onMove(e: MouseEvent) {
    const cp = capture!;
    cp.style.pointerEvents = 'none';
    const t = document.elementFromPoint(e.clientX, e.clientY);
    cp.style.pointerEvents = 'auto';
    if (!t || t === document.documentElement || t === document.body) {
      hover!.style.display = 'none';
      return;
    }
    const r = t.getBoundingClientRect();
    hover!.style.display = 'block';
    hover!.style.left = r.left + 'px';
    hover!.style.top = r.top + 'px';
    hover!.style.width = r.width + 'px';
    hover!.style.height = r.height + 'px';
  }
  function onPick(e: MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    const cp = capture!;
    cp.style.pointerEvents = 'none';
    const t = document.elementFromPoint(e.clientX, e.clientY);
    cp.style.pointerEvents = 'auto';
    exitMode();
    if (!t || t === document.documentElement || t === document.body) return;
    const id = 'pc-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const note: Note = {
      id,
      sel: cssPath(t),
      fallbackText: snippet(t),
      text: '',
      page: pageKey(),
      createdAt: Date.now(),
    };
    saveAll([...loadAll(), note]);
    editingId = id;
    renderNotes();
    renderList();
  }

  toggle.onclick = () => (mode ? exitMode() : enterMode());
  listBtn.onclick = () => {
    listOpen = !listOpen;
    listBtn.classList.toggle('pcl-toggle-active', listOpen);
    list.style.display = listOpen ? 'block' : 'none';
    if (listOpen) {
      renderList();
      renderNotes();
    }
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Escape' && mode) exitMode();
  };
  window.addEventListener('keydown', onKey);
  cleanups.push(() => window.removeEventListener('keydown', onKey));

  renderNotes();
}
