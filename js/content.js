// 암호화된 내용 열기. data/key.json(잠금 설정), data/core.bin(과목·일정), data/lessons/<강id>.bin(강마다 하나), data/quiz/<과목>.bin(그 과목 문제 전부)
const C = crypto.subtle, BOX = 'study-lessons';
const u8 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64 = u => btoa(String.fromCharCode(...u));
let key = null;
export let D = null;               // {schools, subjects, events, sync, v:{강id: 판}, quiz:{과목: {v: 판, n: {강id: 문제 수}}}}
const opened = new Map();

async function get(url, opt) { const r = await fetch(url, opt); if (!r.ok) throw new Error('load ' + r.status); return r }
/** 새로 받기를 먼저 하고, 인터넷이 안 되면 저장해 둔 것을 씁니다. */
async function fresh(url) {
  const box = await caches?.open(BOX).catch(() => null);
  try { const r = await get(url, { cache: 'no-cache' }); await box?.put(url, r.clone()).catch(() => {}); return r }
  catch (e) { const r = await box?.match(url); if (r) return r; throw e }
}
/** 주소에 판 번호가 있는 파일은 저장해 둔 것을 먼저 쓰고, 옛 판은 지웁니다. */
async function kept(url) {
  const box = await caches?.open(BOX).catch(() => null), hit = await box?.match(url); if (hit) return hit;
  const r = await get(url);
  if (box) { await box.delete(url, { ignoreSearch: true }); await box.put(url, r.clone()).catch(() => {}) }
  return r;
}
async function decrypt(res) {
  const b = new Uint8Array(await res.arrayBuffer());
  const pt = await C.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12) }, key, b.subarray(12));
  return JSON.parse(new TextDecoder().decode(pt));
}
export class WrongKey extends Error {}

/** 비밀번호 → 이 기기에 저장할 열쇠 */
export async function keyFromPassword(pw) {
  const k = await (await fresh('data/key.json')).json();
  const base = await C.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
  const d = await C.deriveKey({ name: 'PBKDF2', salt: u8(k.salt), iterations: k.it, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
  return b64(new Uint8Array(await C.exportKey('raw', d)));
}
/** 열쇠로 과목·일정을 엽니다. 열쇠가 틀리면 WrongKey, 못 받으면 다른 오류 */
export async function unlock(raw) {
  key = await C.importKey('raw', u8(raw), 'AES-GCM', false, ['decrypt']);
  const res = await fresh('data/core.bin');
  try { D = await decrypt(res) } catch (e) { throw new WrongKey() }
}
async function load(path, v) {
  if (!opened.has(path)) opened.set(path, await decrypt(await kept(`data/${path}.bin?v=${v}`)));
  return opened.get(path);
}
export const loadLesson = id => load('lessons/' + id, D.v[id]);
/** 한 과목의 문제 전부: {강id: [[질문, 정답, 근거], ...]} */
export const loadQuiz = sid => load('quiz/' + sid, D.quiz[sid].v);

export const subjectOf = id => D.subjects.find(s => s.id === id);
export const lessonOf = id => { for (const s of D.subjects) { const l = s.lessons.find(x => x.id === id); if (l) return [s, l] } return [] };
export const has = id => !!D.v[id];
export const firstLesson = () => { for (const s of D.subjects) for (const l of s.lessons) if (has(l.id)) return l.id };
export const unitOf = s => D.schools[s.school].unit;
/** 그 과목의 시험들: [{id, t, from, to, a}] */
export const examsOf = s => D.schools[s.school].exams;
export const lessonsIn = (s, x) => s.lessons.filter(l => l.w >= x.from && l.w <= x.to);
