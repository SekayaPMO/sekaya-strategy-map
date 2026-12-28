// Shared logic for the approval tools. Field labels and the diff come from src/app.js so the
// tools and the page always describe changes the same way.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SRC = fs.readFileSync(path.join(ROOT, 'src/app.js'), 'utf8');
const line = re => { const m = SRC.match(re); if (!m) throw new Error('src/app.js: missing ' + re); return m[0]; };
const block = (start, end) => { const i = SRC.indexOf(start); const j = SRC.indexOf(end, i); if (i < 0 || j < 0) throw new Error('src/app.js: missing ' + start); return SRC.slice(i, j + end.length); };

const shared = new Function(
  line(/^const K=\{.*$/m) + '\n' + line(/^const IFL=.*$/m) + '\n' + line(/^const FIELDS=.*$/m) + '\n' +
  "const FL=['code','name','w','t','tag','dp','val','bl','tg','wt','pr','lk','cm','cs','ct','also','n'];\n" +
  block('function flat(root){', 'return m}') + '\n' + block('function diff(A,B){', '\n return out}') + '\n' +
  'return {K,FIELDS,FL,flat,diff}')();
export const { K, FIELDS, FL, flat, diff } = shared;

export const OPL = { add: 'إضافة', edit: 'تعديل', del: 'حذف', move: 'نقل', order: 'ترتيب' };
const AGG = { sum: 'المجموع', avg: 'المتوسط', max: 'الأعلى', min: 'الأقل', ratio: 'نسبة الأول إلى الثاني' };
export const short = x => x.k === 'root' ? 'الاستراتيجية' : x.k === 'g' ? ((x.code || '') + ' ' + (x.name || '')).trim() : x.k === 'o' ? (x.code || x.t) : x.t;
export const lab = n => n.k === 'g' ? `${n.code || ''} ${n.name || ''}`.trim() : n.k === 'o' ? `${n.code || ''} ${n.t}`.trim() : n.k === 'root' ? 'الاستراتيجية' : n.t;
const chipLab = x => x.k === 'o' ? `${x.code || ''} ${x.t}`.trim() : x.k === 'g' ? `${x.code || ''} ${x.name || ''}`.trim() : x.t;
export const fLab = (k, f) => { const x = (FIELDS[k] || []).find(y => y[0] === f); return x ? x[1] : f; };
const cut = v => { v = String(v ?? ''); return v.length > 400 ? v.slice(0, 400) + '…' : v; };
const fmtV = v => Array.isArray(v) ? v.join('، ') : String(v ?? '');
export function fmtF(f, v, ...maps) {
  if (['lk', 'cs', 'also'].includes(f)) return (Array.isArray(v) ? v : String(v || '').split(',').filter(Boolean)).map(i => { const x = maps.map(m => m.get(i)).find(Boolean); return x ? chipLab(x.n) : '(محذوف)'; }).join('، ');
  if (f === 'cm') return AGG[v] || 'تُدخل يدوياً';
  if (f === 'ct') return v ? 'نعم' : 'لا';
  return fmtV(v);
}
export function pathOf(id, m) { const a = []; let p = m.get(id) && m.get(id).p; while (p) { const x = m.get(p); if (x.n.k !== 'root') a.unshift(short(x.n)); p = x.p; } return a; }
const descN = n => (n.c || []).reduce((a, c) => a + (c.k === 'grp' ? 0 : 1) + descN(c), 0);
export function snapE(e, A, B) {
  const am = flat(A), bm = flat(B), src = e.op === 'del' ? am : bm, x = src.get(e.id), n = x.n;
  const r = { op: e.op, id: e.id, k: n.k, l: cut(lab(n)), p: pathOf(e.id, src).join(' › ') };
  if (e.op === 'edit') { r.f = e.f; r.a = cut(fmtF(e.f, e.a, bm, am)); r.b = cut(fmtF(e.f, e.b, bm, am)); }
  if (e.op === 'move') { const f = am.get(e.from), t = bm.get(e.to); r.from = f ? short(f.n) : ''; r.to = t ? short(t.n) : ''; }
  if (e.op === 'del') r.cnt = descN(n);
  return r;
}
export const changes = (A, B) => diff(A, B).map(e => snapE(e, A, B));
export const kindL = k => k === 'grp' ? 'مجموعة' : (K[k] ? K[k].l : k);
export function lineOf(c) {
  const where = c.p ? c.p + ' › ' : '';
  const what = `${kindL(c.k)}: ${where}${c.l}`;
  if (c.op === 'edit') return `تعديل ${what} — ${fLab(c.k, c.f)}: «${c.a || 'فارغ'}» ← «${c.b || 'فارغ'}»`;
  if (c.op === 'move') return `نقل ${what} — من «${c.from}» إلى «${c.to}»`;
  if (c.op === 'del') return `حذف ${what}${c.cnt ? ` (ومعه ${c.cnt})` : ''}`;
  if (c.op === 'order') return `تغيير ترتيب ما تحت ${what}`;
  return `إضافة ${what}`;
}

const clone = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x));
const same = (x, y) => JSON.stringify(x ?? null) === JSON.stringify(y ?? null);
const fieldsOf = n => Object.keys(n).filter(k => k !== 'c' && k !== 'id');

