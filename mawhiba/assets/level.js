/* محرّك المستوى: يحسب كل شيء من سجل الأحداث، ولا يخزن نتائج محسوبة.
   لذلك يمكن تغيير طريقة الحساب لاحقًا دون فقد أي إجابة. */
(function(g){
const SEC=['L','M','S','F'], BASE=60, CAP=100, MINT=10;
const day=t=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
function dedupe(ev){const s=new Set(),o=[];for(const e of ev){if(!e||!e.i||s.has(e.i))continue;s.add(e.i);o.push(e);}return o.sort((a,b)=>a.t-b.t||(a.y==='t')-(b.y==='t'));}
function compute(raw){
  const ev=dedupe(raw), seen={}, sec={}, skills={}, days=new Set(); let pts=0, answers=0, right=0, last=0;
  SEC.forEach(k=>sec[k]={conf:null,ct:0,cm:null,hist:[],tr:[]});
  const tests=[], ver={};
  for(const e of ev){ last=Math.max(last,e.t);
    if(e.y==='a'){
      const D=e.s[0], first=!(e.q in seen);
      if(!e.p) days.add(day(e.t));
      if(e.o>=0){ answers++; right+=e.c; }
      if(!e.p&&e.o>=0) pts+=1;
      if(first){ (skills[e.s]=skills[e.s]||{all:[]}).all.push({c:e.c,t:e.t}); if(e.m==='tr'||e.m==='tj') sec[D].tr.push({c:e.c,t:e.t}); }
      else if(e.c && !seen[e.q].c && !seen[e.q].fixed){ pts+=2; seen[e.q].fixed=1; }
      if(first) seen[e.q]={c:e.c,t:e.t,o:e.o,m:e.m}; else {seen[e.q].lc=e.c; seen[e.q].lt=e.t;}
    } else if(e.y==='v'){ const k=e.q+'~'+e.x, h=ver[k]; days.add(day(e.t)); if(!h){ ver[k]={c:e.c,ok:e.c,t:e.t,o:e.o}; pts+=1; } else if(e.c) h.ok=1;   // النسخ الإضافية لا تدخل في المستوى
    } else if(e.y==='t'){ tests.push(e); if(!e.p) pts+=10;
      for(const k in e.r){ const [c,n]=e.r[k]; if(n>=MINT){ sec[k].conf=c/n; sec[k].ct=e.t; sec[k].cm=e.m; sec[k].hist.push({v:c/n,t:e.t,m:e.m}); } }
    } }
  let streak=0; { const d=new Date(); if(!days.has(day(+d))) d.setDate(d.getDate()-1); while(days.has(day(+d))){streak++; d.setDate(d.getDate()-1);} }
  pts+=5*Math.max(0,days.size-1);
  SEC.forEach(k=>{ const s=sec[k]; if(s.conf===null){s.exp=null;return;}
    const r=s.tr.filter(x=>x.t>s.ct).slice(-CAP); s.n=r.length; s.k=r.reduce((a,x)=>a+x.c,0);
    s.exp=(BASE*s.conf+s.k)/(BASE+s.n);
    const cur=Math.max(s.conf,s.exp); s.next=Math.min(.9,Math.max(.15,(Math.floor(cur/.15+1e-9)+1)*.15)); s.done=cur>=.9;
    // أقل عدد من الإجابات الصحيحة الجديدة المتتالية لبلوغ المحطة
    let x=0; while(x<=CAP-s.n && (BASE*s.conf+s.k+x)/(BASE+s.n+x)<s.next-1e-9) x++; s.need=x<=CAP-s.n?x:null; });
  const ok=SEC.every(k=>sec[k].conf!==null), mean=f=>ok?SEC.reduce((a,k)=>a+sec[k][f],0)/4:null;
  for(const k in skills){ const s=skills[k],c=sec[k[0]].conf; s.n=s.all.length; s.c=s.all.reduce((a,x)=>a+x.c,0); s.est=(s.c+2*(c===null?.4:c))/(s.n+2);
    const l=s.all.slice(-10); s.master=s.n>=5 && l.reduce((a,x)=>a+x.c,0)/l.length>=.8 && new Set(l.map(x=>day(x.t))).size>=2; }
  return {ok,cm:SEC.every(k=>sec[k].cm==='mock')?'mock':'test',solved:new Set(ev.filter(e=>e.y==='a'&&e.c&&!e.p&&e.m!=='mock').map(e=>e.q)).size,sec,skills,seen,tests,ver,pts,answers,right,streak,days:days.size,last,conf:mean('conf'),exp:mean('exp')};
}
/* أضعف مهارة في القسم: التقدير الأقل، والمهارات غير المقيسة تأخذ مستوى القسم */
function weakest(L,all,D){ const c=L.sec[D].conf; const a=all.filter(k=>k[0]===D).map(k=>{const s=L.skills[k];return {k,n:s?s.n:0,est:s?s.est:(c===null?.4:c),master:!!(s&&s.master)};}).filter(x=>!x.master); a.sort((x,y)=>x.est-y.est||x.n-y.n); return a[0]||null; }
function weakSec(L){ return SEC.slice().sort((a,b)=>(L.sec[a].exp??1)-(L.sec[b].exp??1))[0]; }
/* أوزان المهارات داخل أقسامها من تجميعات الكتاب، بحد أدنى يبقي النادرة حاضرة */
const WT={"L1": 0.223, "L7": 0.1757, "L2": 0.1554, "L3": 0.1554, "L6": 0.1419, "L4": 0.1351, "L5": 0.0135, "L8": 0.0, "M4": 0.2318, "M1": 0.2252, "M3": 0.1788, "M2": 0.1391, "M7": 0.1325, "M8": 0.0728, "M6": 0.0132, "M5": 0.0066, "S2": 0.3529, "S1": 0.1699, "S8": 0.1373, "S4": 0.085, "S6": 0.0784, "S7": 0.0784, "S5": 0.0458, "S9": 0.0327, "S3": 0.0196, "F5": 0.281, "F6": 0.1307, "F1": 0.098, "F9": 0.098, "F8": 0.0915, "F2": 0.085, "F4": 0.085, "F7": 0.085, "F3": 0.0458}, wOf=k=>k==='L8'?.1:Math.max(.03,WT[k]||0);
/* نقاط الصعوبة من 1 إلى 4: تبدأ من تصنيف السؤال، وتعدّلها نتائج الطلاب في السؤال نفسه وفي مهارته. S: {رقم السؤال:[المجيبون، المصيبون]} */
const DP={1:.8,2:.6,3:.42,4:.28};
function diff(Q,S){ S=S||{}; const K={}, o={}; Q.forEach(q=>{ const x=S[q.id], k=K[q.s]=K[q.s]||{n:0,g:0}; if(x){k.n+=x[0];k.g+=x[1]-DP[q.d]*x[0];} });
  Q.forEach(q=>{ const x=S[q.id]||[0,0], k=K[q.s], p0=Math.max(.12,Math.min(.92,DP[q.d]+k.g/(k.n+25))), p=(8*p0+x[1])/(8+x[0]); o[q.id]=p>=.7?1:p>=.52?2:p>=.36?3:4; }); return o; }
g.LV={wOf,diff,SEC,BASE,CAP,MINT,compute,weakest,weakSec,dedupe,day};
})(typeof window!=='undefined'?window:globalThis);
