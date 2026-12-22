// 여러 화면이 같이 쓰는 조각
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const svg = (w, sw, p) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const chev = svg(24, 2.2, '<path d="M15 5l-7 7 7 7"/>');
const MENU = [
  ['home', '홈', '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>'],
  ['cal', '달력', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
];
export const tabs = on => `<nav class="tabs" aria-label="메뉴">${MENU.map(([id, t, p]) => `<a href="#${id}" class="${on === id ? 'on' : ''}">${svg(26, 2, p)}${t}</a>`).join('')}</nav>`;