// Three-way merge of a proposal (theirs, made from base) into the current approved tree (ours).
// Their changes win where ours left the same thing untouched; anything both sides changed differently is a conflict.
export function merge3(B, O, T) {
  const b = flat(B), o = flat(O), t = flat(T), conflicts = [];
  const R = clone(O); let r = flat(R);
  const refresh = () => { r = flat(R); };
  const label = id => { const x = t.get(id) || o.get(id) || b.get(id); return x ? lab(x.n) : id; };
  const place = (node, pid, tIds) => {
    const p = r.get(pid).n; p.c = p.c || [];
    const idx = tIds.indexOf(node.id); let at = 0;
    for (let k = idx - 1; k >= 0; k--) { const j = p.c.findIndex(c => c.id === tIds[k]); if (j >= 0) { at = j + 1; break; } }
    p.c.splice(at, 0, node);
  };
  // deletions
  for (const [id, x] of b) {
    if (t.has(id) || !r.has(id) || !x.p) continue;
    if (t.has(x.p) === false && b.has(x.p) && !t.has(x.p)) continue; // an ancestor's deletion handles it
    const on = o.get(id);
    const touched = fieldsOf({ ...x.n, ...on.n }).some(f => !same(x.n[f], on.n[f]));
    const ourNew = []; (function w(n) { (n.c || []).forEach(c => { if (!b.has(c.id)) ourNew.push(c.id); w(c); }); })(on.n);
    if (touched || ourNew.length) { conflicts.push({ type: 'del', id, l: label(id), why: touched ? 'عُدّل بعد بدء الطلب' : 'أُضيف تحته عنصر بعد بدء الطلب' }); continue; }
    const p = r.get(r.get(id).p).n; p.c = p.c.filter(c => c.id !== id); refresh();
  }
  // field edits
  for (const [id, x] of t) {
    const bn = b.get(id); if (!bn) continue;
    const fs_ = [...new Set([...fieldsOf(x.n), ...fieldsOf(bn.n)])].filter(f => !same(x.n[f], bn.n[f]));
    if (!fs_.length) continue;
    const rn = r.get(id), on = o.get(id);
    if (!rn) { conflicts.push({ type: 'gone', id, l: label(id), why: 'حُذف بعد بدء الطلب' }); continue; }
    for (const f of fs_) {
      if (same(on.n[f], bn.n[f]) || same(on.n[f], x.n[f])) { if (x.n[f] === undefined) delete rn.n[f]; else rn.n[f] = clone(x.n[f]); }
      else conflicts.push({ type: 'field', id, f, l: label(id), k: x.n.k, ours: on.n[f], theirs: x.n[f], base: bn.n[f] });
    }
  }
  // additions (pre-order, so parents come first)
  for (const [id, x] of t) {
    if (b.has(id) || r.has(id)) continue;
    if (!r.has(x.p)) { conflicts.push({ type: 'add', id, l: label(id), why: 'العنصر الذي أُضيف تحته لم يعد موجوداً' }); continue; }
    const node = clone({ ...x.n, c: undefined }); if (x.n.c) node.c = [];
    place(node, x.p, (t.get(x.p).n.c || []).map(c => c.id)); refresh();
  }
  // moves
  for (const [id, x] of t) {
    const bn = b.get(id); if (!bn || !bn.p || bn.p === x.p || !r.has(id)) continue;
    const op = o.get(id).p;
    if (op !== bn.p && op !== x.p) { conflicts.push({ type: 'move', id, l: label(id), why: 'نُقل إلى مكان آخر بعد بدء الطلب' }); continue; }
    if (!r.has(x.p)) { conflicts.push({ type: 'move', id, l: label(id), why: 'المكان الذي نُقل إليه لم يعد موجوداً' }); continue; }
    if (r.get(id).p === x.p) continue;
    const cp = r.get(r.get(id).p).n, node = cp.c.find(c => c.id === id); cp.c = cp.c.filter(c => c.id !== id);
    place(node, x.p, (t.get(x.p).n.c || []).map(c => c.id)); refresh();
  }
  // re-ordering inside a parent
  for (const [id, x] of t) {
    const bn = b.get(id), rn = r.get(id); if (!bn || !rn || !x.n.c || !rn.n.c) continue;
    const common = ids => ids.filter(i => b.has(i) && t.has(i));
    const bo = common((bn.n.c || []).map(c => c.id)), to = common(x.n.c.map(c => c.id));
    if (bo.join() === to.join()) continue;
    const oo = common((o.get(id).n.c || []).map(c => c.id));
    if (oo.join() !== bo.join()) { conflicts.push({ type: 'order', id, l: label(id), why: 'تغيّر ترتيبه بعد بدء الطلب' }); continue; }
    const pos = new Map(x.n.c.map((c, i) => [c.id, i]));
    const keep = rn.n.c.filter(c => !pos.has(c.id)), sorted = rn.n.c.filter(c => pos.has(c.id)).sort((a, c) => pos.get(a.id) - pos.get(c.id));
    rn.n.c = [...sorted, ...keep];
  }
  return { root: R, conflicts };
}
export function mergeList(B = [], O = [], T = []) {
  const out = O.slice(); T.forEach(d => { if (!B.includes(d) && !out.includes(d)) out.push(d); });
  return out.filter(d => !(B.includes(d) && !T.includes(d)));
}
export function mergeFlags(B = [], O = [], T = []) {
  const key = x => x.id + '|' + x.src, bm = new Map(B.map(x => [key(x), x])), tm = new Map(T.map(x => [key(x), x]));
  let out = O.filter(x => !(bm.has(key(x)) && !tm.has(key(x))));
  T.forEach(x => { const k = key(x); if (bm.has(k) && same(bm.get(k), x)) return; out = out.filter(y => key(y) !== k); out.push(clone(x)); });
  return out;
}
export const readJSON = p => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));
export const writeJSON = (p, v) => fs.writeFileSync(path.join(ROOT, p), JSON.stringify(v, null, 1) + '\n');
