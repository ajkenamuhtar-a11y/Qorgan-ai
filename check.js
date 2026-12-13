(function(){
let tab='text',rec=null,lastCtx='',lastCopy='';
const SPR=k=>'/img/'+k+'.webp';
function stats(){const s=QA.stats();$('st-n').textContent=s.n;$('st-d').textContent=s.x;}stats();
QA.renderHist($('hist'));$('histclr').onclick=()=>{QA.saveHist([]);QA.renderHist($('hist'));};
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{tab=b.dataset.t;document.querySelectorAll('.tab').forEach(x=>x.setAttribute('aria-selected',x===b));document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id==='p-'+tab));});
document.querySelectorAll('[data-ex]').forEach(b=>b.onclick=()=>{$('in-text').value=b.dataset.ex;$('in-text').focus();});
document.querySelectorAll('[data-exa]').forEach(b=>b.onclick=()=>{$('in-audio').value=b.dataset.exa;});
document.querySelectorAll('[data-exl]').forEach(b=>b.onclick=()=>{$('in-link').value=b.dataset.exl;$('in-link-ctx').value='Картаңыз бұғатталды! Дереу осы сілтемемен өтіп, деректеріңізді растаңыз.';});
document.querySelectorAll('[data-clear]').forEach(b=>b.onclick=()=>{$(b.dataset.clear).value='';if(b.dataset.clear==='in-link')$('in-link-ctx').value='';$('err').textContent='';});
document.querySelectorAll('[data-paste]').forEach(b=>b.onclick=async()=>{try{const t=await navigator.clipboard.readText();if(t)$(b.dataset.paste).value=t;else $('err').textContent='Алмасу буфері бос.';}catch(e){$('err').textContent='Браузер рұқсат бермеді. Ұяшықты басып, ұзақ басу арқылы «Қою» таңдаңыз.';}});
/* voice */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;let listening=false,base='';
if(!SR){$('mic').style.display='none';$('mic-st').textContent='Қоңырау мәтінін осында қойыңыз.';}
function micUI(on){listening=on;$('mic').textContent=on?'⏹ Тоқтату':'🎤 Дауыспен енгізу';if(on)$('mic-st').textContent='Тыңдап тұрмын...';}
$('mic').onclick=()=>{if(!SR)return;if(listening){try{rec.stop();}catch(e){}return;}base=$('in-audio').value.trim();rec=new SR();rec.lang='kk-KZ';rec.interimResults=true;rec.continuous=true;
 rec.onresult=e=>{let t='';for(let i=0;i<e.results.length;i++)t+=e.results[i][0].transcript+' ';$('in-audio').value=(base+' '+t).trim();};
 rec.onend=()=>{micUI(false);$('mic-st').textContent='Дайын. Мәтінді түзетіп, «Тексеру» түймесін басыңыз.';};
 rec.onerror=()=>{micUI(false);$('mic-st').textContent='Микрофон қолжетімсіз. Мәтінді қолмен қойыңыз.';};
 try{rec.start();micUI(true);}catch(e){micUI(false);}};
function warn(r,pct){const L=['⚠️ Абай болыңыз! Qorgan AI күмәнді хабарламаны тексерді.','Қауіп деңгейі: '+(r.risk_level||'—')+' ('+pct+'% алаяқтық ықтималдығы).'];if(r.verdict)L.push(r.verdict);
 const ev=Array.isArray(r.evidence)?r.evidence:[];if(ev.length){L.push('','Күмәнді жерлері:');ev.slice(0,4).forEach(e=>L.push('• «'+(e.quote||'')+'»'+(e.why?' — '+e.why:'')));}
 const ad=Array.isArray(r.advice)?r.advice:[];if(ad.length){L.push('','Не істеу керек:');ad.slice(0,4).forEach(a=>L.push('• '+a));}
 L.push('','Тексеру: '+location.origin);return L.join('\n');}
