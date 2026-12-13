(function(){var s=document.getElementById('splash');if(!s)return;var seen=false;try{seen=sessionStorage.getItem('qa-splash')==='1';}catch(e){}
if(seen){s.remove();return;}try{sessionStorage.setItem('qa-splash','1');}catch(e){}
document.documentElement.classList.add('nosc');
function done(){if(!s.parentNode)return;s.classList.add('out');document.documentElement.classList.remove('nosc');setTimeout(function(){if(s.parentNode)s.remove();},700);}
s.onclick=done;setTimeout(done,3000);})();
