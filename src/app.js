{
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HEAD='<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>خريطة استراتيجية سقاية</title>\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap">\n';
const RAW=$('#data').textContent,CFG=(()=>{try{return JSON.parse($('#cfg').textContent)}catch(_){return {}}})(),UK='sekaya-map-user';let API=String(CFG.api||'').replace(/\/+$/,'');
const doc=JSON.parse(RAW);if(!Array.isArray(doc.flags))doc.flags=[];
const hash=s=>{let h=5381;for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return h.toString(36)};
const BASE=hash(RAW),DK='sekaya-public-draft',REV=+doc.rev||0;let baseRev=REV,pendN=0,aprS=null,aprC=null;const APR=()=>{if(aprS!==savedRootStr){aprS=savedRootStr;aprC=JSON.parse(savedRootStr)}return aprC};
if(!doc.base)doc.base=JSON.parse(JSON.stringify(doc.root));if(!Array.isArray(doc.log))doc.log=[];
if(!Array.isArray(doc.depts)){const d=[];const w=n=>{if(n.k==='o'&&n.tag&&!d.includes(n.tag))d.push(n.tag);(n.c||[]).forEach(w)};w(doc.root);doc.depts=d}
const sig=()=>JSON.stringify([doc.root,doc.base,doc.baseAt||null,doc.depts,doc.flags]),LEGACY=['1lciu6w','1rtpaws','vmh9bf'];
let savedSig=sig(),savedRootStr=JSON.stringify(doc.root),savedBaseStr=JSON.stringify(doc.base),dirty=false,saving=false;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const LEAF=['ks','is','kt','ko','it'];
const K={root:{l:'الاستراتيجية'},g:{l:'هدف استراتيجي'},o:{l:'هدف تكتيكي'},grp:{l:'مجموعة'},ks:{l:'مؤشر استراتيجي',gl:'★',f:'ks'},is:{l:'مبادرة استراتيجية',gl:'★',f:'in'},kt:{l:'مؤشر تكتيكي',gl:'◆',f:'kt'},ko:{l:'مؤشر تشغيلي',gl:'●',f:'ko'},it:{l:'مبادرة',gl:'▪',f:'in'}};
const GN={ks:'المؤشرات الاستراتيجية',is:'المبادرات الاستراتيجية',kt:'المؤشرات التكتيكية',ko:'المؤشرات التشغيلية',it:'المبادرات'};
const IFL=[['t','المؤشر',2],['_p','الإنجاز','perf'],['val','القيمة الحالية','val'],['bl','خط الأساس (اختياري)','val'],['tg','المستهدف (2027)','val'],['wt','الوزن في حساب الهدف','wt'],['lk','يقود إلى','links'],['cm','طريقة احتساب القيمة','calc'],['cs','مصادر الحساب','x'],['ct','حساب المستهدف وخط الأساس','x'],['also','يظهر أيضاً تحت','also'],['tag','الإدارة المسؤولة','dept'],['dp','الإدارات المشاركة','depts']];
const FIELDS={root:[['t','العنوان',1],['_p','الأداء العام','perf'],['n','الرؤية والرسالة والقيم',3]],g:[['name','اسم الركيزة',1],['code','الرمز',1],['w','الوزن (%)','num'],['_p','أداء الهدف','perf'],['t','الهدف الاستراتيجي',2],['tag','الإدارة المسؤولة','dept'],['dp','الإدارات المشاركة','depts'],['n','الدور وتوصيف الهدف',3]],o:[['code','الرمز',1],['t','الهدف التكتيكي',2],['_p','أداء الهدف','perf'],['wt','الوزن داخل الهدف الاستراتيجي','wt'],['tag','الإدارة المسؤولة','dept'],['dp','الإدارات المشاركة','depts'],['n','النتيجة المرجوة',3]],grp:[['t','اسم المجموعة',1],['tag','جهة الاعتماد',1]],ks:[...IFL,['n','التعريف أو الملاحظة',2]],kt:[...IFL,['n','ملاحظة الارتباط (نص الوثيقة)',2]],ko:[...IFL,['n','ملاحظة الارتباط (نص الوثيقة)',2]],is:[['t','المبادرة',2],['pr','نسبة الإنجاز (%)','pct'],['tag','الإدارة المسؤولة','dept'],['dp','الإدارات المشاركة','depts'],['n','ملاحظة',2]],it:[['t','المبادرة',2],['pr','نسبة الإنجاز (%)','pct'],['tag','الإدارة المسؤولة','dept'],['dp','الإدارات المشاركة','depts'],['n','ملاحظة',2]]};
const IND=['ks','kt','ko'];
const dps=n=>Array.isArray(n.dp)?n.dp:[];
const fmtV=v=>Array.isArray(v)?v.join('، '):String(v??'');
const numOf=v=>{const x=String(v??'').replace(/[٠-٩]/g,d=>'٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٫/g,'.').replace(/[,٬]/g,'');const m=x.match(/-?\d+(?:\.\d+)?/);return m?parseFloat(m[0]):null};
function deltaP(n){if(!String(n.val??'').trim()||!String(n.bl??'').trim())return null;const a=numOf(n.val),b=numOf(n.bl);if(a==null||b==null)return null;const d=+(a-b).toFixed(2),pc=/[%٪]/.test(String(n.val)),sg=d>0?'+':'';return {d:sg+d,pc,p:!pc&&b?sg+Math.round(d/b*100)+'%':''}}
function deltaTxt(n){const x=deltaP(n);return x?`${x.d}${x.pc?' نقطة':''}${x.p?` (${x.p})`:''}`:''}
function deltaHTML(n){const x=deltaP(n);return x?`<bdi dir="ltr">${x.d}</bdi>${x.pc?' نقطة':''}${x.p?` (<bdi dir="ltr">${x.p}</bdi>)`:''}`:''}
const WID={root:250,g:290,o:272,grp:214,ks:300,is:300,kt:300,ko:300,it:300};
const ui={tr:true,dept:'',col:new Set(),sel:null,view:'map',focus:null,f:{ks:true,kt:true,ko:true,in:true},tf:{x:40,y:40,s:1}};
let byId=new Map(),par=new Map(),pil=new Map(),mir=new Map(),mirOf=new Map(),inc=new Map(),dep=new Map();
function index(){byId=new Map();par=new Map();pil=new Map();mir=new Map();mirOf=new Map();inc=new Map();dep=new Map();const w=(n,p,g)=>{byId.set(n.id,n);if(p)par.set(n.id,p.id);const gg=n.k==='g'?n.id:g;if(gg)pil.set(n.id,gg);(n.c||[]).forEach(c=>w(c,n,gg))};w(doc.root,null,null);
 const real=[...byId.values()];real.forEach(n=>{if(!IND.includes(n.k)&&!INI.includes(n.k))return;
  if(IND.includes(n.k))ids(n.also).forEach(pid=>{const t=byId.get(pid);if(!t||pid===homeOf(n)||t.k!==(n.k==='ks'?'g':'o'))return;const gr=(t.c||[]).find(x=>x.k==='grp'&&x.of===n.k);if(!gr)return;const v=Object.create(n);v.id=n.id+'~'+pid;v._m=n.id;v._p=pid;byId.set(v.id,v);par.set(v.id,gr.id);pil.set(v.id,pil.get(t.id));if(!mir.has(gr.id))mir.set(gr.id,[]);mir.get(gr.id).push(v);if(!mirOf.has(n.id))mirOf.set(n.id,[]);mirOf.get(n.id).push(v.id)});
  ids(n.lk).forEach(t=>{if(!inc.has(t))inc.set(t,[]);inc.get(t).push(n.id)});if(n.cm)ids(n.cs).forEach(t=>{if(!dep.has(t))dep.set(t,[]);dep.get(t).push(n.id)})});
 recompute()}
const col=id=>{const g=pil.get(id);if(!g)return 'var(--navy)';const i=doc.root.c.findIndex(x=>x.id===g);return `var(--p${i%5+1})`};
const fk=n=>K[n.k==='grp'?n.of:n.k]?.f;
const shown=n=>{const f=fk(n);return !f||ui.f[f]};
const kids=n=>[...(n.c||[]),...(mir.get(n.id)||[])].filter(shown);
const vkids=n=>ui.col.has(n.id)?[]:kids(n);
const count=n=>kids(n).reduce((a,k)=>a+(k.k==='grp'?0:1)+count(k),0);
const anc=id=>{const a=[];let p=par.get(id);while(p){a.unshift(p);p=par.get(p)}return a};
const uid=()=>'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const norm=s=>String(s??'').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/ؤ/g,'و').replace(/ئ/g,'ي').toLowerCase();
const short=x=>x.k==='root'?'الاستراتيجية':x.k==='g'?((x.code||'')+' '+(x.name||'')).trim():x.k==='o'?(x.code||x.t):x.t;
function level(L){ui.col=new Set();byId.forEach(n=>{if(n.c&&n.c.length&&!(L===4||anc(n.id).length<L))ui.col.add(n.id)})}

/* ---------- links & performance ---------- */
const INI=['is','it'],NUMS=['val','bl','tg','pr'];
const ids=a=>Array.isArray(a)?a:[];
const R0=n=>n&&n._m?byId.get(n._m)||n:n;
const AGG={sum:'المجموع',avg:'المتوسط',max:'الأعلى',min:'الأقل',ratio:'نسبة الأول إلى الثاني'};
const nv=v=>{const s=String(v??'').trim();return s?numOf(s):null};
const fmtN=x=>{if(x==null||!isFinite(x))return '—';const r=Math.abs(x)>=100?Math.round(x):Math.round(x*10)/10;return r.toLocaleString('en-US')};
const pct=a=>Math.round(Math.max(0,a)*100)+'%';
const ST=a=>a==null?'na':a>=.9?'ok':a>=.7?'wa':'bd',STL={ok:'على المسار',wa:'يحتاج متابعة',bd:'متأخر',na:'لا توجد بيانات كافية'};
const cl01=a=>Math.max(0,Math.min(1,a));
const Wt=n=>{const x=R0(n).wt;return x===''||x==null||isNaN(+x)?1:+x};
const homeOf=n=>n.k==='ks'?pil.get(n.id):(objOf(n.id)||{}).id;
const grpKids=(n,of)=>{const g=(n.c||[]).find(x=>x.k==='grp'&&x.of===of);return g?[...(g.c||[]),...(mir.get(g.id)||[])]:[]};
const twins=id=>[id,...(mirOf.get(id)||[])];
let VC=new Map(),SC=new Map(),relV=new Map(),pick=null,fst=null,rvI=-1;const VS=new Set();
function vals(n){n=R0(n);if(!n)return {};if(VC.has(n.id))return VC.get(n.id);let r;
 if(INI.includes(n.k))r={v:nv(n.pr),b:0,t:100};
 else{r={v:nv(n.val),b:nv(n.bl),t:nv(n.tg)};
  if(n.cm&&AGG[n.cm]){const src=ids(n.cs).map(i=>byId.get(i)).filter(x=>x&&!x._m&&(IND.includes(x.k)||INI.includes(x.k)));r.calc=1;r.ns=src.length;r.v=null;if(n.ct){r.b=null;r.t=null}
   if(VS.has(n.id))r.cyc=1;else{VS.add(n.id);const S=src.map(vals);VS.delete(n.id);r.nv=S.filter(s=>s.v!=null).length;
    const ag=key=>{const xs=S.map(s=>s[key]);if(n.cm==='ratio')return xs.length>=2&&xs[0]!=null&&xs[1]?xs[0]/xs[1]*100:null;const ok=xs.filter(x=>x!=null);if(!ok.length)return null;return n.cm==='sum'?ok.reduce((a,b)=>a+b,0):n.cm==='avg'?ok.reduce((a,b)=>a+b,0)/ok.length:n.cm==='max'?Math.max(...ok):Math.min(...ok)};
    r.v=ag('v');if(n.ct){r.b=ag('b');r.t=ag('t')}}}}
 VC.set(n.id,r);return r}
function ach(n){const {v,b,t}=vals(n);if(v==null||t==null)return null;if(b!=null&&t!==b)return (v-b)/(t-b);if(b!=null)return v>=t?1:(t?v/t:null);return t?v/t:null}
function aggS(it){it=it.filter(x=>x.a!=null&&x.w>0);if(!it.length)return null;const sw=it.reduce((a,x)=>a+x.w,0);return {s:it.reduce((a,x)=>a+cl01(x.a)*x.w,0)/sw,used:it}}
function score(n){if(!n)return null;if(SC.has(n.id))return SC.get(n.id);SC.set(n.id,null);let r=null;
 const it=L=>L.map(x=>({id:x.id,a:IND.includes(x.k)?ach(x):((score(x)||{}).s??null),w:Wt(x)}));
 if(n.k==='o'){const kt=grpKids(n,'kt'),ko=grpKids(n,'ko');r=aggS(it(kt));if(r){r.basis='kt';r.of=kt.length}else{r=aggS(it(ko));if(r){r.basis='ko';r.of=ko.length}}}
 else if(n.k==='g'){const L=[...grpKids(n,'ks'),...(n.c||[]).filter(x=>x.k==='o')];r=aggS(it(L));if(r)r.of=L.length}
 else if(n.k==='root'){const gs=n.c||[],tot=gs.reduce((a,g)=>a+(+g.w||0),0);r=aggS(gs.map(g=>({id:g.id,a:(score(g)||{}).s??null,w:tot?(+g.w||0):1})));if(r){r.of=gs.length;r.byW=!!tot}}
 SC.set(n.id,r);return r}
const perfOf=n=>{n=R0(n);if(!n)return null;return IND.includes(n.k)||INI.includes(n.k)?ach(n):((score(n)||{}).s??null)};
function unitTxt(n){if(n.cm==='ratio')return '%';const f=ids(n.cs).map(i=>byId.get(i)).find(x=>x&&(INI.includes(x.k)?String(x.pr??'').trim():String(x.val??'').trim()));if(!f)return '';if(INI.includes(f.k))return '%';const s=String(f.val).replace(/\(.*?\)/g,'').trim(),m=s.match(/[-\d٠-٩][\d٠-٩.,٬٫]*\s*(.*)$/);if(!m)return '';const u=m[1].trim();return !u?'':/^[%٪]/.test(u)?'%':' '+u}
function relOf(n){n=R0(n);if(!n)return [];const o=[];ids(n.lk).forEach(i=>o.push([i,'out']));(inc.get(n.id)||[]).forEach(i=>o.push([i,'in']));if(n.cm)ids(n.cs).forEach(i=>o.push([i,'src']));(dep.get(n.id)||[]).forEach(i=>o.push([i,'dep']));const seen=new Set();return o.filter(([i,t])=>{const x=byId.get(i);if(!x||x._m||i===n.id||seen.has(i+t))return false;seen.add(i+t);return true})}
function calcRel(){relV=new Map();const n=ui.sel&&byId.get(ui.sel);if(!n)return;const s=R0(n);twins(s.id).forEach(i=>{if(i!==ui.sel)relV.set(i,' twin')});relOf(s).forEach(([i])=>twins(i).forEach(j=>{if(!relV.has(j)&&j!==ui.sel)relV.set(j,' rel')}))}
const LDEF='<defs>'+[['l','mh-l'],['c','mh-c'],['t','mh-t']].map(([k,c])=>`<marker id="ah-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="${c}" d="M0 0L10 5L0 10z"/></marker>`).join('')+'</defs>';
function lpath(a,b,ty){let A=a,B=b;if(ty==='in'||ty==='src'){A=b;B=a}const ay=A.y+A.h/2,by=B.y+B.h/2;let x1,x2,c1,c2;
 if(B.x+B.w<A.x-10){x1=A.x;x2=B.x+B.w;c1=c2=(x1+x2)/2}else if(B.x>A.x+A.w+10){x1=A.x+A.w;x2=B.x;c1=c2=(x1+x2)/2}else{x1=A.x;x2=B.x;c1=c2=Math.min(A.x,B.x)-Math.min(170,50+Math.abs(by-ay)*.25)}
 return `<path class="l-${ty}" d="M${x1.toFixed(1)} ${ay.toFixed(1)}C${c1.toFixed(1)} ${ay.toFixed(1)} ${c2.toFixed(1)} ${by.toFixed(1)} ${x2.toFixed(1)} ${by.toFixed(1)}" marker-end="url(#ah-${ty==='tw'?'t':ty==='src'||ty==='dep'?'c':'l'})"/>`}
function drawLinks(){const n=ui.sel&&byId.get(ui.sel),a=n&&cur.get(ui.sel);if(!a||!relV.size){if(lnks.innerHTML)lnks.innerHTML='';return}const s=R0(n);let t='';
 relOf(s).forEach(([i,ty])=>twins(i).forEach(j=>{const b=cur.get(j);if(b&&els.has(j))t+=lpath(a,b,ty)}));
 twins(s.id).forEach(j=>{if(j===ui.sel)return;const b=cur.get(j);if(b&&els.has(j))t+=lpath(a,b,'tw')});lnks.innerHTML=LDEF+t}
const flagsOf=id=>(doc.flags||[]).map((x,i)=>[x,i]).filter(([x])=>x.id===id&&byId.has(x.src));
const FLL={val:'القيمة الحالية',bl:'خط الأساس',tg:'المستهدف',pr:'نسبة الإنجاز'};
const flagIds=()=>[...new Set((doc.flags||[]).filter(x=>byId.has(x.id)&&byId.has(x.src)).map(x=>x.id))];
function raiseFlags(n,f,a,b){a=String(a??'').trim();b=String(b??'').trim();if(a===b)return 0;const now=new Date().toISOString();let c=0;
 [...new Set(relOf(n).map(([i])=>i))].forEach(t=>{let x=doc.flags.find(y=>y.id===t&&y.src===n.id);if(!x){x={id:t,src:n.id,ch:{},at:now,by:myId||null};doc.flags.push(x);c++}x.ch=x.ch||{};if(x.ch[f]){x.ch[f][1]=b;if(x.ch[f][0]===b)delete x.ch[f]}else x.ch[f]=[a,b];x.at=now;x.by=myId||null;if(!Object.keys(x.ch).length)doc.flags.splice(doc.flags.indexOf(x),1)});
 if(doc.flags.length>500)doc.flags.splice(0,doc.flags.length-500);return c}
const flagToast=c=>{if(c)toast(c===1?'نُبّه عنصر مرتبط للمراجعة':c===2?'نُبّه عنصران مرتبطان للمراجعة':`نُبّه ${c} ${c<=10?'عناصر مرتبطة':'عنصراً مرتبطاً'} للمراجعة`)};
const ctxOf=x=>{x=R0(x);if(!x)return '';if(x.k==='g')return x.name||x.code||'';if(x.k==='o'){const g=byId.get(pil.get(x.id));return g?((g.code||'')+' '+(g.name||'')).trim():''}const o=objOf(x.id),g=byId.get(pil.get(x.id));return o?o.code:g?((g.code||'')+' '+(g.name||'')).trim():''};
const glyphOf=x=>(K[x.k]&&K[x.k].gl)||({g:'G',o:'O',root:'◎'}[x.k]||'');
const chipLab=x=>x.k==='o'?`${x.code||''} ${x.t}`.trim():x.k==='g'?`${x.code||''} ${x.name||''}`.trim():x.t;
const fmtF=(f,v)=>['lk','cs','also'].includes(f)?(Array.isArray(v)?v:String(v||'').split(',').filter(Boolean)).map(i=>{const x=byId.get(i)||(bflat().get(i)||{}).n;return x?chipLab(x):'(محذوف)'}).join('، '):f==='cm'?(AGG[v]||'تُدخل يدوياً'):f==='ct'?(v?'نعم':'لا'):fmtV(v);
function chip(id,xattr,extra){const x=byId.get(id);if(!x)return '';const a=perfOf(x),L=chipLab(x);return `<span class="lchip"><button type="button" data-go="${esc(id)}" title="${esc(ctxOf(x)+' · '+L)}"><i>${esc(glyphOf(x))}</i>${esc(L.length>72?L.slice(0,72)+'…':L)}${a!=null?` <b class="s-${ST(a)}">${pct(a)}</b>`:''}</button>${extra||''}${xattr?`<button type="button" class="x" ${xattr}="${esc(id)}" aria-label="إزالة">✕</button>`:''}</span>`}
function closure(id,seen=new Set()){const x=byId.get(id);if(!x||seen.has(id))return seen;seen.add(id);if(x.cm)ids(x.cs).forEach(i=>closure(i,seen));return seen}
function pickCands(n,f){const out=[],have=new Set(ids(n[f]));byId.forEach(x=>{if(x._m||x.id===n.id||have.has(x.id))return;
  if(f==='lk'){if(IND.includes(x.k))out.push(x)}else if(f==='cs'){if((IND.includes(x.k)||INI.includes(x.k))&&!closure(x.id).has(n.id))out.push(x)}else if(f==='also'){if((n.k==='ks'?x.k==='g':x.k==='o')&&x.id!==homeOf(n))out.push(x)}});return out}
function pickRes(n,f,q){const s=norm(String(q||'').trim()),L=pickCands(n,f).filter(x=>!s||norm([ctxOf(x),x.code,x.name,x.t].filter(Boolean).join(' ')).includes(s)),M=L.slice(0,40);
 return M.length?M.map(x=>`<button type="button" data-pkv="${esc(x.id)}"><i>${esc(glyphOf(x))}</i><span>${esc(chipLab(x))}</span><small>${esc(K[x.k].l)} · ${esc(ctxOf(x))}</small></button>`).join('')+(L.length>40?`<p class="lead">و${L.length-40} نتيجة أخرى؛ اكتب للتضييق</p>`:''):'<p class="lead">لا توجد نتائج</p>'}
const pickHTML=(n,f)=>`<div class="pk"><input id="pk-q" placeholder="${f==='also'?(n.k==='ks'?'ابحث عن هدف استراتيجي':'ابحث عن هدف تكتيكي'):f==='cs'?'ابحث عن مؤشر أو مبادرة':'ابحث عن مؤشر'}" autocomplete="off" aria-label="بحث"><div class="pkr" id="pk-res">${pickRes(n,f,'')}</div><button type="button" class="lk" data-pkx="1">إغلاق البحث</button></div>`;
function perfBlock(n){
 if(IND.includes(n.k)){const r=vals(n),a=ach(n),st=ST(a);
  const why=a==null?(r.cyc?'يوجد ربط دائري في مصادر الحساب':r.t==null?(r.calc&&n.ct?'لا توجد مستهدفات في مصادر الحساب بعد':'أدخل المستهدف والقيمة الحالية لحساب الإنجاز'):r.v==null?(r.calc?'لا توجد قيم في مصادر الحساب بعد':'أدخل القيمة الحالية لحساب الإنجاز'):'المستهدف صفر؛ لا يمكن حساب النسبة'):
   (r.b!=null&&r.t!==r.b?`التقدم من خط الأساس ${fmtN(r.b)} نحو المستهدف ${fmtN(r.t)}${r.t<r.b?' (الأقل أفضل)':''}${a<0?'؛ القيمة الحالية لم تتجاوز خط الأساس بعد':''}`:`القيمة ${fmtN(r.v)} ÷ المستهدف ${fmtN(r.t)}`);
  return `<div class="perf s-${st}"><div class="pt"><b>${a==null?'—':pct(a)}</b><span>${STL[st]}</span></div><div class="pb"><i style="width:${a==null?0:(cl01(a)*100).toFixed(1)}%"></i></div><p>${esc(why)}</p></div>`}
 const r=score(n),st=ST(r&&r.s);
 const note=n.k==='o'?(r?(r.basis==='kt'?`من ${r.used.length} من ${r.of} مؤشرات تكتيكية لها بيانات`:`لا بيانات للمؤشرات التكتيكية بعد، فحُسب من ${r.used.length} من ${r.of} مؤشرات تشغيلية`):'يُحسب من مؤشراته التكتيكية عند إدخال قيمها ومستهدفاتها'):n.k==='g'?(r?`من ${r.used.length} من ${r.of} عناصر (المؤشرات الاستراتيجية والأهداف التكتيكية)`:'يُحسب من مؤشراته الاستراتيجية وأهدافه التكتيكية عند توفر بياناتها'):(r?`متوسط مرجّح ${r.byW?'بأوزان الركائز':'بأوزان متساوية'} · ${r.used.length} من ${r.of} ركائز لها بيانات`:'يُحسب من الركائز عند توفر بيانات مؤشراتها');
 const rows=r?r.used.map(x=>{const s=R0(byId.get(x.id));return `<button type="button" class="br" data-go="${esc(x.id)}"><span><i>${esc(glyphOf(s))}</i>${esc(chipLab(s))}</span><em class="s-${ST(x.a)}">${pct(x.a)}</em><small>الوزن ${fmtN(x.w)}</small></button>`}).join(''):'';
 return `<div class="perf s-${st}"><div class="pt"><b>${r?pct(r.s):'—'}</b><span>${STL[st]}</span></div><div class="pb"><i style="width:${r?(r.s*100).toFixed(1):0}%"></i></div><p>${esc(note)}</p>${rows?`<div class="brk">${rows}</div>`:''}</div>`}
function linksBlock(n){const out=ids(n.lk).filter(i=>byId.has(i)),inn=inc.get(n.id)||[],P=pick&&pick.f==='lk';
 return `<div class="lks">${out.map(i=>chip(i,'data-unlk')).join('')}${P?'':'<button type="button" class="btn line sm" data-pick="lk">+ ربط بمؤشر</button>'}</div>${P?pickHTML(n,'lk'):''}${inn.length?`<div class="sub">تقود إليه (${inn.length})</div><div class="lks">${inn.map(i=>chip(i)).join('')}</div>`:''}`}
function calcBlock(n){const src=ids(n.cs).filter(i=>byId.has(i)),r=vals(n),P=pick&&pick.f==='cs';
 return `<select id="f-cm" data-f="cm"><option value="">تُدخل القيمة يدوياً</option>${Object.entries(AGG).map(([k,l])=>`<option value="${k}"${n.cm===k?' selected':''}>تُحسب تلقائياً: ${l}</option>`).join('')}</select>${n.cm?`<div class="sub">مصادر الحساب${n.cm==='ratio'?' (الأول ÷ الثاني × 100)':''}</div><div class="lks">${src.map((i,j)=>chip(i,'data-uncs',n.cm==='ratio'&&j===0&&src.length>1?'<button type="button" class="x" data-swap="1" aria-label="تبديل الترتيب" title="تبديل الترتيب">⇅</button>':'')).join('')}${P?'':'<button type="button" class="btn line sm" data-pick="cs">+ إضافة مصدر</button>'}</div>${P?pickHTML(n,'cs'):''}<label class="ck"><input type="checkbox" data-f="ct"${n.ct?' checked':''}> احسب المستهدف وخط الأساس بالطريقة نفسها</label>${r.ns?`<div class="hintv">${r.cyc?'تنبيه: يوجد ربط دائري':`القيمة المحسوبة ${fmtN(r.v)}${unitTxt(n)} · ${r.nv} من ${r.ns} مصادر لها قيم`}</div>`:''}`:''}`}
function alsoBlock(n){const L=ids(n.also).filter(i=>byId.has(i)),P=pick&&pick.f==='also';
 return `<div class="lks">${L.map(i=>chip(i,'data-unal')).join('')}${P?'':`<button type="button" class="btn line sm" data-pick="also">+ إظهاره تحت ${n.k==='ks'?'هدف استراتيجي':'هدف تكتيكي'} آخر</button>`}</div>${P?pickHTML(n,'also'):''}<div class="hintv">سجل واحد يظهر في أكثر من فرع؛ أي تعديل عليه ينعكس في كل مكان، ويدخل في إنجاز كل هدف يظهر تحته.</div>`}
function flagsBlock(n){const F=flagsOf(n.id);if(!F.length)return '';return `<ul class="flg">${F.map(([x,i])=>{const s=byId.get(x.src);return `<li><div>تغيّرت أرقام في <button type="button" class="lk" data-go="${esc(x.src)}">${esc((L=>L.length>80?L.slice(0,80)+'…':L)(chipLab(s)))}</button></div><div class="fch2">${Object.entries(x.ch||{}).map(([f,[a,b]])=>`<span>${esc(FLL[f]||f)}: <del>${esc(a||'فارغ')}</del> ← <ins>${esc(b||'فارغ')}</ins></span>`).join('')}</div><div class="fft"><small>${esc(fmtD(x.at))}${x.by?' · '+esc(who(x.by)):''}</small><button type="button" class="lk" data-fok="${i}">تمت المراجعة</button></div></li>`}).join('')}</ul>${F.length>1?`<button type="button" class="lk" data-fall="${esc(n.id)}">تمت مراجعة الكل (${F.length})</button>`:''}`}
function perfLine(n){const a=perfOf(n);if(a==null)return '';const st=ST(a);return `<span class="pf s-${st}" title="${STL[st]}"><span class="pb"><i style="width:${(cl01(a)*100).toFixed(1)}%"></i></span><b>${pct(a)}</b></span>`}
const scPill=n=>{const r=score(n);return r?`<span class="sc s-${ST(r.s)}" title="الإنجاز · ${STL[ST(r.s)]}">${pct(r.s)}</span>`:''};
const rootSc=n=>{const r=score(n);return r?`<span class="rs">الإنجاز العام <span class="sc s-${ST(r.s)}">${pct(r.s)}</span></span>`:''};
function metaLine(n){const s=R0(n),I=(inc.get(s.id)||[]).length,A=ids(s.also).filter(i=>byId.has(i)).length,m=[];if(s.cm&&AGG[s.cm])m.push(`<span class="fxm">ƒ ${AGG[s.cm]} · ${ids(s.cs).length} مصادر</span>`);if(I&&s.k!=='ko')m.push(`<span>تقود إليه ${I}</span>`);if(A)m.push(`<span>يظهر في ${A+1} ${s.k==='ks'?'أهداف استراتيجية':'أهداف'}</span>`);return m.length?`<span class="mt">${m.join('')}</span>`:''}
const olSc=n=>{const a=perfOf(n);return a==null?'':`<span class="sc s-${ST(a)}">${pct(a)}</span>`};
function redrawAll(){for(const x of els.values())x._h=null;render();renderPanel(true)}
function afterCalc(n,before){changed();const now=vals(n).v,c=raiseFlags(n,'val',before==null?'':fmtN(before),now==null?'':fmtN(now));changed();redrawAll();flagToast(c)}
function addRef(n,f,id){const before=vals(n).v;hist();n[f]=[...ids(n[f]).filter(x=>x!==id),id];
 if(f==='also'){const t=byId.get(id);if(t){ensureGrp(t,n.k);ui.col.delete(t.id);anc(t.id).forEach(a=>ui.col.delete(a));const g=(t.c||[]).find(x=>x.k==='grp'&&x.of===n.k);if(g)ui.col.delete(g.id)}}
 index();if(f==='cs'&&n.cm)afterCalc(n,before);else{changed();redrawAll();toast(f==='lk'?'أُضيف الربط':f==='also'?'أصبح يظهر أيضاً تحت الهدف المختار':'أُضيف المصدر')}const q=$('#pk-q');q&&q.focus()}
function remRef(n,f,id){const before=vals(n).v;hist();n[f]=ids(n[f]).filter(x=>x!==id);if(!n[f].length)delete n[f];index();if(f==='cs'&&n.cm)afterCalc(n,before);else{changed();redrawAll()}}
function unMirror(v){const s=byId.get(v._m);if(!s)return;hist();s.also=ids(s.also).filter(x=>x!==v._p);if(!s.also.length)delete s.also;ui.sel=par.get(v.id)||s.id;pick=null;afterData();toast('أُزيل ظهوره من هذا الهدف؛ الأصل باقٍ','تراجع',undo,6000)}
function perfOverview(){const r=score(doc.root),st=ST(r&&r.s),gs=doc.root.c,c={ok:0,wa:0,bd:0,na:0};byId.forEach(n=>{if(n._m||!IND.includes(n.k))return;c[ST(ach(n))]++});const fl=flagIds().length;
 return `<h3>الأداء</h3><div class="perf big s-${st}"><div class="pt"><b>${r?pct(r.s):'—'}</b><span>الإنجاز العام · ${STL[st]}</span></div><div class="pb"><i style="width:${r?(r.s*100).toFixed(1):0}%"></i></div></div>
${gs.map(g=>{const s=score(g);return `<button class="wrow pr" data-go="${esc(g.id)}" style="--c:${col(g.id)}"><span>${esc(g.name||g.code)}</span><span class="wb s-${ST(s&&s.s)}"><i style="width:${s?(s.s*100).toFixed(1):0}%"></i></span><b>${s?pct(s.s):'—'}</b></button>`}).join('')}
<div class="stc"><span class="s-ok">${c.ok} على المسار</span><span class="s-wa">${c.wa} يحتاج متابعة</span><span class="s-bd">${c.bd} متأخر</span><span class="s-na">${c.na} بلا بيانات كافية</span></div>
${fl?`<div class="rvline"><span><b>${fl}</b> ${fl===1?'عنصر يحتاج':fl===2?'عنصران يحتاجان':fl<=10?'عناصر تحتاج':'عنصراً يحتاج'} مراجعة بعد تغيّر أرقام مرتبطة بها</span><button class="lk" data-rvgo="1">عرضها</button><button class="lk" data-rvall="1">اعتبارها مراجَعة</button></div>`:''}
<details class="how"><summary>كيف يُحسب الإنجاز وكيف تنعكس التعديلات؟</summary><ul><li><b>المؤشر:</b> (القيمة الحالية − خط الأساس) ÷ (المستهدف − خط الأساس). بدون خط أساس: القيمة ÷ المستهدف. إذا كان المستهدف أقل من خط الأساس فالأقل أفضل.</li><li><b>الهدف التكتيكي:</b> متوسط مرجّح لإنجاز مؤشراته التكتيكية، وإن لم تتوفر بياناتها فمؤشراته التشغيلية.</li><li><b>الهدف الاستراتيجي:</b> متوسط مرجّح لمؤشراته الاستراتيجية وأهدافه التكتيكية.</li><li><b>الاستراتيجية:</b> متوسط مرجّح بأوزان الركائز.</li><li>الأوزان متساوية افتراضياً ويمكن تعديلها لكل عنصر، ويدخل إنجاز كل عنصر في التجميع بين 0% و100%.</li><li><b>المؤشر المحسوب:</b> قيمته مجموع مصادره أو متوسطها أو أعلاها أو أقلها أو نسبة أحدها إلى الآخر، وتتحدث تلقائياً.</li><li><b>العنصر المشترك:</b> سجل واحد يظهر تحت أكثر من هدف ويدخل في إنجاز كل منها.</li><li><b>التنبيه:</b> عند تغيير قيمة أو مستهدف أو خط أساس، تُعلَّم العناصر المرتبطة به بـ«يحتاج مراجعة».</li></ul></details>`}

/* ---------- shell ---------- */
const drop='<svg width="34" height="34" viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="16" fill="rgba(255,255,255,.12)"/><path d="M17 6c4.5 6 7.5 10 7.5 14a7.5 7.5 0 0 1-15 0C9.5 16 12.5 12 17 6z" fill="#fff"/><path d="M13.5 20.5a3.5 3.5 0 0 0 3.5 3.5" stroke="#0b2a5b" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
$('#app').innerHTML=`<header class="top"><div class="brand">${drop}<div><h1>خريطة استراتيجية سقاية 2026</h1><small>الأهداف والمؤشرات والمبادرات · ص19–33</small></div></div>
<div class="search" role="search"><svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#fff" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></svg><input id="q" type="search" placeholder="ابحث عن هدف أو مؤشر أو مبادرة أو إدارة" autocomplete="off" aria-label="بحث"><span id="qc"></span><button class="ib" id="qp" aria-label="النتيجة السابقة">‹</button><button class="ib" id="qn" aria-label="النتيجة التالية">›</button></div>
<div class="acts"><button class="ib" id="undo" title="تراجع (Ctrl+Z)" aria-label="تراجع">↶</button><button class="ib" id="redo" title="إعادة (Ctrl+Y)" aria-label="إعادة">↷</button>
<div class="menu"><button class="btn ghost" id="exp" aria-haspopup="true" aria-expanded="false">تصدير</button><div class="pop" id="expm" hidden>
<button data-x="csv">جدول Excel<small>ملف CSV بكل الأهداف والمؤشرات والمبادرات</small></button>
<button data-x="md">XMind أو أدوات الخرائط<small>ملف Markdown يُستورد كخريطة ذهنية</small></button>
<button data-x="json">نسخة احتياطية<small>ملف JSON يمكن استيراده لاحقاً</small></button>
<button data-x="chg">تقرير التعديلات<small>ملف CSV بكل ما تغيّر عن الأصل وقيمته الأصلية</small></button>
<button data-x="imp">استيراد نسخة احتياطية…<small>يستبدل محتوى الخريطة الحالي</small></button></div></div>
<button class="btn ghost" id="rqb">الطلبات</button><button class="btn ghost" id="meb"></button><button class="btn solid" id="save" disabled>إرسال للاعتماد</button><span class="st" id="st"></span></div></header>
<div class="bar2"><div class="seg" id="views"><button data-v="map">الخريطة</button><button data-v="list">القائمة</button><button data-v="changes">التعديلات <b class="nb" id="chn"></b></button></div>
<div class="g2"><span class="lbl">التوسيع حتى</span><div class="seg" id="levels"><button data-l="1">الأهداف الاستراتيجية</button><button data-l="2">التكتيكية</button><button data-l="3">المجموعات</button><button data-l="4">الكل</button></div></div>
<div class="g2" id="filters"><span class="lbl">إظهار المؤشرات</span><button class="chip" data-f="ks" title="المؤشرات الاستراتيجية">★ استراتيجية</button><button class="chip" data-f="kt" title="المؤشرات التكتيكية">◆ تكتيكية</button><button class="chip" data-f="ko" title="المؤشرات التشغيلية">● تشغيلية</button><button class="chip" data-f="in">▪ المبادرات</button></div>
<div class="g2"><label class="lbl" for="dsel">الإدارة</label><select id="dsel" class="sel2"></select><span class="lbl" id="dcnt"></span></div>
<div class="g2"><button class="chip trk" id="trk">تمييز التعديلات</button><button class="chip rvw" id="rvw" hidden>يحتاج مراجعة <b class="nb" id="rvn"></b></button></div>
<button class="btn line sm" id="ovb">الملخص</button></div>
<div class="main"><div id="stage" aria-label="الخريطة الذهنية"><div id="world"><svg id="wires"></svg><svg id="lnks"></svg><div id="nodes" role="tree"></div></div><div id="fchip" hidden></div>
<div class="zoom"><button id="zi" aria-label="تكبير">+</button><span id="zv">100%</span><button id="zo" aria-label="تصغير">−</button><button id="zf">ملاءمة</button></div>
<p class="hint">اسحب لتحريك الخريطة · Ctrl مع العجلة للتكبير · انقر مرتين على عقدة لتعديلها</p></div>
<div id="outline" hidden></div><div id="changes" hidden></div><aside id="panel" aria-label="التفاصيل"></aside></div>
<div id="toast" role="status" aria-live="polite"></div><div id="dlg" hidden></div><input id="file" type="file" accept=".json,application/json" hidden>`;
const stage=$('#stage'),world=$('#world'),wires=$('#wires'),lnks=$('#lnks'),layer=$('#nodes'),panel=$('#panel');

/* ---------- map ---------- */
const els=new Map(),cur=new Map();let fin=new Map(),bounds={W:1,H:1},raf=0,hitSet=new Set();
function nodeHTML(n){
 if(n.k==='root')return `<span class="tx">${esc(n.t)}</span>${rootSc(n)}`;
 if(n.k==='g')return `<span class="hd"><b>${esc(n.code)}</b><span class="pill">${esc(n.name)}${n.w!==''&&n.w!=null?' · '+esc(n.w)+'%':''}</span>${scPill(n)}</span><span class="tx">${esc(n.t)}</span>${deptLine(n)}`;
 if(n.k==='o')return `<span class="hd"><span class="hc"><b>${esc(n.code)}</b>${scPill(n)}</span><span>${esc(n.tag)}${dps(n).length?`<i class="pl" dir="ltr" title="${esc(dps(n).join('، '))}">+${dps(n).length}</i>`:''}</span></span><span class="tx">${esc(n.t)}</span>`;
 if(n.k==='grp')return `<span class="tx">${esc(n.t)}</span>`;
 return `<span class="tx"><span class="gl">${K[n.k].gl}</span>${esc(n.t)}</span>${valLine(n)}${perfLine(n)}${IND.includes(n.k)?metaLine(n):''}${deptLine(n)}`}
function valLine(n){if(!IND.includes(n.k))return '';const s=R0(n),r=vals(s),v=String(s.val??'').trim(),b=String(s.bl??'').trim(),t=String(s.tg??'').trim(),u=s.cm?unitTxt(s):'';const cv=s.cm?(r.v==null?'—':fmtN(r.v)+u):v,cb=s.cm&&s.ct?(r.b==null?'':fmtN(r.b)+u):b,ct=s.cm&&s.ct?(r.t==null?'':fmtN(r.t)+u):t;if(!cv&&!cb&&!ct)return '';const d=s.cm?'':deltaTxt(s);return `<span class="vl">${s.cm?'<i class="fx" title="قيمة محسوبة">ƒ</i>':''}<b>${cv?esc(cv):'—'}</b>${ct?`<span>المستهدف ${esc(ct)}</span>`:''}${cb?`<span>خط الأساس ${esc(cb)}</span>`:''}${d?`<span class="dt">${deltaHTML(s)}</span>`:''}</span>`}
function deptLine(n){const p=dps(n);if(!n.tag&&!p.length)return '';return `<span class="dl">${n.tag?`<b>${esc(n.tag)}</b>`:''}${p.length?`${n.tag?' · ':''}مشاركة: ${esc(p.join('، '))}`:''}</span>`}
const tgHTML=n=>kids(n).length?`<button class="tg${ui.tr&&ui.col.has(n.id)&&inside.has(n.id)?' chg':''}" data-tg="${esc(n.id)}" aria-label="${ui.col.has(n.id)?'فتح الفرع':'طي الفرع'}">${ui.col.has(n.id)?count(n)||'+':'−'}</button>`:'';
function layoutMap(anchor){calcRel();
 const top=ui.focus&&byId.get(ui.focus)||doc.root;const list=[];const walk=(n,d)=>{list.push([n,d]);vkids(n).forEach(c=>walk(c,d+1))};walk(top,0);
 const keep=new Set(list.map(x=>x[0].id));for(const [id,el] of els)if(!keep.has(id)){el.remove();els.delete(id);cur.delete(id)}
 const a0=anchor&&cur.get(anchor)?{...cur.get(anchor)}:null;
 list.forEach(([n])=>{let el=els.get(n.id);if(!el){el=document.createElement('div');el.dataset.id=n.id;el.setAttribute('role','treeitem');layer.appendChild(el);els.set(n.id,el)}
  const h=nodeHTML(n)+marks(n)+tgHTML(n),cl=`nd k-${n.k}${ui.sel===n.id?' sel':''}${hitSet.has(n.id)?' hit':''}${chCls(n)}${dSet.has(n.id)?' dm':''}${n._m?' mir':''}${relV.get(n.id)||''}`;
  if(el._h!==h&&!el.classList.contains('editing')){el.innerHTML=h;el._h=h}if(el.className!==cl&&!el.classList.contains('editing'))el.className=cl;
  el.style.width=WID[n.k]+'px';el.style.setProperty('--c',col(n.id));el.setAttribute('aria-selected',ui.sel===n.id)});
 const H=new Map();list.forEach(([n])=>H.set(n.id,els.get(n.id).offsetHeight));
 const cw=[];list.forEach(([n,d])=>cw[d]=Math.max(cw[d]||0,WID[n.k]));const cr=[0];for(let d=1;d<cw.length;d++)cr[d]=cr[d-1]+cw[d-1]+68;
 const W=cr[cw.length-1]+cw[cw.length-1],gap=d=>d===0?30:d===1?16:8,S=new Map();
 const size=(n,d)=>{const k=vkids(n);let s=0;k.forEach((c,i)=>{s+=(i?gap(d):0)+size(c,d+1)});const v=Math.max(H.get(n.id),s);S.set(n.id,[v,s]);return v};size(top,0);
 const P=new Map();
 const place=(n,d,y0)=>{const [v,s]=S.get(n.id),h=H.get(n.id),k=vkids(n);let y;
  if(k.length){let y1=y0+(v-s)/2;k.forEach((c,i)=>{if(i)y1+=gap(d);place(c,d+1,y1);y1+=S.get(c.id)[0]});const a=P.get(k[0].id),b=P.get(k[k.length-1].id);y=Math.min(Math.max((a.y+a.h/2+b.y+b.h/2)/2-h/2,y0),y0+v-h)}else y=y0+(v-h)/2;
  P.set(n.id,{x:W-cr[d]-WID[n.k],y,w:WID[n.k],h,d})};
 place(top,0,0);bounds={W,H:S.get(top.id)[0]};fin=P;
 world.style.width=W+'px';world.style.height=bounds.H+'px';wires.setAttribute('width',W);wires.setAttribute('height',bounds.H);lnks.setAttribute('width',W);lnks.setAttribute('height',bounds.H);
 if(a0&&P.get(anchor)){const p=P.get(anchor),dx=p.x-a0.x,dy=p.y-a0.y;if(dx||dy){for(const c of cur.values()){c.x+=dx;c.y+=dy}ui.tf.x-=dx*ui.tf.s;ui.tf.y-=dy*ui.tf.s;applyTf()}}
 animate(P,list)}
function animate(P,list){cancelAnimationFrame(raf);const from=new Map();
 list.forEach(([n])=>{const t=P.get(n.id);let f=cur.get(n.id);if(!f){const pp=cur.get(par.get(n.id));f=pp?{x:pp.x+pp.w-t.w,y:pp.y+(pp.h-t.h)/2,o:0}:{x:t.x,y:t.y,o:0}}from.set(n.id,f)});
 const dur=reduce?0:260,t0=performance.now();
 const step=now=>{const k=dur?Math.min(1,(now-t0)/dur):1,e=1-Math.pow(1-k,3);
  list.forEach(([n])=>{const a=from.get(n.id),b=P.get(n.id),x=a.x+(b.x-a.x)*e,y=a.y+(b.y-a.y)*e;cur.set(n.id,{x,y,w:b.w,h:b.h});const el=els.get(n.id);el.style.transform=`translate(${x}px,${y}px)`;el.style.opacity=a.o===0&&k<1?Math.max(.15,e):''});
  let s='';list.forEach(([n,d])=>{if(!d)return;const p=cur.get(par.get(n.id)),c=cur.get(n.id);if(!p||!c)return;const x1=p.x,y1=p.y+p.h/2,x2=c.x+c.w,y2=c.y+c.h/2,m=(x1+x2)/2;s+=`<path d="M${x1.toFixed(1)} ${y1.toFixed(1)}C${m.toFixed(1)} ${y1.toFixed(1)} ${m.toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}" style="stroke:${col(n.id)}" stroke-width="${d<=1?2.8:d===2?2:1.5}"/>`});
  wires.innerHTML=s;drawLinks();if(k<1)raf=requestAnimationFrame(step)};
 step(t0)}
function applyTf(smooth){world.classList.toggle('smooth',!!smooth);world.style.transform=`translate(${ui.tf.x}px,${ui.tf.y}px) scale(${ui.tf.s})`;$('#zv').textContent=Math.round(ui.tf.s*100)+'%'}
function fit(smooth,all){if(ui.view!=='map')return;const r=stage.getBoundingClientRect();if(!r.width)return;const m=r.width<500?16:40,aw=r.width-2*m,ah=r.height-2*m-40,f=Math.min(aw/bounds.W,ah/bounds.H,1),s=all?Math.max(.2,f):Math.min(1,Math.max(r.width<500?.5:.62,f)),w=bounds.W*s,h=bounds.H*s;
 ui.tf={s,x:w<=aw?(r.width-w)/2:r.width-m-w,y:h<=ah?m+(ah-h)/2:m};applyTf(smooth)}
function focusOn(id){const p=fin.get(id);if(!p)return;const r=stage.getBoundingClientRect();if(ui.tf.s<.75)ui.tf.s=.9;const s=ui.tf.s;ui.tf.x=r.width/2-(p.x+p.w/2)*s;ui.tf.y=r.height/2-(p.y+p.h/2)*s;applyTf(!reduce)}
function zoomAt(px,py,f){const s=Math.min(2.5,Math.max(.2,ui.tf.s*f)),k=s/ui.tf.s;ui.tf.x=px-(px-ui.tf.x)*k;ui.tf.y=py-(py-ui.tf.y)*k;ui.tf.s=s;applyTf()}
function reveal(id){if(ui.view==='list'){const r=$(`.orow[data-id="${CSS.escape(id)}"]`);r&&r.scrollIntoView({block:'nearest',behavior:reduce?'auto':'smooth'});return}
 const p=fin.get(id);if(!p)return;const r=stage.getBoundingClientRect(),s=ui.tf.s,sx=ui.tf.x+p.x*s,sy=ui.tf.y+p.y*s,m=30;
 if(sx<m||sy<m||sx+p.w*s>r.width-m||sy+p.h*s>r.height-m-50){ui.tf.x=r.width/2-(p.x+p.w/2)*s;ui.tf.y=r.height/2-(p.y+p.h/2)*s;applyTf(!reduce)}}

/* ---------- outline ---------- */
function rowLabel(n){
 if(n.k==='root')return esc(n.t)+olSc(n);
 if(n.k==='g')return `<span class="code">${esc(n.code)}</span><span class="pill">${esc(n.name)}${n.w!==''&&n.w!=null?' · '+esc(n.w)+'%':''}</span>${esc(n.t)}${olSc(n)}${omDept(n)}`;
 if(n.k==='o')return `<span class="code">${esc(n.code)}</span>${esc(n.t)}${olSc(n)}<span class="tag">${esc(n.tag)}${dps(n).length?' + '+esc(dps(n).join('، ')):''}</span>`;
 if(n.k==='grp')return `${esc(n.t)} <span class="tag">${(n.c||[]).length}${n.tag?' · '+esc(n.tag):''}</span>`;
 const m=(n.k==='kt'||n.k==='ko'||n.k==='ks')&&n.n?`<span class="om">${esc(n.n.split('\n')[0])}</span>`:'';
 const s=R0(n),v=IND.includes(n.k)&&(String(s.val??'').trim()||String(s.bl??'').trim()||String(s.tg??'').trim())?`<span class="om">القيمة: <b>${esc(String(s.val??'').trim()||'—')}</b>${String(s.tg??'').trim()?` · المستهدف: ${esc(s.tg)}`:''}${String(s.bl??'').trim()?` · خط الأساس: ${esc(s.bl)}`:''}${deltaTxt(s)?` · <span class="dt">${deltaHTML(s)}</span>`:''}</span>`:'';
 return `<span class="gl">${K[n.k].gl}</span>${esc(n.t)}${olSc(n)}${v}${omDept(n)}${m}`}
const omDept=n=>{const p=dps(n);if(!n.tag&&!p.length)return '';return `<span class="om">${n.tag?`المسؤولة: ${esc(n.tag)}`:''}${p.length?`${n.tag?' · ':''}مشاركة: ${esc(p.join('، '))}`:''}</span>`};
function renderOutline(){const top=ui.focus&&byId.get(ui.focus)||doc.root;
 const row=n=>{const has=kids(n).length,open=has&&!ui.col.has(n.id);
  return `<li role="treeitem"${has?` aria-expanded="${open}"`:''} style="--c:${col(n.id)}"><div class="orow k-${n.k}${ui.sel===n.id?' sel':''}${hitSet.has(n.id)?' hit':''}${chCls(n)}${dSet.has(n.id)?' dm':''}${n._m?' mir':''}" data-id="${esc(n.id)}">${has?`<button class="ot" data-tg="${esc(n.id)}" aria-label="${open?'طي':'فتح'}">${open?'▾':'◂'}</button>`:'<span class="ot0"></span>'}<span class="ob">${marks(n)}${rowLabel(n)}</span></div>${open?`<ul role="group">${vkids(n).map(row).join('')}</ul>`:''}</li>`};
 $('#outline').innerHTML=`<ul class="ol" role="tree">${row(top)}</ul>`}

/* ---------- panel ---------- */
let editHist=false,panelKey='';
function stats(){const c={g:0,o:0,ks:0,kt:0,ko:0,is:0,it:0};byId.forEach(n=>{if(!n._m&&n.k in c)c[n.k]++});return c}
function overview(){const c=stats(),gs=doc.root.c,mx=Math.max(1,...gs.map(g=>+g.w||0)),sum=gs.reduce((a,g)=>a+(+g.w||0),0);
 return `<button class="px" aria-label="إغلاق">✕</button><h2>نظرة عامة</h2><p class="lead">${esc(doc.root.n?doc.root.n.split('\n')[0]:'')}</p>${API?`<div class="howto"><b>تقترح تعديلاً؟</b> اختر أي عنصر وعدّله، ثم اضغط «إرسال للاعتماد». تظهر التعديلات للجميع بعد اعتمادها.${me?'':' <button class="lk" data-login="1">الدخول باسمك</button>'}</div>`:''}<p class="verl">النسخة المعتمدة رقم ${REV}${doc.log&&doc.log.length?' · آخر اعتماد '+esc(fmtD(doc.log[doc.log.length-1].at)):''}</p>
<div class="stats"><div class="stat"><b>${c.g}</b><span>أهداف استراتيجية</span></div><div class="stat"><b>${c.o}</b><span>أهداف تكتيكية</span></div><div class="stat"><b>${c.is+c.it}</b><span>مبادرة</span></div><div class="stat"><b>${c.ks}</b><span>مؤشرات استراتيجية</span></div><div class="stat"><b>${c.kt}</b><span>مؤشرات تكتيكية</span></div><div class="stat"><b>${c.ko}</b><span>مؤشرات تشغيلية</span></div></div>
${perfOverview()}${valStats()}<button class="chgline${dB.length?'':' z'}" data-cv="1"><b>${dB.length}</b> ${dB.length===1?'تعديل':'تعديلات'} على ${esc(baseName())}<span>عرضها ←</span></button>
<h3>أوزان الركائز · انقر للتركيز على ركيزة</h3>${gs.map(g=>`<button class="wrow" data-focus="${esc(g.id)}" style="--c:${col(g.id)}"><span>${esc(g.name||g.code)}</span><span class="wb"><i style="width:${(+g.w||0)/mx*100}%"></i></span><b>${esc(g.w??'')}%</b></button>`).join('')}
<div class="wsum${sum!==100?' bad':''}">مجموع الأوزان ${sum}%${sum!==100?' — يُفترض أن يكون 100%':''}</div>
${deptOverview()}<h3>مستويات القياس</h3><div class="legend"><div>★ مؤشر استراتيجي <span>· يعتمده مجلس الأمناء</span></div><div>◆ مؤشر تكتيكي <span>· تعتمده اللجنة التنفيذية</span></div><div>● مؤشر تشغيلي <span>· تعتمده الإدارة في خطتها</span></div><div>▪ مبادرة <span>· ★ للمبادرات الاستراتيجية</span></div></div>
<h3>اختصارات لوحة المفاتيح</h3><div class="keys"><kbd>← →</kbd><span>الانتقال إلى الفرع أو الأصل</span><kbd>↑ ↓</kbd><span>التنقل بين العناصر المتجاورة</span><kbd>مسافة</kbd><span>طي الفرع أو فتحه</span><kbd>Enter</kbd><span>إضافة عنصر مماثل</span><kbd>Tab</kbd><span>إضافة عنصر فرعي</span><kbd>F2</kbd><span>تعديل النص</span><kbd>Delete</kbd><span>حذف (مع إمكانية التراجع)</span><kbd>Ctrl+S</kbd><span>حفظ</span></div>
<p class="src">المصدر: ${esc(doc.source||'')}</p>`}
function subCounts(n){const c={};const w=x=>(x.c||[]).forEach(y=>{if(y.k!=='grp')c[y.k]=(c[y.k]||0)+1;w(y)});w(n);
 const L={g:'أهداف استراتيجية',o:'أهداف تكتيكية',ks:'مؤشرات استراتيجية',is:'مبادرات استراتيجية',kt:'مؤشرات تكتيكية',ko:'مؤشرات تشغيلية',it:'مبادرات'};
 return Object.keys(L).filter(k=>c[k]).map(k=>`${c[k]} ${L[k]}`).join(' · ')}
function addOpts(n){if(n.k==='root')return [['g','هدف استراتيجي']];if(n.k==='g')return [['o','هدف تكتيكي'],['ks','مؤشر استراتيجي'],['is','مبادرة استراتيجية']];if(n.k==='o')return [['kt','مؤشر تكتيكي'],['ko','مؤشر تشغيلي'],['it','مبادرة'],['o','هدف تكتيكي بعده']];if(n.k==='grp')return [[n.of,K[n.of].l]];return [[n.k,K[n.k].l+' بعده']]}
function renderPanel(force){
 const key=ui.sel||'';if(!force&&key===panelKey&&panel.contains(document.activeElement)&&document.activeElement.matches('input,textarea'))return;if(key!==panelKey){pick=null;panel.scrollTop=0}panelKey=key;
 const n0=ui.sel&&byId.get(ui.sel);if(!n0){panel.innerHTML=overview();panel.style.removeProperty('--c');return}
 const n=R0(n0),isM=n0!==n;
 const pg=byId.get(par.get(n.id)),lay=n.k==='ks'?(pg&&pg.tag)||'يعتمده مجلس الأمناء':n.k==='kt'?'تعتمده اللجنة التنفيذية':n.k==='ko'?'تعتمده '+((pg&&pg.tag)||'الإدارة')+' في خطتها':n.k==='o'?'المالك: '+(n.tag||'—'):n.k==='g'?(n.name||'')+(n.w!==''&&n.w!=null?' · الوزن '+n.w+'%':''):'';
 const glyph=K[n.k].gl||({root:'◎',g:'G',o:'O',grp:'≡'}[n.k]);
 const crumbs=anc(n0.id).map(a=>`<button data-go="${esc(a)}">${esc(short(byId.get(a)))}</button>`).join('<span>‹</span>');
 const cs=chMap.get(n.id)||{},bn=bflat().get(n.id);
 const fields=(FIELDS[n.k]||[]).map(([f,l,t])=>{if(t==='x')return '';const v=n[f]??'',id='f-'+f,FF=t==='calc'?['cm','cs','ct']:[f],ed=!!(cs.ed&&bn&&FF.some(z=>cs.ed.includes(z)));let ctl;
  if(t==='perf')ctl=perfBlock(n);
  else if(t==='links')ctl=linksBlock(n);
  else if(t==='calc')ctl=calcBlock(n);
  else if(t==='also')ctl=alsoBlock(n);
  else if(t==='wt')ctl=`<input id="${id}" data-f="${f}" type="number" min="0" step="0.5" inputmode="decimal" value="${esc(v)}" placeholder="1"><div class="hintv">الافتراضي 1 (أوزان متساوية)، والصفر يستبعده من الحساب</div>`;
  else if(t==='pct')ctl=`<input id="${id}" data-f="${f}" type="number" min="0" max="100" step="1" inputmode="numeric" value="${esc(v)}" placeholder="من 0 إلى 100">`;
  else if(t==='dept')ctl=deptSel(n,id);
  else if(t==='depts')ctl=deptChips(n,id,l);
  else if(t==='val'&&n.cm&&(f==='val'||n.ct)){const r=vals(n),x=r[f==='val'?'v':f==='bl'?'b':'t'];ctl=`<div class="ro" id="${id}">${x==null?'—':esc(fmtN(x)+unitTxt(n))}</div><div class="hintv">تُحسب تلقائياً من مصادر الحساب</div>`}
  else if(t==='val')ctl=`<input id="${id}" data-f="${f}" value="${esc(v)}" placeholder="${f==='val'?'مثال: 85% أو 40 مليون ريال':f==='tg'?'مثال: 90% أو 45 مليون ريال':'مثال: 72% (2025)'}">${f==='bl'&&!n.cm?`<div class="hintv" id="dlt">${deltaTxt(n)?'الفرق عن خط الأساس: '+deltaHTML(n):''}</div>`:''}`;
  else if(t==='num')ctl=`<input id="${id}" data-f="${f}" type="number" min="0" max="100" step="1" inputmode="numeric" value="${esc(v)}">`;
  else if(t===1)ctl=`<input id="${id}" data-f="${f}" value="${esc(v)}">`;
  else ctl=`<textarea id="${id}" data-f="${f}" rows="${t===3?6:3}">${esc(v)}</textarea>`;
  const og=ed?FF.filter(z=>cs.ed.includes(z)).map(z=>`<div class="orig"><span>الأصل${FF.length>1?' ('+esc(fLab(n.k,z))+')':''}:</span> <del>${esc(fmtF(z,bn.n[z])||'(فارغ)')}</del> <button class="lk" data-rvf="${z}">استعادة الأصل</button></div>`).join(''):'';
  return `<div class="fld${ed?' fch':''}${t==='perf'?' fperf':''}"><label for="${id}">${l}${ed?' <span class="mk ed">معدّل</span>':''}</label>${ctl}${newDeptFor===f?`<div class="ndrow"><input id="nd-in" placeholder="اسم الإدارة الجديدة" aria-label="اسم الإدارة الجديدة"><button class="btn line sm" data-ndok="1">إضافة</button><button class="lk" data-ndx="1">إلغاء</button></div>`:''}${og}</div>`}).join('');
 const who1=lastSave(n.id),chNote=cs.add?`<div class="chnote add"><span class="mk add">جديد</span> أُضيف بعد ${esc(baseName())}${who1?` · ${esc(who1)}`:''} <button class="lk" data-rva="1">إزالة الإضافة</button></div>`:cs.move&&bn?`<div class="chnote"><span class="mk mv">منقول</span> كان تحت «${esc(short(bflat().get(bn.p).n))}» <button class="lk" data-rvm="1">إعادته</button></div>`:(cs.ed&&who1)?`<div class="chnote">آخر اعتماد لتعديله: ${esc(who1)}</div>`:'';
 const hasK=kids(n0).length,isRoot=n.k==='root',fb=flagsBlock(n),home=isM?byId.get(homeOf(n)):null;
 panel.style.setProperty('--c',col(n0.id));
 panel.innerHTML=`<button class="px" aria-label="إغلاق">✕</button>${crumbs?`<nav class="crumbs" aria-label="المسار">${crumbs}</nav>`:''}<div class="kind"><i>${glyph}</i>${K[n.k].l}</div>${lay?`<div class="kind"><small>${esc(lay)}</small></div>`:''}${isM?`<div class="mirnote"><span>عنصر مشترك؛ أصله تحت «${esc(home?chipLab(home):'')}». أي تعديل هنا ينعكس في كل مكان يظهر فيه.</span><button class="lk" data-go="${esc(n.id)}">الانتقال إلى الأصل</button><button class="lk" data-unmir="1">إزالته من هذا الهدف</button></div>`:''}${ui.tr?chNote:''}${fb?`<div class="fbox"><h3>يحتاج مراجعة</h3>${fb}</div>`:''}
${fields}${isM?'':`<h3>إضافة</h3><div class="bt">${addOpts(n).map(([k,l])=>`<button class="btn line sm" data-add="${k}">+ ${l}</button>`).join('')}</div>
<h3>تنظيم</h3><div class="bt">${isRoot?'':'<button class="btn line sm" data-mv="-1">نقل لأعلى</button><button class="btn line sm" data-mv="1">نقل لأسفل</button>'}${hasK?`<button class="btn line sm" data-sub="1">فتح كل ما تحته</button><button class="btn line sm" data-sub="0">طي كل ما تحته</button>${isRoot||ui.focus===n.id?'':'<button class="btn line sm" data-fo="1">عرض هذا الفرع فقط</button>'}`:''}${isRoot?'':'<button class="btn danger sm" data-del="1">حذف</button>'}</div>`}
${subCounts(n)?`<p class="sum">يضم: ${subCounts(n)}</p>`:''}`}

/* ---------- render ---------- */
function syncBars(){document.querySelectorAll('#views button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===ui.view));document.querySelectorAll('#filters .chip').forEach(b=>b.setAttribute('aria-pressed',!!ui.f[b.dataset.f]));
 stage.hidden=ui.view!=='map';$('#outline').hidden=ui.view!=='list';$('#changes').hidden=ui.view!=='changes';$('#trk').setAttribute('aria-pressed',ui.tr);stage.classList.toggle('dim',!!ui.dept);$('#outline').classList.toggle('dim',!!ui.dept);const ds=$('#dsel'),dh=`<option value="">كل الإدارات</option>${doc.depts.map(d=>`<option value="${esc(d)}"${d===ui.dept?' selected':''}>${esc(d)}</option>`).join('')}`;if(ds._h!==dh){ds.innerHTML=dh;ds._h=dh}ds.value=ui.dept||'';ds.classList.toggle('on',!!ui.dept);$('#dcnt').textContent=ui.dept?`${dSet.size} عنصراً`:'';$('#chn').textContent=dB.length||'';
 const fc=$('#fchip');if(ui.focus&&byId.get(ui.focus)){fc.hidden=false;fc.innerHTML=`<span>عرض فرع: ${esc(short(byId.get(ui.focus)))}</span><button id="fx">الخريطة كاملة</button>`}else{fc.hidden=true;fc.innerHTML=''}
 $('#undo').disabled=!U.length;$('#redo').disabled=!R.length;const fi=flagIds();$('#rvw').hidden=!fi.length;$('#rvn').textContent=fi.length||''}
function render(anchor){calcDept();syncBars();if(ui.view==='map')layoutMap(anchor);else if(ui.view==='list')renderOutline();else renderChanges();renderPanel()}
let mapT=0;const soon=()=>{clearTimeout(mapT);mapT=setTimeout(()=>{if(ui.view==='map')layoutMap(ui.sel);else if(ui.view==='list')renderOutline();else renderChanges();syncBars()},160)};

/* ---------- edits ---------- */
const U=[],R=[];
const snapS=()=>JSON.stringify({r:doc.root,b:doc.base,t:doc.baseAt||null,u:doc.baseBy||null,d:doc.depts,fl:doc.flags});
function loadS(x){const o=JSON.parse(x);doc.root=o.r;doc.base=o.b;doc.baseAt=o.t;doc.baseBy=o.u;if(o.d)doc.depts=o.d;doc.flags=o.fl||[]}
function hist(){U.push(snapS());if(U.length>100)U.shift();R.length=0}
function afterData(){index();if(ui.sel&&!byId.has(ui.sel))ui.sel=null;if(ui.focus&&!byId.has(ui.focus))ui.focus=null;changed();for(const e of els.values())e._h=null;render();renderPanel(true)}
function undo(){if(!U.length)return;R.push(snapS());loadS(U.pop());afterData();toast('تم التراجع')}
function redo(){if(!R.length)return;U.push(snapS());loadS(R.pop());afterData()}
function changed(){recompute();dirty=sig()!==savedSig;pendN=dirty?diff(APR(),doc.root).length:0;try{if(dirty)localStorage.setItem(DK,JSON.stringify({base:BASE,rev:baseRev,a:savedRootStr,root:doc.root,b:doc.base,t:doc.baseAt||null,u:doc.baseBy||null,d:doc.depts,fl:doc.flags}));else localStorage.removeItem(DK)}catch(e){}status();const c=$('#chn');if(c)c.textContent=dB.length||''}
const mkGrp=of=>({id:uid(),k:'grp',of,t:GN[of],c:[]});
function ensureGrp(n,of){n.c=n.c||[];let g=n.c.find(x=>x.k==='grp'&&x.of===of);if(!g){g=mkGrp(of);const order=n.k==='g'?['ks','is']:['kt','ko','it'];const before=n.c.findIndex(x=>x.k!=='grp'||order.indexOf(x.of)>order.indexOf(of));n.c.splice(before<0?n.c.length:before,0,g)}return g}
function add(n,kind){hist();let parent,at,node;const id=uid();
 if(LEAF.includes(kind)){if(LEAF.includes(n.k)){parent=byId.get(par.get(n.id));at=n._m?parent.c.length:parent.c.indexOf(n)+1}else{parent=n.k==='grp'?n:ensureGrp(n,kind);at=parent.c.length}node={id,k:kind,t:K[kind].l+(kind==='is'||kind==='it'?' جديدة':' جديد')}}
 else if(kind==='o'){const g=n.k==='g'?n:byId.get(pil.get(n.id));parent=g;at=n.k==='o'?g.c.indexOf(n)+1:g.c.length;const gi=doc.root.c.indexOf(g)+1,no=g.c.filter(x=>x.k==='o').length+1;node={id,k:'o',code:`O${gi}.${no}`,t:'هدف تكتيكي جديد',tag:'',c:['kt','ko','it'].map(mkGrp)}}
 else{parent=doc.root;at=n.k==='g'?parent.c.indexOf(n)+1:parent.c.length;node={id,k:'g',code:'G'+(parent.c.length+1),name:'ركيزة جديدة',w:0,t:'هدف استراتيجي جديد',c:[mkGrp('ks'),mkGrp('is')]}}
 parent.c=parent.c||[];parent.c.splice(at,0,node);index();anc(id).forEach(a=>ui.col.delete(a));const f=K[kind].f;if(f)ui.f[f]=true;
 ui.sel=id;changed();render(parent.id);renderPanel(true);reveal(id);
 if(ui.view==='map')setTimeout(()=>inlineEdit(id),reduce?0:280);else{const t=$('#f-t');t&&(t.focus(),t.select())}}
function del(id){const n=byId.get(id);if(!n||n.k==='root')return;if(n._m){unMirror(n);return}hist();const p=byId.get(par.get(id));p.c.splice(p.c.indexOf(n),1);ui.sel=p.id;afterData();toast(`حُذف «${short(n).slice(0,40)}»`,'تراجع',undo,6000)}
function move(id,dir){const n=byId.get(id),p=byId.get(par.get(id));if(!p||n._m)return;const i=p.c.indexOf(n),j=i+dir;if(j<0||j>=p.c.length)return;hist();[p.c[i],p.c[j]]=[p.c[j],p.c[i]];changed();render(id)}
function toggle(id){if(ui.col.has(id))ui.col.delete(id);else ui.col.add(id);render(id)}
function setSub(id,open){const w=n=>{if(n.c&&n.c.length)open?ui.col.delete(n.id):ui.col.add(n.id);(n.c||[]).forEach(w)};w(byId.get(id));render(id)}
function select(id,rv){if(ui.sel!==id)pick=null;ui.sel=id;if(id)anc(id).forEach(a=>ui.col.delete(a));render(id);if(id&&rv)reveal(id);if(id&&innerWidth<=760)panel.classList.add('open')}
function setFocus(id){ui.focus=id;if(id){ui.col.delete(id);anc(id).forEach(a=>ui.col.delete(a))}cur.clear();for(const e of els.values())e.remove();els.clear();render();fit(!reduce)}
function inlineEdit(id){const el=els.get(id),n=R0(byId.get(id));if(!el||!n)return;const tx=el.querySelector('.tx');if(!tx)return;
 el.classList.add('editing');tx.textContent=n.t;tx.setAttribute('contenteditable','plaintext-only');if(tx.contentEditable!=='plaintext-only')tx.setAttribute('contenteditable','true');tx.focus();getSelection().selectAllChildren(tx);
 let done=false;const fin2=ok=>{if(done)return;done=true;const v=tx.textContent.replace(/\s+/g,' ').trim();tx.removeAttribute('contenteditable');el.classList.remove('editing');el._h=null;if(ok&&v&&v!==n.t){hist();n.t=v;changed()}render(id);renderPanel(true)};
 tx.addEventListener('blur',()=>fin2(true),{once:true});tx.onkeydown=e=>{e.stopPropagation();if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();fin2(true)}else if(e.key==='Escape'){e.preventDefault();fin2(false)}}}

/* ---------- search ---------- */
let hits=[],hi=-1,qT=0;
function search(){const s=norm($('#q').value.trim());hits=[];hitSet=new Set();
 if(s.length>=2||/\d/.test(s)){const w=n=>{if(!shown(n))return;if(n!==doc.root&&norm([n.code,n.name,n.t,n.tag,n.n,dps(n).join(' '),n.val,n.bl].filter(Boolean).join(' ')).includes(s))hits.push(n.id);(n.c||[]).forEach(w)};w(doc.root);hits.forEach(id=>{hitSet.add(id);anc(id).forEach(a=>ui.col.delete(a))});
  if(ui.focus&&hits.some(id=>id!==ui.focus&&!anc(id).includes(ui.focus)))ui.focus=null}
 hi=hits.length?0:-1;for(const e of els.values())e._h=null;
 if(hi>=0){ui.sel=hits[0];render();if(ui.view==='map')focusOn(hits[0]);else reveal(hits[0])}else render();qcount()}
function qcount(){const q=$('#q').value.trim();$('#qc').textContent=!q?'':hits.length?`${hi+1} / ${hits.length}`:'لا نتائج'}
function step(d){if(!hits.length)return;hi=(hi+d+hits.length)%hits.length;select(hits[hi],1);qcount()}

/* ---------- save & export ---------- */
let art,dl;const cl=window.claude;
const artP=cl&&cl.use?cl.use('artifact').catch(()=>null):Promise.resolve(null);artP.then(a=>{art=a||null;status()});
const dlP=cl&&cl.use?cl.use('downloads').catch(()=>null):Promise.resolve(null);dlP.then(d=>{dl=d||null});
function status(){const st=$('#st'),b=$('#save');if(!st)return;b.textContent=pendN?`إرسال للاعتماد (${pendN})`:'إرسال للاعتماد';
 if(saving){st.textContent='جارٍ الإرسال…';st.className='st dirty';b.disabled=true;return}
 if(!API){b.disabled=true;b.title='لم يُفعَّل استقبال طلبات التعديل بعد';st.textContent=dirty?'تعديلات في هذا المتصفح فقط':'';st.className='st'+(dirty?' dirty':'');return}
 b.disabled=!dirty;b.title=dirty?'':'عدّل في الخريطة أولاً';st.textContent=dirty?(baseRev!==REV?'مسودة على نسخة أقدم':'تعديلات لم تُرسل'):'';st.className='st'+(dirty?' dirty':'')}
function buildDoc(){const data=JSON.stringify(doc).replace(/</g,'\\u003c'),E='</'+'script>';
 return '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n'+HEAD+'<style id="css">'+$('#css').textContent+'</style>\n</head>\n<body>\n<div id="app"></div>\n<script type="application/json" id="data">'+data+E+'\n<script id="js">'+$('#js').textContent+E+'\n</body>\n</html>\n'}
const sumLine=c=>`<b>${OPL[c.op]}</b> ${c.p?esc(c.p)+' › ':''}${esc(c.l)}${c.op==='edit'?` — ${esc(fLab(c.k,c.f))}: «${esc(c.a||'فارغ')}» ← «${esc(c.b||'فارغ')}»`:c.op==='move'?` — من «${esc(c.from)}» إلى «${esc(c.to)}»`:c.op==='del'&&c.cnt?` (ومعه ${c.cnt})`:''}`;
async function api(p,body){const ctl=new AbortController(),t=setTimeout(()=>ctl.abort(),25000);let r,j={};
 try{r=await fetch(API+p,{method:body?'POST':'GET',headers:body?{'Content-Type':'text/plain;charset=utf-8'}:{},body:body?JSON.stringify(body):undefined,signal:ctl.signal,cache:'no-store'});j=await r.json().catch(()=>({}))}catch(e){throw {msg:'تعذّر الاتصال بخادم الطلبات؛ تحقق من الإنترنت وحاول مرة أخرى'}}finally{clearTimeout(t)}
 if(!r.ok||j.ok===false)throw {msg:j.error||'تعذّر تنفيذ الطلب، حاول مرة أخرى'};return j}
let me=null;try{me=localStorage.getItem(UK)||null}catch(_){}
function meBtn(){const b=$('#meb');if(!b)return;b.textContent=me?me:'الدخول باسمك';b.title=me?'تغيير الاسم أو الخروج':'اكتب اسمك لترسل طلبات التعديل';myId=me}
function askName(){return new Promise(res=>{const g=$('#dlg');g.innerHTML=`<div class="dbox" role="dialog" aria-modal="true" aria-label="الدخول باسمك"><h2>${me?'اسمك في الطلبات':'الدخول باسمك'}</h2><p>اكتب اسمك كما تريده أن يظهر مع طلبات التعديل. إذا سبق لك التسجيل فاكتب الاسم نفسه.</p><input id="nm-in" maxlength="40" autocomplete="nickname" value="${esc(me||'')}" placeholder="مثال: محمد العتيبي" aria-label="الاسم"><p class="err" id="nm-err" hidden></p><div class="row"><button class="btn solid" id="dok" style="background:var(--navy);color:#fff">متابعة</button><button class="btn line" id="dcl">إلغاء</button>${me?'<button class="lk" id="nm-out">الخروج</button>':''}</div></div>`;g.hidden=false;
 const inp=$('#nm-in'),er=$('#nm-err');inp.focus();inp.select();
 const done=v=>{g.hidden=true;res(v)};
 $('#dcl').onclick=()=>done(null);if($('#nm-out'))$('#nm-out').onclick=()=>{me=null;try{localStorage.removeItem(UK)}catch(_){}meBtn();done(null);toast('خرجت من حسابك')};
 const go=async()=>{const v=inp.value.replace(/\s+/g,' ').trim();if(v.length<2){er.textContent='اكتب اسماً من حرفين على الأقل';er.hidden=false;return}
  if(!API){er.textContent='لم يُفعَّل التسجيل بعد';er.hidden=false;return}
  $('#dok').disabled=true;er.hidden=true;try{const r=await api('/register',{name:v});me=r.name||v;try{localStorage.setItem(UK,me)}catch(_){}meBtn();done(me);toast(r.existing?`مرحباً بعودتك، ${me}`:`سُجّلت باسم ${me}`)}catch(e){$('#dok').disabled=false;er.textContent=e.msg;er.hidden=false}};
 $('#dok').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go()}if(e.key==='Escape')done(null)}})}
function resetToApproved(){const A=JSON.parse(RAW);['root','base','depts','flags','log','baseAt','baseBy'].forEach(k=>{doc[k]=A[k]});if(!Array.isArray(doc.flags))doc.flags=[];if(!Array.isArray(doc.log))doc.log=[];if(!doc.base)doc.base=JSON.parse(JSON.stringify(doc.root));baseRev=REV;savedRootStr=JSON.stringify(doc.root);savedBaseStr=JSON.stringify(doc.base);savedSig=sig();try{localStorage.removeItem(DK)}catch(_){}afterData()}
async function save(){const ae=document.activeElement;if(ae&&panel.contains(ae)&&ae.blur)ae.blur();if(!API||!dirty||saving)return;
 if(!me){await askName();if(!me)return}
 const A=APR(),ch=diff(A,doc.root),sum=ch.map(e=>snapE(e,A,doc.root)),g=$('#dlg');
 g.innerHTML=`<div class="dbox wide" role="dialog" aria-modal="true" aria-label="إرسال طلب تعديل"><h2>إرسال طلب تعديل</h2><p>باسم <b>${esc(me)}</b> · ${sum.length?`${sum.length} ${sum.length===1?'تعديل':sum.length<=10?'تعديلات':'تعديلاً'}`:'تحديث التنبيهات والإدارات'}. لا يظهر شيء في الخريطة العامة قبل الاعتماد.</p>${sum.length?`<ul class="suml">${sum.slice(0,80).map(c=>`<li>${sumLine(c)}</li>`).join('')}${sum.length>80?`<li>و${sum.length-80} تعديلاً آخر</li>`:''}</ul>`:''}${baseRev!==REV?'<p class="err">بدأت هذه التعديلات على نسخة أقدم من الخريطة؛ ستُدمج مع ما اعتُمد بعدها عند الاعتماد.</p>':''}<label class="dl2" for="rq-note">ملاحظة للمعتمد (اختياري)</label><textarea id="rq-note" rows="3" maxlength="2000" placeholder="سبب التعديل أو مصدر الأرقام"></textarea><div class="row"><button class="btn solid" id="dok" style="background:var(--navy);color:#fff">إرسال الطلب</button><button class="btn line" id="dcl">إلغاء</button></div></div>`;g.hidden=false;
 $('#dcl').onclick=()=>{g.hidden=true};$('#rq-note').focus();
 $('#dok').onclick=async()=>{const note=$('#rq-note').value.trim();g.hidden=true;saving=true;status();
  try{const r=await api('/request',{name:me,note,baseRev,summary:sum,proposal:{root:doc.root,depts:doc.depts,flags:doc.flags}});saving=false;resetToApproved();refreshReqs(true);toast(`أُرسل الطلب ${r.id}، ويظهر في الخريطة بعد اعتماده`,'عرض الطلبات',openReqs,10000)}
  catch(e){saving=false;status();toast(e.msg||'تعذّر الإرسال، حاول مرة أخرى')}}}
async function freshen(){const t='?t='+Date.now();
 try{const c=await (await fetch('site.config.json'+t,{cache:'no-store'})).json(),a=String(c.api||'').replace(/\/+$/,'');if(a!==API){API=a;meBtn();status();renderPanel(true);if(API&&me)refreshReqs(true)}}catch(_){}
 try{const v=await (await fetch('data/version.json'+t,{cache:'no-store'})).json();if((+v.rev||0)>REV)toast('توجد نسخة معتمدة أحدث من الخريطة','تحديث الصفحة',()=>{location.replace(location.pathname+'?v='+(+v.rev||0))},0)}catch(_){}}
let REQS=null,reqF='mine';
async function refreshReqs(quiet){if(!API)return null;try{const r=await api('/requests');REQS=Array.isArray(r.requests)?r.requests:[];const n=REQS.filter(x=>x.status==='pending'&&x.name===me).length,b=$('#rqb');if(b)b.innerHTML=`الطلبات${n?` <b class="nb">${n}</b>`:''}`;return REQS}catch(e){if(!quiet)toast(e.msg);return null}}
const RQS={pending:['بانتظار الاعتماد','wa'],approved:['معتمد','ok'],partial:['معتمد جزئياً','ok'],rejected:['مرفوض','bd']};
function reqsHTML(){if(!API)return '<p class="lead">لم يُفعَّل استقبال طلبات التعديل بعد.</p>';if(!REQS)return '<p class="lead">جارٍ التحميل…</p>';
 const L=REQS.filter(x=>reqF==='all'||x.name===me);
 return `<div class="seg rqf"><button data-rf="mine" class="${reqF==='mine'?'on':''}">طلباتي</button><button data-rf="all" class="${reqF==='all'?'on':''}">كل الطلبات</button></div>${L.length?`<ol class="rql">${L.map(x=>{const s=RQS[x.status]||[x.status,'na'];return `<li><div class="rqh"><b>الطلب ${esc(x.id)}</b><span class="sc s-${s[1]}">${esc(s[0])}</span></div><div class="rqm">${esc(x.name)} · ${esc(fmtD(x.at))} · ${x.count||0} ${(x.count||0)===1?'تعديل':'تعديلات'}</div>${x.note?`<div class="rqn">${esc(x.note)}</div>`:''}${x.decision&&x.decision.note?`<div class="rqd">${x.status==='rejected'?'سبب الرفض':'ملاحظة المعتمد'}: ${esc(x.decision.note)}</div>`:''}${x.decision&&x.decision.at?`<div class="rqm">${x.status==='rejected'?'رُفض':'اعتُمد'} في ${esc(fmtD(x.decision.at))}</div>`:''}</li>`}).join('')}</ol>`:`<p class="lead">${reqF==='mine'?(me?'لم ترسل أي طلب بعد.':'ادخل باسمك لترى طلباتك.'):'لا توجد طلبات بعد.'}</p>`}`}
async function openReqs(){const g=$('#dlg');const draw=()=>{g.innerHTML=`<div class="dbox wide" role="dialog" aria-modal="true" aria-label="طلبات التعديل"><h2>طلبات التعديل</h2><p>كل تعديل يُرسل يبقى هنا بحالته حتى يُعتمد أو يُرفض. التعديلات المعتمدة تظهر في الخريطة وفي «سجل التعديلات المعتمدة».</p>${reqsHTML()}<div class="row"><button class="btn line" id="dcl">إغلاق</button></div></div>`;g.hidden=false;$('#dcl').onclick=()=>{g.hidden=true};$('#dcl').focus();g.querySelectorAll('[data-rf]').forEach(b=>b.onclick=()=>{reqF=b.dataset.rf;draw()})};
 if(!me)reqF='all';draw();await refreshReqs(false);if(!g.hidden)draw()}
const line=s=>String(s??'').replace(/\s*\n+\s*/g,' · ');
function toCSV(){const rows=[['الركيزة','الوزن %','رمز الهدف الاستراتيجي','الهدف الاستراتيجي','رمز الهدف التكتيكي','الهدف التكتيكي','النوع','النص','الإدارة المسؤولة','الإدارات المشاركة','القيمة الحالية','خط الأساس','المستهدف','الفرق عن خط الأساس','الإنجاز %','الوزن في الحساب','يقود إلى','طريقة احتساب القيمة','يظهر أيضاً تحت','ملاحظة / ارتباط']];
 const P=n=>{const a=perfOf(n);return a==null?'':Math.round(a*100)};
 const vv=c=>{if(IND.includes(c.k)){const r=vals(c),u=c.cm?unitTxt(c):'';return [c.cm?(r.v==null?'':fmtN(r.v)+u):c.val??'',c.cm&&c.ct?(r.b==null?'':fmtN(r.b)+u):c.bl??'',c.cm&&c.ct?(r.t==null?'':fmtN(r.t)+u):c.tg??'',c.cm?'':deltaTxt(c),P(c),c.wt??'',fmtF('lk',c.lk),c.cm?fmtF('cm',c.cm)+': '+fmtF('cs',c.cs):'',fmtF('also',c.also)]}
  if(INI.includes(c.k))return [c.pr!=null&&c.pr!==''?c.pr+'%':'','','','',P(c),'','','',''];return ['','','','',P(c),c.wt??'','','','']};
 doc.root.c.forEach(g=>{const b=[g.name,g.w,g.code,g.t];rows.push([...b,'','','هدف استراتيجي',g.t,g.tag||'',dps(g).join('، '),...vv(g),'']);
  const w=(n,o)=>(n.c||[]).forEach(c=>{if(c.k==='o'){rows.push([...b,c.code,c.t,'هدف تكتيكي',c.t,c.tag||'',dps(c).join('، '),...vv(c),c.n]);w(c,c)}else if(c.k==='grp')w(c,o);else{rows.push([...b,o?o.code:'',o?o.t:'',K[c.k].l,c.t,respOf(c),dps(c).join('، '),...vv(c),c.n]);w(c,o)}});w(g,null)});
 return '\uFEFF'+rows.map(r=>r.map(v=>{v=line(v);return /[",;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n')}
function toMD(){const lab=n=>n.k==='g'?`${n.code} ${n.name?'('+n.name+(n.w!==''&&n.w!=null?' · '+n.w+'%':'')+') ':''}${n.t}`:n.k==='o'?`${n.code} ${n.t}${n.tag?' — '+n.tag:''}${dps(n).length?' (مشاركة: '+dps(n).join('، ')+')':''}`:LEAF.includes(n.k)?`${K[n.k].gl} ${n.t}${IND.includes(n.k)&&(n.val||n.bl||n.tg||n.cm)?` [${[n.cm?'القيمة: '+fmtN(vals(n).v)+unitTxt(n):n.val?'القيمة: '+n.val:'',n.bl?'خط الأساس: '+n.bl:'',n.tg?'المستهدف: '+n.tg:'',perfOf(n)!=null?'الإنجاز: '+pct(perfOf(n)):''].filter(Boolean).join(' · ')}]`:''}${n.tag?' — '+n.tag:''}${dps(n).length?' (مشاركة: '+dps(n).join('، ')+')':''}`:n.t;
 const out=['# '+line(doc.root.t),''];const w=(n,d)=>(n.c||[]).forEach(c=>{out.push('  '.repeat(d)+'- '+line(lab(c)));w(c,d+1)});w(doc.root,0);return out.join('\n')+'\n'}
async function offer(name,text){try{const t=/\.json$/.test(name)?'application/json':/\.csv$/.test(name)?'text/csv':'text/plain';const u=URL.createObjectURL(new Blob([text],{type:t+';charset=utf-8'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);toast('تم تجهيز الملف')}catch(e){toast('تعذّر تنزيل الملف')}}
let tt;function toast(m,al,fn,ms=3500){const t=$('#toast');t.innerHTML=`<span>${esc(m)}</span>${al?`<button>${esc(al)}</button>`:''}${ms===0?'<button class="x" aria-label="إغلاق">✕</button>':''}`;t.classList.add('on');const b=t.querySelector('button:not(.x)');if(b)b.onclick=()=>{t.classList.remove('on');fn()};const x=t.querySelector('.x');if(x)x.onclick=()=>t.classList.remove('on');clearTimeout(tt);if(ms)tt=setTimeout(()=>t.classList.remove('on'),ms)}



/* ---------- departments & values ---------- */
let newDeptFor=null,renaming=null,dSet=new Set();
function objOf(id){let p=par.get(id);while(p){const x=byId.get(p);if(x.k==='o')return x;p=par.get(p)}return null}
function respOf(n){if(n._m)return respOf(byId.get(n._m));if(n.k==='grp'||n.k==='root')return '';if(n.tag)return n.tag;if(LEAF.includes(n.k)){const o=objOf(n.id);return o&&o.tag||''}return ''}
const inhOf=n=>LEAF.includes(n.k)&&!n.tag?((objOf(n.id)||{}).tag||''):'';
function calcDept(){dSet=new Set();if(!ui.dept)return;byId.forEach(n=>{if(n.k==='root'||n.k==='grp')return;if(respOf(n)===ui.dept||dps(n).includes(ui.dept))dSet.add(n.id)})}
function setDept(d){ui.dept=d||'';calcDept();if(ui.dept)dSet.forEach(id=>{if(!anc(id).some(a=>dSet.has(a)))anc(id).forEach(a=>ui.col.delete(a))});for(const el of els.values())el._h=null;if(ui.view==='changes')ui.view='map';render();fit(!reduce);panel.classList.remove('open')}
function deptSel(n,id){const inh=inhOf(n),cur=n.tag||'',list=[...doc.depts];if(cur&&!list.includes(cur))list.push(cur);
 return `<select id="${id}" data-f="tag"><option value="">${inh?'موروثة من الهدف: '+esc(inh):'غير محددة'}</option>${list.map(d=>`<option value="${esc(d)}"${d===cur?' selected':''}>${esc(d)}</option>`).join('')}<option value="__new">+ إدارة جديدة…</option></select>`}
function deptChips(n,id,l){const r=respOf(n),sel=dps(n),list=[...new Set([...doc.depts,...sel])].filter(d=>d!==r);
 return `<div class="dchips" id="${id}" role="group" aria-label="${esc(l)}">${list.map(d=>`<button type="button" class="dchip" data-dp="${esc(d)}" aria-pressed="${sel.includes(d)}">${esc(d)}</button>`).join('')}<button type="button" class="dchip add" data-ndp="1">+ إدارة جديدة</button></div>`}
function refresh(n){const el=els.get(n.id);if(el)el._h=null;changed();renderPanel(true);soon()}
function addDept(){const i=$('#nd-in'),v=(i&&i.value||'').replace(/\s+/g,' ').trim(),n=byId.get(ui.sel);if(!v||!n){i&&i.focus();return}hist();if(!doc.depts.includes(v))doc.depts.push(v);
 if(newDeptFor==='tag'){n.tag=v;if(dps(n).includes(v)){n.dp=dps(n).filter(x=>x!==v);if(!n.dp.length)delete n.dp}}else if(v!==respOf(n))n.dp=[...dps(n).filter(x=>x!==v),v];newDeptFor=null;refresh(n)}
function addDeptO(){const i=$('#nd-o'),v=(i&&i.value||'').replace(/\s+/g,' ').trim();if(!v){i&&i.focus();return}if(doc.depts.includes(v)){toast('هذه الإدارة موجودة');return}hist();doc.depts.push(v);changed();render();renderPanel(true);toast(`أُضيفت «${v}»`)}
function renameDept(old,nw){nw=String(nw||'').replace(/\s+/g,' ').trim();if(!old||!nw||nw===old){renaming=null;renderPanel(true);return}hist();
 doc.depts=[...new Set(doc.depts.map(x=>x===old?nw:x))];byId.forEach(n=>{if(n._m||n.k==='grp'||n.k==='root')return;if(n.tag===old)n.tag=nw;if(Array.isArray(n.dp))n.dp=[...new Set(n.dp.map(x=>x===old?nw:x))]});if(ui.dept===old)ui.dept=nw;renaming=null;for(const el of els.values())el._h=null;changed();render();renderPanel(true);toast(`غُيّر الاسم إلى «${nw}» في كل العناصر`)}
function deptStats(){const z=()=>({r:0,p:0,sa:0,na:0}),m=new Map(doc.depts.map(d=>[d,z()]));byId.forEach(n=>{if(n._m||n.k==='root'||n.k==='grp')return;const r=respOf(n);if(r){if(!m.has(r))m.set(r,z());const s=m.get(r);s.r++;if(IND.includes(n.k)){const a=ach(n);if(a!=null){s.sa+=cl01(a);s.na++}}}dps(n).forEach(d=>{if(!m.has(d))m.set(d,z());m.get(d).p++})});return m}
function deptOverview(){const m=deptStats();
 return `<h3>الإدارات · انقر على إدارة لعرض ما يخصها</h3><div class="dlist">${[...m].map(([d,s])=>renaming===d?`<div class="drow"><input id="rn-in" value="${esc(d)}" aria-label="الاسم الجديد"><button class="btn line sm" data-rnok="1">حفظ</button><button class="lk" data-rnx="1">إلغاء</button></div>`:`<div class="drow"><button class="dname${ui.dept===d?' on':''}" data-dsel="${esc(d)}">${esc(d)}</button><span class="dst">${s.r} مسؤولة · ${s.p} مشاركة${s.na?` · <b class="s-${ST(s.sa/s.na)}">إنجاز مؤشراتها ${pct(s.sa/s.na)}</b>`:''}</span><button class="lk" data-rn="${esc(d)}">تعديل الاسم</button>${!s.r&&!s.p?`<button class="lk" data-ddel="${esc(d)}">حذف</button>`:''}</div>`).join('')}</div>
<div class="ndrow"><input id="nd-o" placeholder="اسم إدارة جديدة" aria-label="اسم إدارة جديدة"><button class="btn line sm" data-ndo="1">إضافة</button></div>${ui.dept?`<button class="btn line sm" data-dsel="" style="margin-top:8px">إلغاء عرض الإدارة</button>`:''}`}
function valStats(){let t=0,v=0,b=0,g=0,l=0;byId.forEach(n=>{if(n._m||!IND.includes(n.k))return;t++;if(String(n.val??'').trim()||n.cm)v++;if(String(n.bl??'').trim())b++;if(String(n.tg??'').trim())g++;if(ids(n.lk).length)l++});return `<p class="wsum">قيم لـ ${v} من ${t} مؤشراً · مستهدف لـ ${g} · خط أساس لـ ${b} · ${l} مؤشراً مربوطاً بمستوى أعلى</p>`}
$('#dsel').onchange=e=>setDept(e.target.value);

/* ---------- change tracking ---------- */
const FL=['code','name','w','t','tag','dp','val','bl','tg','wt','pr','lk','cm','cs','ct','also','n'],OPL={add:'إضافة',edit:'تعديل',del:'حذف',move:'نقل',order:'ترتيب'};
let dB=[],chMap=new Map(),delUnder=new Map(),inside=new Set(),bfC=null,bfS='';
let usr=null,myId=me,canEd=null;const names=new Map();
function flat(root){const m=new Map();const w=(n,p,i)=>{m.set(n.id,{n,p:p?p.id:null,i});(n.c||[]).forEach((c,j)=>w(c,n,j))};w(root,null,0);return m}
function bflat(){const s=doc.base;if(bfC&&bfS===s)return bfC;bfS=s;bfC=flat(s);return bfC}
function diff(A,B){const a=flat(A),b=flat(B),out=[];
 for(const [id,x] of b){const n=x.n,o=a.get(id);if(!o){if(n.k!=='grp')out.push({op:'add',id});continue}
  for(const f of FL){const va=o.n[f]??'',vb=n[f]??'';if(String(va)!==String(vb))out.push({op:'edit',id,f,a:va,b:vb})}
  if(x.p&&o.p!==x.p)out.push({op:'move',id,from:o.p,to:x.p})}
 for(const [id,o] of a)if(!b.has(id)&&o.p&&b.has(o.p))out.push({op:'del',id,p:o.p});
 for(const [id,x] of b){const o=a.get(id);if(!o)continue;const ca=(o.n.c||[]).map(c=>c.id).filter(i=>b.has(i)&&b.get(i).p===id),cb=(x.n.c||[]).map(c=>c.id).filter(i=>a.has(i)&&a.get(i).p===id);if(ca.join()!==cb.join())out.push({op:'order',id})}
 return out}
function recompute(){VC=new Map();SC=new Map();dB=diff(doc.base,doc.root);chMap=new Map();delUnder=new Map();inside=new Set();const bm=bflat();
 dB.forEach(e=>{if(e.op==='del'){const p=bm.get(e.id).p;delUnder.set(p,(delUnder.get(p)||0)+1);anc(p).forEach(a=>inside.add(a));return}
  const s=chMap.get(e.id)||{};if(e.op==='edit')(s.ed=s.ed||[]).push(e.f);else s[e.op]=1;chMap.set(e.id,s);anc(e.id).forEach(a=>inside.add(a))})}
function marks(n){const m=[];if(n._m)m.push('<span class="mk mr">مشترك</span>');if(flagsOf(R0(n).id).length)m.push('<span class="mk rv">يحتاج مراجعة</span>');if(ui.dept&&dSet.has(n.id)&&respOf(n)!==ui.dept)m.push('<span class="mk dp">مشاركة</span>');if(!ui.tr)return m.length?`<span class="mks">${m.join('')}</span>`:'';const s=chMap.get(n.id),d=delUnder.get(n.id);
 if(s){if(s.add)m.push('<span class="mk add">جديد</span>');if(s.ed)m.push('<span class="mk ed">معدّل</span>');if(s.move)m.push('<span class="mk mv">منقول</span>');if(s.order)m.push('<span class="mk mv">ترتيب جديد</span>')}
 if(d)m.push(`<span class="mk del">حُذف ${d}</span>`);return m.length?`<span class="mks">${m.join('')}</span>`:''}
const chCls=n=>{if(!ui.tr)return '';const s=chMap.get(n.id);return s?(s.add?' ch-add':s.ed?' ch-ed':s.move?' ch-mv':''):''};
const cut=v=>{v=String(v??'');return v.length>400?v.slice(0,400)+'…':v};
const lab=n=>n.k==='g'?`${n.code||''} ${n.name||''}`.trim():n.k==='o'?`${n.code||''} ${n.t}`.trim():n.k==='root'?'الاستراتيجية':n.t;
function pathOf(id,m){const a=[];let p=m.get(id)&&m.get(id).p;while(p){const x=m.get(p);if(x.n.k!=='root')a.unshift(short(x.n));p=x.p}return a}
const fLab=(k,f)=>{const x=(FIELDS[k]||[]).find(y=>y[0]===f);return x?x[1]:f};
const descN=n=>(n.c||[]).reduce((a,c)=>a+(c.k==='grp'?0:1)+descN(c),0);
function snapE(e,A,B){const am=flat(A),bm=flat(B),src=e.op==='del'?am:bm,x=src.get(e.id),n=x.n,r={op:e.op,id:e.id,k:n.k,l:cut(lab(n)),p:pathOf(e.id,src).join(' › ')};
 if(e.op==='edit'){r.f=e.f;r.a=cut(fmtF(e.f,e.a));r.b=cut(fmtF(e.f,e.b))}if(e.op==='move'){const f=am.get(e.from),t=bm.get(e.to);r.from=f?short(f.n):'';r.to=t?short(t.n):''}if(e.op==='del')r.cnt=descN(n);return r}
const ekey=e=>e.op==='edit'?`edit|${e.id}|${e.f}`:`${e.op}|${e.id}`;
function logIdx(){const m=new Map();(doc.log||[]).forEach(L=>(L.ch||[]).forEach(c=>m.set(ekey(c),{at:L.at,by:L.by})));return m}
const fmtD=iso=>{try{return new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso))}catch(_){return iso.slice(0,16).replace('T',' ')}};
const who=id=>id?(names.get(id)||id):'غير معروف';
function lastSave(id){const m=logIdx();let best=null;for(const [k,v] of m)if(k.split('|')[1]===id&&(!best||v.at>best.at))best=v;return best?`${who(best.by)} · ${fmtD(best.at)}`:''}
const baseName=()=>doc.baseAt?`النسخة المعتمدة في ${fmtD(doc.baseAt)}`:'نص الوثيقة الأصلي';
async function resolveNames(){if(!usr)return false;const ids=[...new Set([...(doc.log||[]).map(e=>e.by),doc.baseBy].filter(Boolean))];if(!ids.length)return false;const ps=await usr.profiles(ids);let ch=false;ids.forEach(i=>{const v=(ps[i]&&ps[i].name)||'';if(names.get(i)!==v){names.set(i,v);ch=true}});return ch}
const usrP=cl&&cl.use?cl.use('user').catch(()=>null):Promise.resolve(null);
usrP.then(async u=>{usr=u||null;if(!usr)return;try{const me=await usr.me();myId=me.id;canEd=me.canEdit}catch(_){}status();if(await resolveNames())render()});
function grpKey(e){const bm=bflat();let id=e.op==='del'?bm.get(e.id).p:e.id;if(e.op==='del'){let x=bm.get(e.id);while(x&&x.n.k!=='g'&&x.p)x=bm.get(x.p);return x&&x.n.k==='g'?x.n.id:'_'}return pil.get(id)||'_'}
function entryHTML(e,i,li,pend){const bm=bflat(),x=e.op==='del'?bm.get(e.id):{n:byId.get(e.id)},n=x.n,path=e.op==='del'?pathOf(e.id,bm):anc(e.id).filter(a=>a!=='root').map(a=>short(byId.get(a)));
 const kd=n.k==='grp'?'مجموعة':K[n.k].l,ls=li.get(ekey(e));let body='';
 if(e.op==='edit')body=`<div class="cd"><span class="fl">${esc(fLab(n.k,e.f))}</span><del>${esc(fmtF(e.f,e.a)||'(فارغ)')}</del><ins>${esc(fmtF(e.f,e.b)||'(فارغ)')}</ins></div>`;
 else if(e.op==='move'){const f=bm.get(e.from),t=byId.get(e.to);body=`<div class="cd">من «${esc(f?short(f.n):'')}» إلى «${esc(t?short(t):'')}»</div>`}
 else if(e.op==='del'){const c=descN(n);body=c?`<div class="cd">ومعه ${c} ${c===1?'عنصر':'عناصر'} تحته</div>`:''}
 else if(e.op==='order')body='<div class="cd">تغيّر ترتيب العناصر تحته</div>';
 const when=pend.has(ekey(e))?'<span class="pend">لم يُرسل بعد</span>':ls?`<span>${esc(who(ls.by))} · ${esc(fmtD(ls.at))}</span>`:'<span></span>';
 return `<li class="ce op-${e.op}"><div class="ch1"><span class="op">${OPL[e.op]}</span><span>${esc(kd)}</span>${path.length?`<span class="pth">${esc(path.join(' › '))}</span>`:''}</div><div class="ct">${e.op==='del'?`<del>${esc(lab(n))}</del>`:esc(lab(n))}</div>${body}<div class="cf">${when}<span class="bt0">${e.op!=='del'?`<button class="btn line sm" data-show="${esc(e.id)}">عرضه في الخريطة</button>`:''}<button class="btn line sm" data-rv="${i}">إرجاع للأصل</button></span></div></li>`}
function renderChanges(){const box=$('#changes'),li=logIdx(),pend=new Set(diff(JSON.parse(savedRootStr),doc.root).map(ekey)),cnt={add:0,edit:0,del:0,move:0,order:0};dB.forEach(e=>cnt[e.op]++);
 const groups=new Map();dB.forEach((e,i)=>{const k=grpKey(e);if(!groups.has(k))groups.set(k,[]);groups.get(k).push([e,i])});
 const order=[...doc.root.c.map(g=>g.id),...[...groups.keys()].filter(k=>!doc.root.c.some(g=>g.id===k))];
 const secs=order.filter(k=>groups.has(k)).map(k=>{const g=byId.get(k)||(bflat().get(k)||{}).n;const t=g&&g.k==='g'?`${g.code||''} ${g.name||''} · ${g.t}`:'عام';return `<section style="--c:${byId.has(k)?col(k):'var(--navy)'}"><h3>${esc(t)}</h3><ol class="cl">${groups.get(k).map(([e,i])=>entryHTML(e,i,li,pend)).join('')}</ol></section>`}).join('');
 const hist2=(doc.log||[]).slice().reverse().map(L=>`<li><details><summary><b>${esc(fmtD(L.at))}</b> · ${esc(who(L.by))}${L.ap?` · اعتمده ${esc(L.ap)}`:''}${L.rq?` · الطلب ${esc(L.rq)}`:''} · ${L.acc?'اعتمد التعديلات كنسخة أساس':`${L.ch.length} ${L.ch.length===1?'تعديل':'تعديلات'}`}</summary>${L.ch?`<ul>${L.ch.map(c=>`<li><b>${OPL[c.op]}</b> ${c.p?esc(c.p)+' › ':''}${esc(c.l)}${c.op==='edit'?` — ${esc(fLab(c.k,c.f))}: «${esc(c.a)}» ← «${esc(c.b)}»`:c.op==='move'?` — من «${esc(c.from)}» إلى «${esc(c.to)}»`:c.op==='del'&&c.cnt?` (ومعه ${c.cnt})`:''}</li>`).join('')}</ul>`:''}</details></li>`).join('');
 box.innerHTML=`<div class="cw"><h2>التعديلات على الاستراتيجية</h2><p class="lead">كل ما يختلف الآن عن ${esc(baseName())}${doc.baseAt&&doc.baseBy?` (${esc(who(doc.baseBy))})`:''}، مع قيمته الأصلية واسم من طلبه. تعديلاتك أنت تظهر بعلامة «لم يُرسل بعد» حتى ترسلها للاعتماد.</p>
<div class="chs"><span class="op-add">${cnt.add} إضافة</span><span class="op-edit">${cnt.edit} تعديل</span><span class="op-del">${cnt.del} حذف</span><span class="op-move">${cnt.move+cnt.order} نقل وترتيب</span></div>
<div class="bt"><button class="btn line sm" data-xr="1">تصدير تقرير التعديلات</button>${dB.length?'<button class="btn line sm" data-open="1">إظهارها في الخريطة</button>':''}</div>
${dB.length?secs:`<div class="empty"><b>لا توجد تعديلات بعد على ${esc(baseName())}.</b><br>أي إضافة أو تعديل أو حذف تجريه في الخريطة أو القائمة سيظهر هنا مع قيمته الأصلية، ويُسجَّل اسم من طلبه ووقت اعتماده.</div>`}
<h3 class="hh">سجل التعديلات المعتمدة</h3>${hist2?`<ol class="hl">${hist2}</ol>`:'<p class="lead">لم يُعتمد أي طلب بعد. يُضاف هنا سطر عند اعتماد كل طلب.</p>'}</div>`;
 if(usr)resolveNames().then(c=>{if(c&&ui.view==='changes')renderChanges()})}
function revert(e){hist();const bm=bflat();
 if(e.op==='edit'){const n=byId.get(e.id),o=bm.get(e.id).n;if(o[e.f]===undefined)delete n[e.f];else n[e.f]=JSON.parse(JSON.stringify(o[e.f]))}
 else if(e.op==='add'){const p=byId.get(par.get(e.id));if(p)p.c.splice(p.c.findIndex(x=>x.id===e.id),1)}
 else if(e.op==='del'){const o=bm.get(e.id),p=byId.get(o.p);if(p){const cp=JSON.parse(JSON.stringify(o.n)),pr=x=>{if(x.c)x.c=x.c.filter(c=>!byId.has(c.id)).map(c=>(pr(c),c))};pr(cp);p.c=p.c||[];p.c.splice(Math.min(o.i,p.c.length),0,cp)}}
 else if(e.op==='move'){const o=bm.get(e.id),np=byId.get(o.p),n=byId.get(e.id),cp=byId.get(par.get(e.id));if(np&&cp){cp.c.splice(cp.c.indexOf(n),1);np.c=np.c||[];np.c.splice(Math.min(o.i,np.c.length),0,n)}}
 else if(e.op==='order'){const p=byId.get(e.id),pos=new Map((bm.get(e.id).n.c||[]).map((c,i)=>[c.id,i]));p.c.sort((x,y)=>(pos.has(x.id)?pos.get(x.id):1e9)-(pos.has(y.id)?pos.get(y.id):1e9))}
 afterData();toast('أُرجع إلى الأصل','تراجع',undo,6000)}
function ask(title,msg,okL,fn){const g=$('#dlg');g.innerHTML=`<div class="dbox" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><p>${esc(msg)}</p><div class="row"><button class="btn solid" id="dok" style="background:var(--navy);color:#fff">${esc(okL)}</button><button class="btn line" id="dcl">إلغاء</button></div></div>`;g.hidden=false;$('#dok').onclick=()=>{g.hidden=true;fn()};$('#dcl').onclick=()=>{g.hidden=true};$('#dok').focus()}
function acceptAll(){ask('اعتماد كل التعديلات',`ستصبح النسخة الحالية (${dB.length} ${dB.length===1?'تعديل':'تعديلات'}) هي الأساس الذي تُقارن به التعديلات القادمة، وتختفي علامات التعديل الحالية. يبقى سجل الحفظ كما هو. اضغط «حفظ» بعدها لتثبيت الاعتماد.`,'اعتماد',()=>{hist();doc.base=JSON.parse(JSON.stringify(doc.root));doc.baseAt=new Date().toISOString();doc.baseBy=myId||null;afterData();toast('اعتُمدت التعديلات؛ اضغط «حفظ» لتثبيتها')})}
async function exportChanges(){if(usr)await resolveNames();const li=logIdx(),pend=new Set(diff(JSON.parse(savedRootStr),doc.root).map(ekey)),bm=bflat();
 const rows=[['نوع التعديل','الركيزة','المسار','نوع العنصر','العنصر','الحقل','القيمة الأصلية','القيمة الحالية','آخر حفظ بواسطة','تاريخ آخر حفظ']];
 dB.forEach(e=>{const n=e.op==='del'?bm.get(e.id).n:byId.get(e.id),gk=grpKey(e),g=byId.get(gk)||(bm.get(gk)||{}).n,path=e.op==='del'?pathOf(e.id,bm):anc(e.id).filter(a=>a!=='root').map(a=>short(byId.get(a))),ls=li.get(ekey(e)),p=pend.has(ekey(e));
  rows.push([OPL[e.op],g&&g.k==='g'?`${g.code} ${g.name||''}`:'',path.join(' › '),n.k==='grp'?'مجموعة':K[n.k].l,lab(n),e.op==='edit'?fLab(n.k,e.f):'',e.op==='edit'?fmtF(e.f,e.a):e.op==='del'?lab(n):e.op==='move'?short(bm.get(e.from).n):'',e.op==='edit'?fmtF(e.f,e.b):e.op==='add'?lab(n):e.op==='move'?short(byId.get(e.to)):'',p?'لم يُرسل بعد':ls?who(ls.by):'',p||!ls?'':fmtD(ls.at)])});
 const csv='﻿'+rows.map(r=>r.map(v=>{v=line(v);return /[",;]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(',')).join('\r\n');
 offer(`تعديلات-استراتيجية-سقاية-${new Date().toISOString().slice(0,10)}.csv`,csv)}
$('#changes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.show){ui.view='map';ui.tr=true;select(b.dataset.show,1);return}
 if(b.dataset.rv){const x=dB[+b.dataset.rv];if(x)revert(x);return}
 if(b.dataset.acc){acceptAll();return}if(b.dataset.xr){exportChanges();return}
 if(b.dataset.open){ui.tr=true;inside.forEach(a=>ui.col.delete(a));dB.forEach(x=>{if(x.op!=='del')anc(x.id).forEach(a=>ui.col.delete(a))});ui.view='map';for(const el of els.values())el._h=null;render();fit(!reduce)}});
$('#trk').onclick=()=>{ui.tr=!ui.tr;for(const el of els.values())el._h=null;render()};
$('#rvw').onclick=()=>{const L=flagIds();if(!L.length)return;rvI=(rvI+1)%L.length;const id=L[rvI];if(ui.view==='changes')ui.view='map';if(ui.focus&&id!==ui.focus&&!anc(id).includes(ui.focus))ui.focus=null;select(id,1);if(ui.view==='map')focusOn(id);panel.classList.add('open')};

/* ---------- events ---------- */
const pts=new Map();let pan=null,pinch=null,moved=false;
stage.addEventListener('pointerdown',e=>{const hn=$('.hint');if(hn)hn.remove();if(e.target.closest('.tg,.zoom,#fchip,.editing'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=false;
 if(pts.size===1)pan={x:e.clientX,y:e.clientY,tx:ui.tf.x,ty:ui.tf.y,id:e.pointerId};
 else if(pts.size===2){const [a,b]=[...pts.values()],r=stage.getBoundingClientRect();pinch={d:Math.hypot(a.x-b.x,a.y-b.y),s:ui.tf.s,cx:(a.x+b.x)/2-r.left,cy:(a.y+b.y)/2-r.top};pan=null}});
stage.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&pts.size===2){const [a,b]=[...pts.values()];zoomAt(pinch.cx,pinch.cy,pinch.s*Math.hypot(a.x-b.x,a.y-b.y)/pinch.d/ui.tf.s);moved=true;return}
 if(pan){const dx=e.clientX-pan.x,dy=e.clientY-pan.y;if(!moved&&Math.abs(dx)+Math.abs(dy)<5)return;if(!moved){moved=true;stage.classList.add('panning');try{stage.setPointerCapture(pan.id)}catch(_){}}ui.tf.x=pan.tx+dx;ui.tf.y=pan.ty+dy;applyTf()}});
const up=e=>{pts.delete(e.pointerId);if(pts.size<2)pinch=null;if(!pts.size){pan=null;stage.classList.remove('panning')}};
stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
stage.addEventListener('wheel',e=>{e.preventDefault();const r=stage.getBoundingClientRect();if(e.ctrlKey||e.metaKey)zoomAt(e.clientX-r.left,e.clientY-r.top,Math.exp(-e.deltaY*.0025));else{ui.tf.x-=e.deltaX;ui.tf.y-=e.deltaY;applyTf()}},{passive:false});
stage.addEventListener('click',e=>{if(moved){moved=false;return}const t=e.target.closest('.tg');if(t){toggle(t.dataset.tg);return}if(e.target.closest('#fx')){setFocus(null);return}if(e.target.closest('.zoom,#fchip'))return;const n=e.target.closest('.nd');if(n){if(!n.classList.contains('editing')&&ui.sel!==n.dataset.id)select(n.dataset.id)}else if(ui.sel){ui.sel=null;render();panel.classList.remove('open')}});
stage.addEventListener('dblclick',e=>{const n=e.target.closest('.nd');if(n&&!e.target.closest('.tg'))inlineEdit(n.dataset.id)});
$('#zi').onclick=()=>{const r=stage.getBoundingClientRect();zoomAt(r.width/2,r.height/2,1.2)};$('#zo').onclick=()=>{const r=stage.getBoundingClientRect();zoomAt(r.width/2,r.height/2,1/1.2)};$('#zf').onclick=()=>fit(!reduce,true);
$('#outline').addEventListener('click',e=>{const t=e.target.closest('.ot');if(t){toggle(t.dataset.tg);return}const r=e.target.closest('.orow');if(r)select(r.dataset.id)});
$('#outline').addEventListener('dblclick',e=>{const r=e.target.closest('.orow');if(r){select(r.dataset.id);const t=$('#f-t');t&&t.focus()}});
$('#views').onclick=e=>{const b=e.target.closest('button');if(!b)return;ui.view=b.dataset.v;render();if(ui.view==='map')fit()};
$('#levels').onclick=e=>{const b=e.target.closest('button');if(!b)return;level(+b.dataset.l);render();fit(!reduce)};
$('#filters').onclick=e=>{const b=e.target.closest('.chip');if(!b)return;ui.f[b.dataset.f]=!ui.f[b.dataset.f];if(ui.sel&&!shown(byId.get(ui.sel)))ui.sel=null;for(const x of els.values())x._h=null;render();fit(!reduce)};
$('#ovb').onclick=()=>{ui.sel=null;renderPanel(true);panel.classList.add('open')};
$('#q').addEventListener('input',()=>{clearTimeout(qT);qT=setTimeout(search,220)});
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();if(qT){clearTimeout(qT);qT=0}if(!hits.length)search();else step(e.shiftKey?-1:1)}else if(e.key==='Escape'){$('#q').value='';search()}});
$('#qn').onclick=()=>step(1);$('#qp').onclick=()=>step(-1);
$('#undo').onclick=undo;$('#redo').onclick=redo;$('#save').onclick=save;$('#rqb').onclick=openReqs;$('#meb').onclick=()=>askName();
$('#exp').onclick=e=>{e.stopPropagation();const m=$('#expm');m.hidden=!m.hidden;$('#exp').setAttribute('aria-expanded',!m.hidden)};
document.addEventListener('click',e=>{if(!e.target.closest('.menu')){$('#expm').hidden=true;$('#exp').setAttribute('aria-expanded','false')}});
$('#expm').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('#expm').hidden=true;const x=b.dataset.x,d=new Date().toISOString().slice(0,10);
 if(x==='csv')offer(`استراتيجية-سقاية-${d}.csv`,toCSV());else if(x==='md')offer(`استراتيجية-سقاية-${d}.md`,toMD());else if(x==='json')offer(`استراتيجية-سقاية-${d}.json`,JSON.stringify(doc,null,2));else if(x==='chg')exportChanges();else $('#file').click()};
$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const o=JSON.parse(await f.text());if(!o||!o.root||o.root.k!=='root'||!Array.isArray(o.root.c))throw 0;hist();doc.root=o.root;doc.flags=Array.isArray(o.flags)?o.flags:[];if(o.base){doc.base=o.base;doc.baseAt=o.baseAt||null;doc.baseBy=o.baseBy||null}if(o.source)doc.source=o.source;ui.sel=null;ui.focus=null;afterData();fit();toast('تم الاستيراد؛ اضغط «إرسال للاعتماد» لإرساله طلباً')}catch(_){toast('الملف ليس نسخة احتياطية صالحة')}};
panel.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const n0=ui.sel&&byId.get(ui.sel),n=R0(n0);
 if(b.classList.contains('px')){panel.classList.remove('open');return}
 if(b.dataset.cv){ui.view='changes';render();panel.classList.remove('open');return}
 if(b.dataset.dsel!==undefined){setDept(b.dataset.dsel);return}
 if(b.dataset.ndo){addDeptO();return}
 if(b.dataset.rn){renaming=b.dataset.rn;renderPanel(true);const i=$('#rn-in');i&&(i.focus(),i.select());return}
 if(b.dataset.rnok){renameDept(renaming,$('#rn-in').value);return}
 if(b.dataset.rnx||b.dataset.ndx){renaming=null;newDeptFor=null;renderPanel(true);return}
 if(b.dataset.ddel){hist();doc.depts=doc.depts.filter(x=>x!==b.dataset.ddel);if(ui.dept===b.dataset.ddel)ui.dept='';changed();render();renderPanel(true);return}
 if(b.dataset.go){select(b.dataset.go,1);return}if(b.dataset.focus){setFocus(b.dataset.focus);return}
 if(b.dataset.login){askName().then(()=>renderPanel(true));return}
 if(b.dataset.rvgo){$('#rvw').click();return}
 if(b.dataset.rvall){ask('اعتبار كل التنبيهات مراجَعة',`ستُزال إشارة «يحتاج مراجعة» من ${flagIds().length} عنصراً، ويمكنك التراجع بعدها.`,'تأكيد',()=>{hist();doc.flags=[];changed();redrawAll();toast('أُزيلت كل التنبيهات','تراجع',undo,6000)});return}
 if(!n)return;
 if(b.dataset.pick){pick={f:b.dataset.pick};renderPanel(true);const q=$('#pk-q');q&&q.focus();return}
 if(b.dataset.pkx){pick=null;renderPanel(true);return}
 if(b.dataset.pkv&&pick){addRef(n,pick.f,b.dataset.pkv);return}
 if(b.dataset.unlk){remRef(n,'lk',b.dataset.unlk);return}if(b.dataset.uncs){remRef(n,'cs',b.dataset.uncs);return}if(b.dataset.unal){remRef(n,'also',b.dataset.unal);return}
 if(b.dataset.swap){const before=vals(n).v;hist();const c=ids(n.cs).slice();[c[0],c[1]]=[c[1],c[0]];n.cs=c;index();afterCalc(n,before);return}
 if(b.dataset.unmir){unMirror(n0);return}
 if(b.dataset.fok){hist();doc.flags.splice(+b.dataset.fok,1);changed();redrawAll();return}
 if(b.dataset.fall){hist();doc.flags=doc.flags.filter(x=>x.id!==b.dataset.fall);changed();redrawAll();return}
 if(b.dataset.dp){hist();const d=b.dataset.dp,p=dps(n);n.dp=p.includes(d)?p.filter(x=>x!==d):[...p,d];if(!n.dp.length)delete n.dp;refresh(n);const c=panel.querySelector(`[data-dp="${CSS.escape(d)}"]`);c&&c.focus();return}
 if(b.dataset.ndp){newDeptFor='dp';renderPanel(true);const i=$('#nd-in');i&&i.focus();return}
 if(b.dataset.ndok){addDept();return}
 if(b.dataset.rvf||b.dataset.rva||b.dataset.rvm){const e=dB.find(x=>x.id===n.id&&(b.dataset.rvf?x.op==='edit'&&x.f===b.dataset.rvf:b.dataset.rva?x.op==='add':x.op==='move'));if(e)revert(e);return}
 if(b.dataset.add)add(n,b.dataset.add);else if(b.dataset.mv)move(n.id,+b.dataset.mv);else if(b.dataset.sub)setSub(n.id,b.dataset.sub==='1');else if(b.dataset.fo)setFocus(n.id);else if(b.dataset.del)del(n.id)});
