// 날짜 계산과 표시
export const W = '일월화수목금토';
export const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d) };
export const today = () => { const n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()) };
const diff = (a, b) => Math.round((a - b) / 864e5);
const md = d => `${d.getMonth() + 1}/${d.getDate()}(${W[d.getDay()]})`;
export function when(e) { const a = pd(e.a), b = e.b ? pd(e.b) : null; return (b ? `${md(a)} ~ ${md(b)}` : md(a)) + (e.h ? ` ${e.h}` : '') }
export function dday(e) {
  const t = today(), a = pd(e.a), b = e.b ? pd(e.b) : a;
  if (t > b) return null;
  if (t >= a && e.b) return '진행 중';
  const n = diff(a, t); return n === 0 ? '오늘' : `D-${n}`;
}
