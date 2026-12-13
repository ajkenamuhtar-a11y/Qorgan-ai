(function(){
const s=QA.stats();$('s-n').textContent=s.n;$('s-x').textContent=s.x;$('s-t').textContent=s.tn;
function go(){const t=$('quick').value.trim();if(t.length<5){$('qerr').textContent='Алдымен тексеретін мәтінді енгізіңіз.';return;}try{sessionStorage.setItem('qa-auto',t);}catch(e){}location.href='/check.html';}
$('qgo').onclick=go;
$('qex').onclick=()=>{$('quick').value='Сәлеметсіз бе! Банктің қауіпсіздік қызметі. Картаңыздан күмәнді төлем жасалды, картаңыз бұғатталады. Қазір сізге СМС-код келеді, оны дереу айтыңыз.';};
})();
