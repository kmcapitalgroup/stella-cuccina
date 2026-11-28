document.documentElement.classList.add('js');
(function(){
  var d=document.documentElement,k='sc_lang',l;
  try{l=localStorage.getItem(k)}catch(e){}
  if(!l){l=(location.hash==='#en'||!/^fr/i.test(navigator.language||'fr'))?'en':'fr'}
  function set(v){d.dataset.l=v;d.lang=v;
    document.querySelectorAll('img[data-fr]').forEach(function(i){i.src=i.dataset[v]});
    document.querySelectorAll('.lang').forEach(function(b){b.textContent=v==='fr'?'English':'Français'});
    try{localStorage.setItem(k,v)}catch(e){}
    document.dispatchEvent(new CustomEvent('sc:lang',{detail:v}))}
  set(l);
  document.addEventListener('click',function(e){if(e.target.closest('.lang'))set(d.dataset.l==='fr'?'en':'fr')});
  if('IntersectionObserver' in window){var o=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');o.unobserve(x.target)}})},{threshold:.15});
    document.querySelectorAll('.rv').forEach(function(n){o.observe(n)})}
  else document.querySelectorAll('.rv').forEach(function(n){n.classList.add('in')});
})();
(function(){
  var rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io=new IntersectionObserver(function(es){es.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.2});
  document.querySelectorAll('.feat,.cards').forEach(function(n){io.observe(n)});
  if(rm)return;
  var root=document.documentElement,bar=document.querySelector('.progress'),hero=document.querySelector('.hero'),shots=[].slice.call(document.querySelectorAll('.shot')),tick=false;
  function frame(){tick=false;var y=scrollY,h=document.body.scrollHeight-innerHeight;
    if(bar)bar.style.transform='scaleX('+(h>0?y/h:0)+')';
    if(hero&&y<innerHeight*1.2)hero.style.setProperty('--py',(y*.28)+'px');
    shots.forEach(function(s){var r=s.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
      var c=(r.top+r.height/2-innerHeight/2)/innerHeight;s.style.setProperty('--sy',(c*-26)+'px')});}
  addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(frame)}},{passive:true});frame();
  // 3D tilt + light following the pointer
  shots.forEach(function(s){
    s.addEventListener('pointermove',function(e){var r=s.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
      s.style.setProperty('--ry',((x-.5)*12)+'deg');s.style.setProperty('--rx',((.5-y)*9)+'deg');s.style.setProperty('--mx',(x*100)+'%');s.style.setProperty('--my',(y*100)+'%')});
    s.addEventListener('pointerleave',function(){s.style.setProperty('--ry','0deg');s.style.setProperty('--rx','0deg')});});
  // warm glow under the cursor
  var g=document.querySelector('.glow');
  if(g)addEventListener('pointermove',function(e){g.style.setProperty('--gx',e.clientX+'px');g.style.setProperty('--gy',e.clientY+'px')},{passive:true});
  // magnetic buttons
  document.querySelectorAll('.btn').forEach(function(b){
    b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();b.style.translate=((e.clientX-r.left-r.width/2)*.18)+'px '+((e.clientY-r.top-r.height/2)*.3)+'px'});
    b.addEventListener('pointerleave',function(){b.style.translate='0 0'});});
  // drifting bokeh / fireflies
  var c=document.getElementById('bokeh');if(!c)return;var x=c.getContext('2d'),W,H,P=[],dpr=Math.min(devicePixelRatio||1,2);
  function size(){W=c.width=innerWidth*dpr;H=c.height=innerHeight*dpr;c.style.width=innerWidth+'px';c.style.height=innerHeight+'px'}
  size();addEventListener('resize',size);
  var n=innerWidth<700?22:46;for(var i=0;i<n;i++)P.push({x:Math.random(),y:Math.random(),r:(1+Math.random()*3.2)*dpr,s:.00015+Math.random()*.0004,p:Math.random()*6.28,w:.4+Math.random()*1.2,h:Math.random()<.25?12:38});
  var vis=true;document.addEventListener('visibilitychange',function(){vis=!document.hidden;if(vis)requestAnimationFrame(draw)});
  function draw(t){if(!vis)return;x.clearRect(0,0,W,H);x.globalCompositeOperation='lighter';
    for(var i=0;i<P.length;i++){var p=P[i];p.y-=p.s;if(p.y<-.05){p.y=1.05;p.x=Math.random()}
      var px=(p.x+Math.sin(t*.0004*p.w+p.p)*.02)*W,py=p.y*H,a=.25+.25*Math.sin(t*.0016*p.w+p.p),R=p.r*5;
      var gr=x.createRadialGradient(px,py,0,px,py,R);gr.addColorStop(0,'hsla('+p.h+',100%,72%,'+a+')');gr.addColorStop(1,'hsla('+p.h+',100%,60%,0)');
      x.fillStyle=gr;x.beginPath();x.arc(px,py,R,0,6.28);x.fill()}
    requestAnimationFrame(draw)}
  requestAnimationFrame(draw);
})();
(function(){var t=document.querySelector('.top');if(!t)return;
  function f(){t.classList.toggle('solid',scrollY>24)}
  addEventListener('scroll',f,{passive:true});f();})();

// trailer: inline player + modal, language-aware
(function(){
  var d=document.documentElement,inl=document.getElementById('tvideo'),dlg=document.getElementById('tmodal');
  if(!inl)return;
  var box=inl.closest('.player'),big=box.querySelector('.bigplay'),mv=dlg&&dlg.querySelector('video');
  function want(v){return v.dataset[d.dataset.l]||v.dataset.fr}
  // swap the file for the current language; keeps position and play state once started
  function sync(v){var s=want(v);if(v.getAttribute('src')===s)return;
    var started=v.currentTime>0&&!v.ended,t=v.currentTime,playing=!v.paused;
    v.setAttribute('src',s);
    if(started){v.load();v.addEventListener('loadedmetadata',function(){try{v.currentTime=t}catch(e){}if(playing){var p=v.play();if(p&&p.catch)p.catch(function(){})}},{once:true})}}
  function play(v){var p=v.play();if(p&&p.catch)p.catch(function(){})}
  sync(inl);
  document.addEventListener('sc:lang',function(){sync(inl);if(mv&&dlg.open)sync(mv)});
  big.addEventListener('click',function(){play(inl);inl.focus()});
  inl.addEventListener('play',function(){box.classList.add('on')});
  inl.addEventListener('ended',function(){box.classList.remove('on')});
  var modal=dlg&&typeof dlg.showModal==='function';
  document.addEventListener('click',function(e){var b=e.target.closest('[data-trailer]');if(!b)return;
    if(!modal)return;                      // no <dialog>: the link scrolls to the inline player
    e.preventDefault();inl.pause();mv.setAttribute('src',want(mv));dlg.showModal();play(mv)});
  if(!dlg)return;
  dlg.addEventListener('click',function(e){if(e.target===dlg||e.target.closest('.x'))dlg.close()});
  dlg.addEventListener('close',function(){mv.pause();mv.removeAttribute('src');mv.load()});
})();
