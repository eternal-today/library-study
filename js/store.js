// 이 기기에 남는 기록. 화면이 바뀌어도 이 모양(SK, last, big, done, k)은 그대로 둡니다.
const SK = 'yg-study-v1';
export const st = (() => { try { return JSON.parse(localStorage.getItem(SK)) || {} } catch (e) { return {} } })();
st.done = st.done || {}; st.ts = st.ts || {}; st.q = st.q || [];
export const save = () => { try { localStorage.setItem(SK, JSON.stringify(st)) } catch (e) {} };

const listeners = [];
export const onMark = f => listeners.push(f);

/** 바뀐 기록 하나를 적어 두고(보낼 목록) 알립니다. id: last | big | done:<강id> */
export function mark(id) {
  st.ts[id] = Date.now(); if (!st.q.includes(id)) st.q.push(id);
  save(); listeners.forEach(f => f());
}
export function getVal(id) {
  if (id === 'last') return st.last || '';
  if (id === 'big') return !!st.big;
  if (id.startsWith('done:')) return !!st.done[id.slice(5)];
  return null;
}
export function setVal(id, v) {
  if (id === 'last') st.last = v || undefined;
  else if (id === 'big') { st.big = !!v; applyBig() }
  else if (id.startsWith('done:')) { const k = id.slice(5); if (v) st.done[k] = true; else delete st.done[k] }
}
export const applyBig = () => document.body.classList.toggle('big', !!st.big);