panel.addEventListener('input',e=>{const t=e.target,f=t.dataset.f;if(t.id==='pk-q'){const r=$('#pk-res'),n=R0(byId.get(ui.sel));if(r&&n&&pick)r.innerHTML=pickRes(n,pick.f,t.value);return}
 if(!f||t.tagName==='SELECT'||t.type==='checkbox')return;const n=R0(byId.get(ui.sel));if(!n)return;if(!editHist){hist();editHist=true}
 if(['w','wt','pr'].includes(f)){if(t.value===''){if(f==='w')n[f]='';else delete n[f]}else n[f]=+t.value}else n[f]=t.value;
 twins(n.id).forEach(i=>{const el=els.get(i);if(el)el._h=null});
 if(f==='val'||f==='bl'){const d=$('#dlt');if(d)d.innerHTML=deltaTxt(n)?'الفرق عن خط الأساس: '+deltaHTML(n):''}
 changed();const p=panel.querySelector('.fperf .perf');if(p)p.outerHTML=perfBlock(n);soon()});
panel.addEventListener('focusin',e=>{const f=e.target.dataset&&e.target.dataset.f,n=R0(byId.get(ui.sel));fst=n&&NUMS.includes(f)?{id:n.id,f,v:String(n[f]??'').trim()}:null});
panel.addEventListener('change',e=>{const t=e.target,f=t.dataset.f,n=R0(byId.get(ui.sel));if(!n)return;
 if(f==='cm'){const before=vals(n).v;hist();if(t.value)n.cm=t.value;else delete n.cm;pick=null;index();afterCalc(n,before);return}
 if(f==='ct'){const b0=vals(n).t;hist();if(t.checked)n.ct=1;else delete n.ct;changed();const b1=vals(n).t,c=raiseFlags(n,'tg',b0==null?'':fmtN(b0),b1==null?'':fmtN(b1));changed();redrawAll();flagToast(c);return}
 if(NUMS.includes(f)&&t.tagName==='INPUT'){if(fst&&fst.id===n.id&&fst.f===f){const c=raiseFlags(n,f,fst.v,n[f]);fst.v=String(n[f]??'').trim();changed();soon();flagToast(c)}return}
 if(t.tagName!=='SELECT')return;const v=t.value;
 if(v==='__new'){newDeptFor='tag';renderPanel(true);const i=$('#nd-in');i&&i.focus();return}
 hist();if(v)n.tag=v;else delete n.tag;if(dps(n).includes(v)){n.dp=dps(n).filter(x=>x!==v);if(!n.dp.length)delete n.dp}refresh(n)});
