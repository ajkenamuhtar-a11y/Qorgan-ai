(function(){
let st={};try{st=JSON.parse(localStorage.getItem('qa-chk')||'{}');}catch(e){}
document.querySelectorAll('[data-c]').forEach(c=>{c.checked=!!st[c.dataset.c];c.onchange=()=>{st[c.dataset.c]=c.checked;try{localStorage.setItem('qa-chk',JSON.stringify(st));}catch(e){}};});
})();