function show(r,mode,body,kindName){
 const pct=Math.max(0,Math.min(100,Math.round(+r.risk_percent||0)));const lvl=(r.risk_level||'').toLowerCase();const hi=lvl.startsWith('жоғ'),mid=lvl.startsWith('орт');
 const col=hi?'var(--hi)':mid?'var(--mid)':'var(--lo)';
 $('r-ic').src=SPR(hi?'high':mid?'mid':'low');$('r-ic').style.borderColor=col;
 $('r-badge').textContent='Қауіп деңгейі: '+(r.risk_level||'—');$('r-badge').style.background=col;
 $('r-pct').textContent=pct+'% алаяқтық ықтималдығы';$('r-pct').style.color=col;
 $('r-bar').style.background=col;$('r-bar').style.width='0';setTimeout(()=>$('r-bar').style.width=pct+'%',30);
 $('r-verdict').textContent=r.verdict||'';
 const ev=$('r-ev');ev.textContent='';const list=Array.isArray(r.evidence)?r.evidence:[];
 if(!list.length){const p=document.createElement('p');p.className='hint';p.textContent='Айқын алаяқтық белгілері табылған жоқ.';ev.appendChild(p);}
 list.forEach(e=>{const d=document.createElement('div');d.className='ev';const q=document.createElement('q');q.textContent=e.quote||'';const s=document.createElement('span');s.textContent=e.why||'';d.appendChild(q);d.appendChild(s);ev.appendChild(d);});
 const adv=$('r-adv');adv.textContent='';(Array.isArray(r.advice)?r.advice:[]).forEach(a=>{const li=document.createElement('li');li.textContent=a;adv.appendChild(li);});
 $('r-next').style.display=(hi||mid)?'flex':'none';$('copy-st').textContent='';
 lastCopy=warn(r,pct);$('share').style.display=navigator.share?'inline-block':'none';
 lastCtx='Тексерілген материал: '+body+'\nНәтиже: қауіп деңгейі — '+(r.risk_level||'')+', ықтималдық — '+pct+'%. Қорытынды: '+(r.verdict||'');
 try{sessionStorage.setItem('qa-ctx',lastCtx);}catch(e){}
 $('r-mode').textContent=mode;
 QA.bump(hi||mid);QA.pushHist(kindName,body,r.risk_level,pct,hi?'#d92d3f':mid?'#d97706':'#16995f');stats();QA.renderHist($('hist'));
 $('res').classList.add('on');$('res').scrollIntoView({behavior:'smooth',block:'start'});
}
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(lastCopy);$('copy-st').textContent='Көшірілді ✓';}catch(e){const t=document.createElement('textarea');t.value=lastCopy;document.body.appendChild(t);t.select();try{document.execCommand('copy');$('copy-st').textContent='Көшірілді ✓';}catch(x){$('copy-st').textContent='Көшіру мүмкін болмады';}document.body.removeChild(t);}};
$('share').onclick=()=>{try{navigator.share({text:lastCopy});}catch(e){}};
async function run(){
 $('err').textContent='';let kind,body;
 if(tab==='text'){kind='Мәтін';body=$('in-text').value.trim();}
 else if(tab==='link'){kind='Сілтеме';const l=$('in-link').value.trim(),c=$('in-link-ctx').value.trim();body=l?('Сілтеме: '+l+(c?'\nОған ілесіп келген хабарлама: '+c:'')):'';}
 else{kind='Қоңырау/аудио транскрипті';body=$('in-audio').value.trim();}
 if(body.length<5){$('err').textContent='Алдымен тексеретін мәтінді, сілтемені немесе қоңырау мәтінін енгізіңіз. Мысал түймесін басуға да болады.';return;}
 $('go').disabled=true;$('spin').classList.add('on');
 try{let dbg='';
  try{const data=await QA.api({kind:kind,text:body});show(data,'Талдауды ЖИ (Gemini) жасады.',body,kind);return;}
  catch(e){if(e.status===429){$('err').textContent='Сұраныс тым көп. Бір минуттан кейін қайталаңыз.';return;}dbg=e.detail||'';}
  show(QA.offline(body),'ЖИ қазір қолжетімсіз, қарапайым ережелер режимі қолданылды.'+(dbg?' ['+dbg+']':''),body,kind);
 }finally{$('go').disabled=false;$('spin').classList.remove('on');}
}
$('go').onclick=run;
try{const a=sessionStorage.getItem('qa-auto');if(a){sessionStorage.removeItem('qa-auto');$('in-text').value=a;run();}}catch(e){}
})();
