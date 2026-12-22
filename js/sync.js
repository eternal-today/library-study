// 다른 기기와 기록 맞추기 (Apps Script 서버). 주소와 토큰은 암호화된 core 안에 있습니다.
import { st, save, getVal, setVal, onMark } from './store.js';
let cfg = null, onChange = () => {}, timer = null, busy = false, state = 'off';
const TEXT = { off: '', idle: '다른 기기와 기록을 맞췄어요', busy: '기록을 맞추는 중이에요…', err: '기록을 맞추지 못했어요. 인터넷이 되면 다시 해요' };

export function showSync() { const el = document.getElementById('syncline'); if (el) el.textContent = TEXT[state] }
export function schedule(ms) { clearTimeout(timer); timer = setTimeout(sync, ms) }
export function startSync(config, changed) {
  cfg = config; onChange = changed;
  onMark(() => schedule(1500));
  addEventListener('online', () => schedule(300));
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') schedule(300) });
  schedule(200);
}
async function sync() {
  if (!cfg || !cfg.url) { state = 'off'; return }
  if (busy) { schedule(1500); return }
  busy = true; state = 'busy'; showSync();
  const sent = {}, records = st.q.map(id => { sent[id] = st.ts[id]; return { id, v: getVal(id), updatedAt: st.ts[id] || 0 } });
  try {
    const ctrl = new AbortController(), t = setTimeout(() => ctrl.abort(), 60000);
    const r = await fetch(cfg.url, { method: 'POST', body: JSON.stringify({ action: 'sync', token: cfg.token, since: st.cur || 0, records }), redirect: 'follow', signal: ctrl.signal });
    clearTimeout(t); const res = JSON.parse(await r.text());
    if (!res.ok) throw new Error(res.error || 'server');
    let changed = false;
    for (const x of res.records || []) {
      if (typeof x.id !== 'string') continue;
      if ((st.ts[x.id] || 0) < x.updatedAt) { setVal(x.id, x.v); st.ts[x.id] = x.updatedAt; changed = true }
    }
    st.q = st.q.filter(id => st.ts[id] !== sent[id]); st.cur = res.seq || st.cur || 0; save(); state = 'idle';
    if (changed) onChange();
  } catch (e) { state = 'err' }
  busy = false; showSync();
}
