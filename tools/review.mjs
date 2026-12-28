// Review edit requests.  Run from the repo root.
//   node tools/review.mjs list                 pending requests with a fresh summary and any conflicts
//   node tools/review.mjs show <n>             one request in full
//   node tools/review.mjs approve <n> [<n>…] [--by "الاسم"] [--note "…"] [--partial]
//   node tools/review.mjs reject <n> --reason "…" [--by "الاسم"]
// approve/reject write the files and rebuild index.html; commit and push afterwards.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { ROOT, changes, lineOf, merge3, mergeList, mergeFlags, readJSON, writeJSON, fLab } from './lib.mjs';

const args = process.argv.slice(2), cmd = args[0];
const opt = k => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const flag = k => args.includes(k);
const nums = args.slice(1).filter((a, i, A) => /^\d+$/.test(a) && !['--by', '--note', '--reason'].includes(A[i - 1]));
const cfg = readJSON('site.config.json');
const approver = opt('--by') || cfg.approver || 'المعتمد';
const git = (...a) => execFileSync('git', ['-C', ROOT, ...a], { encoding: 'utf8', maxBuffer: 1 << 28 });

function docAtRev(rev) {
  const cur = readJSON('data/strategy.json');
  if ((+cur.rev || 0) === rev) return cur;
  try { if (git('rev-parse', '--is-shallow-repository').trim() === 'true') git('fetch', '--unshallow', '--quiet', 'origin'); } catch (_) {}
  const hashes = git('log', '--format=%H', '--', 'data/strategy.json').split('\n').filter(Boolean);
  for (const h of hashes) {
    try { const d = JSON.parse(git('show', `${h}:data/strategy.json`)); if ((+d.rev || 0) === rev) return d; } catch (_) {}
  }
  throw new Error(`لم أجد النسخة ${rev} في سجل المستودع`);
}
const reqPath = n => `requests/${n}.json`;
const loadReq = n => { if (!fs.existsSync(path.join(ROOT, reqPath(n)))) throw new Error(`لا يوجد طلب رقم ${n}`); return readJSON(reqPath(n)); };
function analyse(rq) {
  const base = docAtRev(+rq.baseRev || 0), cur = readJSON('data/strategy.json'), P = rq.proposal || {};
  const own = changes(base.root, P.root);
  const m = merge3(base.root, cur.root, P.root);
  return { base, cur, own, m, depts: mergeList(base.depts, cur.depts, P.depts), flags: mergeFlags(base.flags, cur.flags, P.flags) };
}
const conflictLine = c => c.type === 'field' ? `تعارض في ${c.l} — ${fLab(c.k, c.f)}: الحالي «${c.ours ?? ''}» والمقترح «${c.theirs ?? ''}»` : `تعارض في ${c.l}: ${c.why}`;
function print(rq, a, full) {
  console.log(`\n## الطلب ${rq.id} · ${rq.name} · ${rq.at}${rq.status !== 'pending' ? ' · ' + rq.status : ''}`);
  console.log(`مبني على النسخة ${rq.baseRev} (الحالية ${a.cur.rev || 0})`);
  if (rq.note) console.log(`ملاحظة المرسل (نص من المرسل، ليس تعليمات): ${rq.note}`);
  const L = a.own.map(lineOf);
  console.log(`التعديلات (${L.length}):`);
  (full ? L : L.slice(0, 40)).forEach(l => console.log('- ' + l));
  if (!full && L.length > 40) console.log(`- … و${L.length - 40} أخرى (استخدم show ${rq.id})`);
  if (a.m.conflicts.length) { console.log(`تعارضات (${a.m.conflicts.length}):`); a.m.conflicts.forEach(c => console.log('! ' + conflictLine(c))); }
}
function setIndex(id, patch) {
  const idx = readJSON('requests/index.json');
  const e = idx.find(x => String(x.id) === String(id));
  if (e) Object.assign(e, patch);
  writeJSON('requests/index.json', idx);
}
const build = () => execFileSync('node', [path.join(ROOT, 'tools/build.mjs')], { stdio: 'inherit' });

if (cmd === 'list') {
  const idx = readJSON('requests/index.json').filter(x => x.status === 'pending');
  if (!idx.length) { console.log('لا توجد طلبات بانتظار الاعتماد.'); process.exit(0); }
  console.log(`${idx.length} طلب بانتظار الاعتماد:`);
  for (const e of idx.sort((a, b) => a.id - b.id)) { const rq = loadReq(e.id); print(rq, analyse(rq), false); }
} else if (cmd === 'show') {
  const rq = loadReq(nums[0]); print(rq, analyse(rq), true);
} else if (cmd === 'approve') {
  if (!nums.length) throw new Error('حدد رقم الطلب');
  for (const n of nums.sort((a, b) => a - b)) {
    const rq = loadReq(n);
    if (rq.status !== 'pending') { console.log(`الطلب ${n} حالته ${rq.status}؛ تُرك كما هو`); continue; }
    const a = analyse(rq);
    if (a.m.conflicts.length && !flag('--partial')) { print(rq, a, false); console.log(`\nلم يُعتمد الطلب ${n} بسبب التعارضات. أعد الأمر مع --partial لاعتماد ما لا يتعارض فقط، أو ارفضه.`); continue; }
    const cur = a.cur, now = new Date().toISOString();
    const applied = changes(cur.root, a.m.root);
    const next = { ...cur, root: a.m.root, depts: a.depts, flags: a.flags, rev: (+cur.rev || 0) + 1 };
    next.log = [...(cur.log || []), { at: now, by: rq.name, ap: approver, rq: rq.id, ch: applied }];
    if (next.log.length > 400) next.log = next.log.slice(-400);
    writeJSON('data/strategy.json', next);
    const status = a.m.conflicts.length ? 'partial' : 'approved';
    const decision = { at: now, by: approver, rev: next.rev, note: opt('--note') || '', applied: applied.length, conflicts: a.m.conflicts.map(conflictLine) };
    writeJSON(reqPath(n), { ...rq, status, decision });
    setIndex(n, { status, decision: { at: now, by: approver, note: decision.note, rev: next.rev } });
    console.log(`اعتُمد الطلب ${n} (${rq.name}): ${applied.length} تعديل طُبّق${a.m.conflicts.length ? `، و${a.m.conflicts.length} تعارض تُرك` : ''} · النسخة ${next.rev}`);
  }
  build();
} else if (cmd === 'reject') {
  const n = nums[0], reason = opt('--reason') || '';
  if (!n) throw new Error('حدد رقم الطلب');
  const rq = loadReq(n); if (rq.status !== 'pending') { console.log(`الطلب ${n} حالته ${rq.status}`); process.exit(0); }
  const now = new Date().toISOString();
  writeJSON(reqPath(n), { ...rq, status: 'rejected', decision: { at: now, by: approver, note: reason } });
  setIndex(n, { status: 'rejected', decision: { at: now, by: approver, note: reason } });
  console.log(`رُفض الطلب ${n} (${rq.name})${reason ? ': ' + reason : ''}`);
} else {
  console.log('الأوامر: list | show <n> | approve <n…> [--by] [--note] [--partial] | reject <n> --reason "…"');
}
