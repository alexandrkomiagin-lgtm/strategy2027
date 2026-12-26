// Кнопки в углу: написать команде в Telegram и подняться наверх
(function(){
  var me=document.currentScript.dataset,d=document,s=d.createElement('style'),b=d.createElement('div');
  s.textContent='.dock{position:fixed;right:max(16px,env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom));z-index:40;display:grid;gap:10px;justify-items:end;transition:opacity .25s,transform .3s,visibility .3s}.dock.off{opacity:0;transform:translateY(14px);visibility:hidden}'+
  '.dock a,.dock button{display:flex;align-items:center;height:54px;border-radius:27px;border:0;cursor:pointer;text-decoration:none;font:600 16px/1 inherit;font-family:inherit;box-shadow:0 6px 20px rgba(0,0,0,.18);transition:background-color .2s,opacity .25s,visibility .25s}.dock svg{width:54px;height:54px;flex:none;padding:15px;box-sizing:border-box}'+
  '.dock a{background:'+me.c+';color:'+me.t+'}.dock a:hover{background:#161616;color:#fff}.dock a span{max-width:0;overflow:hidden;white-space:nowrap;transition:max-width .35s,padding .35s}.dock button{width:54px;background:#fff;color:#161616;padding:0}.dock button:hover{background:#161616;color:#fff}.dock button.off{opacity:0;visibility:hidden}'+
  '.dock :focus-visible{outline:3px solid #161616;outline-offset:3px}@media (hover:hover) and (min-width:761px){.dock a:hover span,.dock a:focus-visible span{max-width:190px;padding-left:22px}}@media (max-width:760px){.dock{right:12px;bottom:12px;gap:8px}.dock a,.dock button{height:48px}.dock button{width:48px}.dock svg{width:48px;height:48px;padding:13px}}';
  d.head.appendChild(s);b.className='dock off';
  b.innerHTML='<button type="button" class="off" aria-label="Наверх" title="Наверх"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button>'+
  '<a href="https://t.me/komandakomyagin" target="_blank" rel="noopener" aria-label="Написать команде в Telegram" title="Написать команде в Telegram"><span>Написать команде</span><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.900 3.300 18.700 19.700c-.2 1.100-.9 1.400-1.800.9l-4.900-3.600-2.400 2.300c-.3.300-.5.500-1 .5l.4-5 9.100-8.200c.4-.4-.1-.6-.6-.2L6.200 13.500l-4.900-1.500c-1.100-.3-1.100-1 .2-1.600L20.300 2.100c.9-.3 1.700.2 1.600 1.200z"/></svg></a>';
  d.body.appendChild(b);var up=b.firstChild,form=0;
  function f(){var y=scrollY,n=innerWidth<1360;b.classList.toggle('off',n&&(y<innerHeight*.6||form>0));up.classList.toggle('off',y<innerHeight*.8)}
  up.onclick=function(){scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})};
  if('IntersectionObserver' in window){var seen=new Set(),io=new IntersectionObserver(function(e){e.forEach(function(x){x.isIntersecting?seen.add(x.target):seen.delete(x.target)});form=seen.size;f()},{rootMargin:'0px 0px -60px 0px'});[].forEach.call(d.querySelectorAll('form.lead'),function(x){io.observe(x)})}
  addEventListener('scroll',f,{passive:true});addEventListener('resize',f);f();
})();
