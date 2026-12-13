(function(){
let hist=[];try{hist=JSON.parse(sessionStorage.getItem('qa-chat')||'[]');}catch(e){}
let ctx='';try{ctx=sessionStorage.getItem('qa-ctx')||'';}catch(e){}
const box=$('msgs');
function save(){try{sessionStorage.setItem('qa-chat',JSON.stringify(hist.slice(-30)));}catch(e){}}
function add(cls,text,av){const r=document.createElement('div');r.className='mr '+cls;if(cls==='a'){const i=document.createElement('img');i.className='sp s';i.src='/img/'+(av||'bot')+'.webp';i.alt='';r.appendChild(i);}
 const d=document.createElement('div');d.className='m '+cls;d.textContent=text;r.appendChild(d);box.appendChild(r);box.scrollTop=box.scrollHeight;return {row:r,bub:d};}
function greet(){add('a','Сәлем! Мен Qorgan AI көмекшісімін. Телефон және интернет алаяқтығы туралы кез келген сұрақ қойыңыз: схемалар, қорғану жолдары немесе алданып қалсаңыз не істеу керек.');}
if(ctx){const b=$('ctxban');b.style.display='block';b.textContent='📎 Соңғы тексеру нәтижесі чатқа қосылды. Оны талқылау үшін сұрақ қойыңыз.';}
if(hist.length){hist.forEach(m=>add(m.r==='u'?'u':'a',m.t));}else greet();
function history(){return hist.slice(-6).map(m=>(m.r==='u'?'Пайдаланушы: ':'Көмекші: ')+m.t).join('\n');}
async function ask(q){q=(q||'').trim();if(q.length<2)return;$('sugg').style.display='none';
 add('u',q);hist.push({r:'u',t:q});save();$('q').value='';
 const w=add('a','ЖИ жауап жазып жатыр...');$('ask').disabled=true;
 try{const c=((ctx?ctx+'\n\n':'')+(hist.length>1?'Алдыңғы әңгіме:\n'+history():'')).slice(-3400);
  const data=await QA.api({kind:'chat',question:q,context:c});const a=data.answer||'Жауап табылмады.';w.bub.textContent=a;hist.push({r:'a',t:a});save();}
 catch(e){w.row.querySelector('img').src='/img/sleep.webp';w.bub.textContent='ЖИ қазір бос емес. Бір минуттан кейін қайта көріңіз. Шұғыл жағдайда банкке картаның артындағы нөмірмен, полицияға 102 нөміріне хабарласыңыз.';}
 finally{$('ask').disabled=false;box.scrollTop=box.scrollHeight;}}
$('ask').onclick=()=>ask($('q').value);
$('q').addEventListener('keydown',e=>{if(e.key==='Enter')ask($('q').value);});
document.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>ask(b.dataset.q));
$('clr').onclick=()=>{hist=[];save();try{sessionStorage.removeItem('qa-ctx');}catch(e){}ctx='';$('ctxban').style.display='none';box.textContent='';greet();$('sugg').style.display='flex';};
})();
