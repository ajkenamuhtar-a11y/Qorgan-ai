(function(){
const $=id=>document.getElementById(id); window.$=$;
if('serviceWorker' in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('/sw.js').catch(()=>{}));}
/* theme */
function applyTheme(t){document.documentElement.setAttribute('data-theme',t);const b=$('theme');if(b)b.textContent=t==='light'?'🌙':'☀️';}
applyTheme(document.documentElement.getAttribute('data-theme')||'dark');
$('theme').onclick=()=>{const n=document.documentElement.getAttribute('data-theme')==='light'?'dark':'light';applyTheme(n);try{localStorage.setItem('qa-theme',n);}catch(e){}};
/* font size */
const FS=[0.9,1,1.12,1.25];let fi=1;try{fi=Math.min(3,Math.max(0,+localStorage.getItem('qa-fs')||1));}catch(e){}
function fs(){document.body.style.zoom=FS[fi];try{localStorage.setItem('qa-fs',fi);}catch(e){}}fs();
$('fsm').onclick=()=>{fi=Math.max(0,fi-1);fs();};$('fsp').onclick=()=>{fi=Math.min(3,fi+1);fs();};
/* nav */
function nav(o){$('nav').classList.toggle('open',o);$('ov').classList.toggle('open',o);}
$('burger').onclick=()=>nav(true);$('nclose').onclick=()=>nav(false);$('ov').onclick=()=>nav(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape')nav(false);});
/* stats (device only) */
const today=()=>new Date().toISOString().slice(0,10);
window.QA={
  stats(){try{const s=JSON.parse(localStorage.getItem('qa-stats')||'{}');return {d:today(),n:s.d===today()?s.n:0,x:s.d===today()?s.x:0,tn:s.tn||0,tx:s.tx||0};}catch(e){return {d:today(),n:0,x:0,tn:0,tx:0};}},
  bump(danger){const s=this.stats();s.n++;s.tn++;if(danger){s.x++;s.tx++;}try{localStorage.setItem('qa-stats',JSON.stringify(s));}catch(e){}},
  hist(){try{return JSON.parse(localStorage.getItem('qa-hist')||'[]');}catch(e){return [];}},
  saveHist(a){try{localStorage.setItem('qa-hist',JSON.stringify(a.slice(0,10)));}catch(e){}},
  pushHist(k,body,lvl,pct,col){const a=this.hist();a.unshift({k:k,t:body.replace(/\s+/g,' ').slice(0,90),l:lvl||'—',p:pct,c:col,d:new Date().toLocaleString('kk-KZ',{hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit'})});this.saveHist(a);},
  renderHist(box){box.textContent='';const h=this.hist();if(!h.length){const p=document.createElement('p');p.className='hint';p.textContent='Әзірге тексеру жоқ.';box.appendChild(p);return;}
    h.forEach(x=>{const d=document.createElement('div');d.className='hi';const t=document.createElement('div');t.className='t';const a=document.createElement('span');a.textContent=x.k+' · '+x.d;const b=document.createElement('span');b.className='pl';b.textContent=x.l+' · '+x.p+'%';b.style.background=x.c;t.appendChild(a);t.appendChild(b);const q=document.createElement('q');q.textContent=x.t;d.appendChild(t);d.appendChild(q);box.appendChild(d);});},
  async api(payload){
    const resp=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
    if(!resp.ok){let d='';try{const j=await resp.json();d=j.detail||'';}catch(x){}const e=new Error('http');e.status=resp.status;e.detail=d||('http '+resp.status);throw e;}
    return resp.json();
  }
};
/* offline fallback rules (used only if the AI is unavailable) */
const RULES=[
 {re:/(смс|sms|код|cvv|құпиясөз|пароль|пин|жсн|иин|карта нөмір)/i,w:35,why:'Код, карта немесе құпия деректерін сұрайды'},
 {re:/(банк|kaspi|halyk|jusan|полиция|прокуратура|қауіпсіздік қызмет|служба безопасности)/i,w:20,why:'Банк немесе мемлекеттік орган атынан сөйлейді'},
 {re:/(дереу|қазір|шұғыл|срочно|немедленно|бұғатталады|заблокир|жоғалады|тек бүгін|орын аз)/i,w:20,why:'Асықтырып, қысым жасайды'},
 {re:/(кепіл|гарант|300%|\d{2,}\s?%|оңай табыс|пассивный доход|инвестиц|пирамид)/i,w:30,why:'Жалған уәде: оңай әрі кепілді табыс'},
 {re:/(https?:\/\/|t\.me|bit\.ly|\.top|\.xyz|\.click|-secure|verify)/i,w:20,why:'Күмәнді сілтеме немесе домен'},
 {re:/(қауіпсіз шот|безопасный счет|аудар|перевед)/i,w:20,why:'Ақшаны басқа шотқа аударуды талап етеді'}
];
QA.offline=function(text){let s=0,ev=[];for(const r of RULES){const m=text.match(r.re);if(m){s+=r.w;ev.push({quote:m[0],why:r.why});}}
  s=Math.min(98,s);const lvl=s>=60?'жоғары':s>=30?'орташа':'төмен';
  return {risk_level:lvl,risk_percent:s,verdict:lvl==='жоғары'?'Бұл хабарлама алаяқтыққа өте ұқсас.':lvl==='орташа'?'Күмәнді белгілер бар, абай болыңыз.':'Айқын алаяқтық белгілері табылмады.',evidence:ev,advice:lvl==='төмен'?['Сонда да белгісіз адамға жеке деректерді айтпаңыз.']:['СМС-кодты, карта деректерін ешкімге айтпаңыз.','Байланысты үзіп, банктің ресми нөміріне өзіңіз қоңырау шалыңыз.','Сілтемені баспаңыз.']};};
})();
/* scroll reveal */
(function(){
 const sel='.card,.tile,.sec,.ph,.stp,.dark15,.phones,.tl>div,.chk,details.card';
 const els=[...document.querySelectorAll('main '+sel.split(',').join(',main '))].filter(e=>!e.closest('.msgs')&&!e.classList.contains('res'));
 if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const io=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){en.target.classList.add('in');io.unobserve(en.target);}}),{threshold:.08});
 els.forEach((e,i)=>{e.classList.add('rv');e.style.transitionDelay=(i%3)*70+'ms';io.observe(e);});
})();
