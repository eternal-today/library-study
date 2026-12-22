// 여러 화면이 같이 쓰는 조각
import { st, mark, applyBig } from './store.js';
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const svg = (w, sw, p) => `<svg width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
export const chev = svg(24, 2.2, '<path d="M15 5l-7 7 7 7"/>');
const bigText = () => st.big ? '글씨 보통' : '글씨 크게';
/** 위에 붙는 머리: 돌아가기, 글씨 크기, 과목 줄, 제목, 그 아래 조각 */
export const head = (href, back, line, title, more = '') => `<header class="lhead"><div class="top"><a class="back" href="${href}">${chev}${back}</a><button id="big" type="button" data-do="big" aria-pressed="${!!st.big}">${bigText()}</button></div>
  <p>${line}</p><h1>${title}</h1>${more}</header>`;
export function big(b) { st.big = !st.big; mark('big'); applyBig(); b.textContent = bigText(); b.setAttribute('aria-pressed', st.big) }
export const waitCard = '<main><section class="card"><p role="status" style="margin:0">불러오는 중이에요…</p></section></main>';
export const failCard = what => `<main><section class="card"><p role="status" style="margin:0">${what} 불러오지 못했어요. 인터넷 연결을 확인해 주세요.</p><button type="button" data-do="retry" class="big-btn">다시 불러오기</button></section></main>`;
const MENU = [
  ['home', '홈', '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>'],
  ['cal', '달력', '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>'],
];
export const tabs = on => `<nav class="tabs" aria-label="메뉴">${MENU.map(([id, t, p]) => `<a href="#${id}" class="${on === id ? 'on' : ''}">${svg(26, 2, p)}${t}</a>`).join('')}</nav>`;