panel.addEventListener('keydown',e=>{const id=e.target.id;if(id==='pk-q'){e.stopPropagation();if(e.key==='Escape'){e.preventDefault();pick=null;renderPanel(true);return}if(e.key==='Enter'){e.preventDefault();const b=$('#pk-res button');b&&b.click()}return}if(id!=='nd-in'&&id!=='nd-o'&&id!=='rn-in')return;e.stopPropagation();
 if(e.key==='Escape'){newDeptFor=null;renaming=null;renderPanel(true);return}if(e.key!=='Enter')return;e.preventDefault();
 if(id==='nd-in')addDept();else if(id==='nd-o')addDeptO();else renameDept(renaming,e.target.value)});
panel.addEventListener('focusout',()=>{editHist=false});
document.addEventListener('keydown',e=>{const t=e.target,typing=t.closest&&t.closest('input,textarea,[contenteditable]'),mod=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
 if(mod&&k==='s'){e.preventDefault();save();return}if(mod&&k==='f'){e.preventDefault();$('#q').focus();$('#q').select();return}
 if(typing||!$('#dlg').hidden)return;
 if((e.key==='Enter'||e.key===' ')&&t.closest&&t.closest('button,a'))return;
 if(mod&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return}if(mod&&k==='y'){e.preventDefault();redo();return}
 if(e.key==='/'){e.preventDefault();$('#q').focus();return}
 const id=ui.sel,n=id&&byId.get(id);if(!n){if(e.key==='Escape'&&ui.focus)setFocus(null);return}
 if(e.key==='ArrowLeft'){e.preventDefault();const c=kids(n);if(c.length)select(c[0].id,1)}
 else if(e.key==='ArrowRight'){e.preventDefault();const p=par.get(id);if(p&&id!==ui.focus)select(p,1)}
 else if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();const p=byId.get(par.get(id));if(!p)return;const s=kids(p),j=s.indexOf(n)+(e.key==='ArrowDown'?1:-1);if(s[j])select(s[j].id,1)}
 else if(e.key===' '){e.preventDefault();if(kids(n).length)toggle(id)}
 else if(e.key==='F2'){e.preventDefault();if(ui.view==='map')inlineEdit(id);else{const f=$('#f-t');f&&f.focus()}}
 else if(e.key==='Enter'){e.preventDefault();const o=addOpts(n);add(n,LEAF.includes(n.k)||n.k==='grp'?o[0][0]:n.k==='o'?'o':n.k==='g'?'g':'g')}
 else if(e.key==='Tab'){e.preventDefault();add(n,addOpts(n)[0][0])}
 else if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();del(id)}
 else if(e.key==='Escape'){ui.sel=null;render();panel.classList.remove('open')}});

