// 달력 화면
import { D } from '../content.js';
import { W, pd, today, when } from '../dates.js';
import { esc, tabs } from '../ui.js';
let off = 0;
const range = e => [pd(e.a), pd(e.b || e.a)];

function grid(m) {
  const t = today(), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate();
  let h = W.split('').map((w, k) => `<span class="dow ${k === 0 ? 'sun' : k === 6 ? 'sat' : ''}">${w}</span>`).join('') + '<div></div>'.repeat(m.getDay());
  for (let d = 1; d <= days; d++) {
    const dt = new Date(m.getFullYear(), m.getMonth(), d), dow = dt.getDay();
    const ev = D.events.filter(e => { const [a, b] = range(e); return dt >= a && dt <= b }), rng = ev.find(e => e.b);
    h += `<div class="day${+dt === +t ? ' today' : ''}${rng ? ' r-' + rng.s : ''}"><span class="dn ${dow === 0 ? 'sun' : dow === 6 ? 'sat' : ''}">${d}</span><span class="dots">${ev.map(e => `<i class="d-${e.s}"></i>`).join('')}</span></div>`;
  }
  return h;
}
export default {
  render() {
    const t = today(), m = new Date(t.getFullYear(), t.getMonth() + off, 1), next = new Date(m.getFullYear(), m.getMonth() + 1, 1);
    const list = D.events.filter(e => { const [a, b] = range(e); return b >= m && a < next });
    return `<div class="calhead"><button type="button" data-do="move" data-n="-1" aria-label="이전 달">‹</button><h1>${m.getFullYear()}년 ${m.getMonth() + 1}월</h1><button type="button" data-do="move" data-n="1" aria-label="다음 달">›</button></div>
  <div class="legend">${Object.entries(D.schools).map(([k, s]) => `<span><i class="d-${k}"></i>${s.name}</span>`).join('')}</div>
  <main><section class="card" style="padding:12px 8px"><div class="grid">${grid(m)}</div></section>
  <section style="display:flex;flex-direction:column;gap:10px"><h2 style="margin:4px 4px 0">${m.getMonth() + 1}월 일정</h2>
  ${list.length ? list.map(e => `<div class="card s-${e.s}" style="padding:16px 18px;background:var(--acbg)"><b style="font-size:18px">${esc(e.t)}</b><br><span style="font-size:16px;color:var(--sub)">${when(e)}</span></div>`).join('') : '<p style="margin:0 4px;color:var(--sub);font-size:17px">이달에는 등록된 시험·마감이 없어요.</p>'}
  </section></main>${tabs('cal')}`;
  },
  actions: { move(b, redraw) { off += +b.dataset.n; redraw() } },
};
