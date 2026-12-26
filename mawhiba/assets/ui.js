/* أدوات عرض مشتركة بين صفحة الطالب وصفحة المتابعة */
const $=s=>document.querySelector(s), LET=['أ','ب','ج','د'];
const COL={L:'var(--L)',M:'var(--M)',S:'var(--S)',F:'var(--F)'}, SHORT={L:'اللغوي',M:'الرياضي',S:'العلمي',F:'المرونة'};
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const LTR=x=>`<bdi dir="ltr">${x}</bdi>`;
function md(s){ let h=esc(s).replace(/\^\{([^{}]*)\}/g,'<sup>$1</sup>').replace(/\\u\{([^{}]*)\}/g,'<u>$1</u>').replace(/\\f\{([^{}]*)\}\{([^{}]*)\}/g,'<span class="fr"><span>$1</span><span>$2</span></span>');
  h=h.replace(/\^\{([^{}]*)\}/g,'<sup>$1</sup>'); // أس فيه كسر
  h=h.replace(/<sup>(?=(?:(?!<\/sup>).)*[\u0620-\u064a])/g,'<sup class="ra">');
  h=h.replace(/<sup class="ra">(?=(?:(?!<\/sup>).)*class="fr")/g,'<sup class="ra rf">'); // أس فيه كسر: يُرفع كله فوق الأساس
  if(/^\s*\d+( : \d+)+\s*$/.test(s)) return `<bdi dir="rtl" class="rat">${h}</bdi>`;   // النسبة تُقرأ من اليمين: الأول يمينًا
  if(!/[\u0600-\u06ff]/.test(s)) return LTR(h);
  return h.replace(/((?:CH|CO|C)[₀-₉A-Z][₀-₉A-Z]*)/g,(m)=>LTR(m)).replace(/\d*√\d+/g,LTR).replace(/(^|[\s(،:«])([−+]\d+(?:\.\d+)?)(?![\d.]*[\u0620-\u064a])/g,(m,p,n)=>p+LTR(n)).replace(/(^|[^\d.÷×+−])(\d+ : \d+)(?![\d.]| [÷×+−:])/g,(m,p,n)=>p+`<bdi dir=\"rtl\" class=\"rat\">${n}</bdi>`); }
/* اسم النتيجة: من المحاكي، أو من آخر اختبار موقوت بعده */
const cl=x=>x.cm==='test'||x.cm&&x.cm!=='mock'?'نتيجتك في آخر اختبار':'نتيجتك في المحاكي', EST='تقديرك بعد التدريب';
const pc=v=>v===null||v===undefined?'—':Math.round(v*100)+'%';
const nQ=(n,f)=>n===1?f[0]:n===2?f[1]:n<=10?`${n} ${f[2]}`:`${n} ${f[3]}`;
const FQ=['سؤال واحد','سؤالان','أسئلة','سؤالًا'], FA=['إجابة صحيحة واحدة','إجابتان صحيحتان','إجابات صحيحة','إجابة صحيحة'], FD=['يوم واحد','يومان','أيام','يومًا'];
/* الباروميتر: نصف دائرة يزداد من اليمين إلى اليسار */
function gauge(L,big){ const c=L.conf,e=L.exp,cx=180,cy=168,R=132; const pt=(v,r)=>{const a=Math.PI*v;return [cx+r*Math.cos(a),cy-r*Math.sin(a)];};
  const arc=(a,b,r)=>{const [x1,y1]=pt(a,r),[x2,y2]=pt(b,r);return `M${x1.toFixed(1)} ${y1.toFixed(1)}A${r} ${r} 0 0 0 ${x2.toFixed(1)} ${y2.toFixed(1)}`;};
  let o=`<path d="${arc(0,1,R)}" stroke="#ffffff1f" stroke-width="26" fill="none"/>`;
  if(c!==null){ const hi=Math.max(c,e); if(hi>c) o+=`<path d="${arc(0,hi,R)}" stroke="#ffe2a3" stroke-opacity=".42" stroke-width="26" fill="none"/>`; o+=`<path d="${arc(0,Math.max(.004,c),R)}" stroke="#e8b04a" stroke-width="26" fill="none"/>`; }
  for(let i=0;i<=20;i++){ const v=i/20,m=i%5===0,[x1,y1]=pt(v,R-18),[x2,y2]=pt(v,R-(m?30:24)); o+=`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#fff" stroke-opacity="${m?.8:.35}" stroke-width="${m?2:1.2}"/>`; if(m){const [x,y]=pt(v,R-43); o+=`<text x="${x}" y="${y+5}" fill="#c9d5ec" font-size="13" text-anchor="middle">${i*5}</text>`;} }
  { const [x1,y1]=pt(.9,R-14),[x2,y2]=pt(.9,R+17),[x,y]=pt(.9,R+30); o+=`<path d="M${x1} ${y1}L${x2} ${y2}" stroke="#fff" stroke-width="3"/><text x="${x+2}" y="${y+4}" fill="#fff" font-size="14" font-weight="600" text-anchor="middle">90</text>`; }
  if(c!==null){ const [nx,ny]=pt(Math.max(.01,Math.min(.99,e)),R-34); o+=`<path d="M${cx} ${cy}L${nx} ${ny}" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`; }
  o+=`<circle cx="${cx}" cy="${cy}" r="9" fill="#fff"/>`;
  return `<svg viewBox="0 0 360 184" role="img" aria-label="المستوى العام: نتيجة الاختبار ${pc(c)}، والتقدير بعد التدريب ${pc(e)}">${o}</svg>`; }
const flag='<svg width="16" height="16" viewBox="0 0 16 16"><path d="M4 15V2l9 3.5L4 9" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
function secBar(s,k){ const w=v=>(100*Math.max(0,Math.min(1,v||0))).toFixed(1)+'%'; return `<div class="bar" role="img" aria-label="نتيجة الاختبار ${pc(s.conf)}، والتقدير بعد التدريب ${pc(s.exp)}"><i class="e" style="width:${w(Math.max(s.exp,s.conf))};background:${COL[k]}"></i><i style="width:${w(s.conf)};background:${COL[k]}"></i><span class="m" style="right:90%"></span>${s.conf!==null&&!s.done?`<span class="f" style="right:${w(s.next)}">${flag}</span>`:''}</div>`; }
function qBody(q,B,o={}){ const im=!!q.of, long=!im&&!q.lo&&q.o.some(x=>x.replace(/\\f\{.*?\}\{.*?\}/g,'xx').length>26);
  const p=q.p?B.passages[q.p]:null; const vb=im&&/viewBox="0 0 ([\d.]+) ([\d.]+)"/.exec(q.o[0]), wd=vb&&vb[1]/vb[2]>=1.9;
  return `${p?`<div class="pass"><h3>${esc(p.t)}</h3>${p.p.map((x,i)=>`<p><b>(${i+1})</b> ${esc(x)}</p>`).join('')}</div>`:''}<div class="t">${md(q.q)}</div>
  ${q.img?`<div class="fig"><img src="${q.img}" alt="رسم السؤال"></div>`:''}${q.f?`<div class="fig">${q.f}</div>`:''}
  <div class="opts ${im?(wd?'im wd':'im'):q.lo?'im lt':long?'one':''}">${q.o.map((x,i)=>{ let c=o.sel===i?'on':''; if(o.show){ c=i===q.a?'ok':o.sel===i?'no':''; } return `<button class="opt ${c}" data-o="${i}" ${o.show?'disabled':''}><span class="l">${LET[i]}</span>${q.lo?'':im?x:`<span>${md(x)}</span>`}</button>`; }).join('')}</div>`; }
function explain(q,sel){ const ok=sel===q.a; return `<div class="ex ${ok?'g':'r'}"><h3>${ok?'إجابة صحيحة':sel<0||sel===undefined?`لم تجب. الصحيح: ${LET[q.a]}`:`الإجابة الصحيحة: ${LET[q.a]}`}</h3><div><b>لماذا؟</b> ${md(q.e)}</div>${q.w?`<div><b>البدائل:</b> ${md(q.w)}</div>`:''}</div>`; }
const dots=n=>n?`<span class="df" role="img" aria-label="الصعوبة ${n} من 4" title="الصعوبة ${n} من 4">الصعوبة ${[1,2,3,4].map(i=>`<i${i<=n?' class="on"':''}></i>`).join('')}</span>`:'';
const FK=['الجواب خاطئ','الرسم غير صحيح أو غير واضح','صياغة السؤال غير واضحة','الشرح غير صحيح'];