/* ---------- start ---------- */
index();
const hot=window.claude&&window.claude.hot;
if(hot&&hot.snapshot)hot.snapshot(()=>({col:[...ui.col],sel:ui.sel,view:ui.view,focus:ui.focus,f:ui.f,tf:ui.tf,tr:ui.tr,dept:ui.dept}));
let restored=false;
const start=d=>{d=d||{};
 if(Array.isArray(d.col)){ui.col=new Set(d.col);ui.sel=byId.has(d.sel)?d.sel:null;ui.view=['list','changes'].includes(d.view)?d.view:'map';if(d.tr===false)ui.tr=false;if(d.dept&&doc.depts.includes(d.dept))ui.dept=d.dept;ui.focus=byId.has(d.focus)?d.focus:null;if(d.f)Object.assign(ui.f,d.f);if(d.tf&&d.tf.s){ui.tf=d.tf;restored=true}}
 else{ui.col=new Set();byId.forEach(n=>{if(n.c&&n.c.length&&!['root','g1'].includes(n.id))ui.col.add(n.id)});if(innerWidth<=760)ui.view='list'}
 render();if(restored)applyTf();else fit();status();
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{render();if(!restored&&!moved)fit()});
 try{const dr=JSON.parse(localStorage.getItem(DK)||'null');if(dr&&dr.root){const same=dr.base===BASE,ok=same||typeof dr.a==='string';if(ok&&(JSON.stringify(dr.root)!==(same?savedRootStr:dr.a)||JSON.stringify(dr.fl||[])!==JSON.stringify(doc.flags)))toast(same?'لديك تعديلات لم تُرسل من جلسة سابقة':'لديك تعديلات لم تُرسل، بُنيت على نسخة أقدم من الخريطة','استعادتها',()=>{hist();if(!same){savedRootStr=dr.a;baseRev=+dr.rev||0}doc.root=dr.root;if(dr.b){doc.base=dr.b;doc.baseAt=dr.t;doc.baseBy=dr.u}if(dr.d)doc.depts=dr.d;if(Array.isArray(dr.fl))doc.flags=dr.fl;afterData();fit();if(!same)toast('استُعيدت المسودة؛ عند إرسالها تُدمج مع ما اعتُمد بعدها')},0)}}catch(e){}
 meBtn();if(API&&me)refreshReqs(true);freshen()};
hot&&hot.ready?hot.ready(start):start(hot&&hot.data||{});
}
