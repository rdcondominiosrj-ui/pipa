// Tela cheia: no primeiro toque pede tela cheia (Android/PC). No iPhone mostra como instalar na tela de início.
(function(){
  var d=document,de=d.documentElement;
  var isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  var standalone=(window.matchMedia&&matchMedia('(display-mode: fullscreen)').matches)||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone;
  function canFS(){return de.requestFullscreen||de.webkitRequestFullscreen;}
  function inFS(){return d.fullscreenElement||d.webkitFullscreenElement;}
  function goFS(){if(inFS()||!canFS())return;try{var p=(de.requestFullscreen||de.webkitRequestFullscreen).call(de,{navigationUI:'hide'});if(p&&p.catch)p.catch(function(){});}catch(e){}}
  function first(){if(!standalone)goFS();}
  d.addEventListener('pointerup',first,true);d.addEventListener('touchend',first,true);d.addEventListener('click',first,true);
  // botão de tela cheia
  var b=d.createElement('button');b.id='fsBtn';b.setAttribute('aria-label','Tela cheia');b.textContent='⛶';
  b.style.cssText='position:fixed;left:max(6px,env(safe-area-inset-left));top:46%;z-index:99999;width:38px;height:38px;border-radius:10px;border:2px solid #fff8;background:#0007;color:#fff;font:700 20px system-ui;display:none;padding:0;line-height:34px';
  function upd(){b.style.display=(standalone||inFS())?'none':'block';}
  b.onclick=function(e){e.stopPropagation();if(canFS()){goFS();}else if(isIOS){tip(true);}};
  d.addEventListener('fullscreenchange',upd);d.addEventListener('webkitfullscreenchange',upd);
  function tip(force){try{if(!force&&localStorage.getItem('iosTip'))return;localStorage.setItem('iosTip','1');}catch(e){}
    var t=d.createElement('div');t.style.cssText='position:fixed;left:12px;right:12px;bottom:calc(env(safe-area-inset-bottom) + 56px);z-index:99999;background:#111e;color:#fff;border-radius:14px;padding:14px 16px;font:600 15px/1.35 system-ui;box-shadow:0 6px 20px #0008;text-align:center';
    t.innerHTML='Pra jogar em <b>tela cheia no iPhone</b>: toque em <b>Compartilhar</b> <span style="font-size:18px">⎋</span> e depois em <b>“Adicionar à Tela de Início”</b>. Abra o jogo pelo ícone que aparecer.<br><span style="opacity:.7;font-size:13px">(toque pra fechar)</span>';
    t.onclick=function(){t.remove();};d.body.appendChild(t);setTimeout(function(){if(t.parentNode)t.remove();},12000);}
  function init(){d.body.appendChild(b);upd();if(isIOS&&!standalone)setTimeout(function(){tip(false);},1500);}
  if(d.body)init();else d.addEventListener('DOMContentLoaded',init);
})();
