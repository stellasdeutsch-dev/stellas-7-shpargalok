(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var G = !reduce && window.gsap && window.ScrollTrigger ? window.gsap : null;
  var phone = innerWidth <= 700;
  function $(s,r){ return (r||document).querySelector(s); }
  function $$(s,r){ return Array.prototype.slice.call((r||document).querySelectorAll(s)); }

  /* озвучка только по нажатию */
  var tts = 'speechSynthesis' in window, voice = null;
  if(!tts) document.documentElement.classList.add('no-tts');
  function pick(){ voice = speechSynthesis.getVoices().find(function(v){ return /^de/i.test(v.lang); }) || null; }
  if(tts){ pick(); speechSynthesis.onvoiceschanged = pick; }
  document.addEventListener('click', function(e){
    var b = e.target.closest('[data-say]'); if(!b || !tts) return;
    speechSynthesis.cancel(); $$('.say.on').forEach(function(x){ x.classList.remove('on'); });
    var u = new SpeechSynthesisUtterance(b.dataset.say); u.lang = 'de-DE'; u.rate = .88; if(voice) u.voice = voice;
    b.classList.add('on'); u.onend = u.onerror = function(){ b.classList.remove('on'); }; speechSynthesis.speak(u);
  });

  /* меню, полоса прогресса, шапка прячется при прокрутке вниз */
  var mn = $('.mn'), nav = $('#nav'), bar = $('#pbar'), last = 0;
  $$('a',mn).forEach(function(a){ a.addEventListener('click',function(){ mn.open = false; }); });
  function onScroll(){ var y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX(' + (h > 0 ? Math.min(1, y / h) : 0) + ')';
    if(Math.abs(y - last) > 6){ nav.classList.toggle('away', y > last && y > 260 && !mn.open); last = y; } }
  addEventListener('scroll', onScroll, {passive:true}); onScroll();

  /* видео гайдов: играют только на экране */
  if(!reduce && 'IntersectionObserver' in window) $$('video[data-src]').forEach(function(v){ v.muted = true;
    new IntersectionObserver(function(es){ es.forEach(function(en){
      if(en.isIntersecting){ if(!v.src) v.src = v.dataset.src; var p = v.play(); p && p.catch(function(){}); } else v.pause();
    }); },{threshold:.3}).observe(v); });

  if(!G) return;
  G.registerPlugin(ScrollTrigger); if(window.SplitText) G.registerPlugin(SplitText); if(window.MotionPathPlugin) G.registerPlugin(MotionPathPlugin);
  ScrollTrigger.config({ignoreMobileResize:true});
  function enter(el, fn, start){ if(typeof el === 'string') el = $(el); if(el) ScrollTrigger.create({trigger:el, start:start||'top 84%', once:true, onEnter:function(){ fn(el); }}); }
  function scrub(tr, a, b, n){ return {trigger:tr, start:a, end:b, scrub:n||.6}; }

  /* первый экран: слова заголовка, раздача карт, верхняя карта подпрыгивает по очереди */
  if(window.SplitText){ var sp = new SplitText('.h1',{type:'words'}); G.from(sp.words,{yPercent:70,rotation:5,duration:.8,ease:'back.out(1.9)',stagger:.09}); }
  var cards = $$('#fan li');
  G.fromTo(cards,{rotation:0,y:150},{rotation:function(i){ return (i-3)*(phone?6:9); },y:0,duration:.9,ease:'back.out(1.3)',stagger:.07,delay:.25,onComplete:function(){
    var t = G.timeline({repeat:-1,repeatDelay:.5,scrollTrigger:{trigger:'#fan',start:'top bottom',end:'bottom top',toggleActions:'play pause resume pause'}});
    cards.forEach(function(c){ t.to(c,{y:-20,duration:.3,ease:'power2.out'}).to(c,{y:0,duration:.45,ease:'bounce.out'},'>.25'); });
  }});

  /* заголовки по словам; немецкое “но” вычеркивается за прокруткой */
  if(window.SplitText) $$('.h2:not(.nosplit):not(.bt)').forEach(function(h){ var s = new SplitText(h,{type:'words'}); G.from(s.words,{yPercent:45,rotation:4,duration:.7,ease:'back.out(1.9)',stagger:.05,scrollTrigger:{trigger:h,start:'top 92%',once:true}}); });
  $$('.bt .bw').forEach(function(w){ G.fromTo(w,{rotation:-9,scale:.8},{rotation:0,scale:1,duration:.7,ease:'elastic.out(1,.5)',scrollTrigger:{trigger:w,start:'top 92%',once:true}});
    G.fromTo(w,{'--cut':0},{'--cut':1,ease:'none',scrollTrigger:scrub(w,'top 58%','top 30%')}); });

  /* семь таблиц: у каждой свое движение */
  enter('#s1',function(el){ G.fromTo($$('u',el),{x:-30},{x:0,duration:.6,ease:'back.out(2)',stagger:.1}); G.fromTo($$('li>b',el),{x:40},{x:0,duration:.6,ease:'back.out(2)',stagger:.1}); G.fromTo($$('li>.ic',el),{rotation:-120,scale:.3},{rotation:0,scale:1,duration:.7,stagger:.1,delay:.2}); });
  ['#s2','#s3'].forEach(function(q){ $$(q+' li').forEach(function(li){ G.fromTo($('s',li),{'--cut':0},{'--cut':1,ease:'none',scrollTrigger:scrub(li,'top 88%','top 66%')}); G.fromTo($('p b',li),{x:34},{x:0,ease:'none',scrollTrigger:scrub(li,'top 94%','top 70%')}); }); });
  enter('#s4',function(el){ var i = $$('i>.ic',el).slice(1); G.fromTo(i[0],{x:-30},{x:0,duration:.8,ease:'power3.out'}); G.fromTo(i[1],{rotationY:-80,transformOrigin:'0% 50%'},{rotationY:0,duration:.9,ease:'back.out(2)',delay:.1}); G.fromTo(i[2],{y:-24},{y:0,duration:.6,ease:'bounce.out',delay:.25}); });
  enter('#s5',function(el){ G.fromTo($$('p b',el),{rotation:-14,scale:.7,display:'inline-block',transformOrigin:'0% 100%'},{rotation:0,scale:1,duration:.7,ease:'elastic.out(1,.5)',stagger:.12}); });
  enter('#s6',function(el){ G.fromTo($('.hub>b',el),{scale:.7},{scale:1,duration:.7,ease:'elastic.out(1,.45)'}); G.fromTo($$('li',el),{x:-56,scale:.86},{x:0,scale:1,duration:.6,ease:'back.out(1.8)',stagger:.1,delay:.12}); });
  enter('#s7',function(el){ G.fromTo($$('u',el),{x:54,rotation:16},{x:0,rotation:0,duration:.5,ease:'power4.in',stagger:.14}); G.fromTo($$('li p b',el),{x:0},{keyframes:{x:[0,-5,0]},duration:.25,stagger:.14,delay:.48}); });

  /* мостик: буквы aber и шары собираются за прокруткой */
  var L = $$('#balls span'), O = $$('#balls img'), wide = innerWidth > 1020;
  G.set(L,{translate:'none',xPercent:-50,yPercent:-50});
  var tl = G.timeline({scrollTrigger: wide ? {trigger:'#platform',start:'top top',end:'+=70%',pin:'.dstick',scrub:.6,anticipatePin:1} : scrub('#platform','top 92%','top 22%')});
  var k = phone ? .45 : 1;
  tl.fromTo(O,{scale:.3,y:function(i){ return [60,-120,0][i]*k; }},{scale:1,y:0,duration:1,stagger:.06},0)
    .fromTo(L,{x:function(i){ return [-300,300,-300,300][i]*k; },y:function(i){ return [-160,-160,60,60][i]*k; },rotation:function(i){ return [-70,60,50,-60][i]; },scale:.5},{x:0,y:0,rotation:0,scale:1,duration:1.1,ease:'power3.out',stagger:.08},.1)
    .fromTo('.glh2.l',{xPercent:-80},{xPercent:0,duration:.8},.6).fromTo('.glh2.r',{xPercent:80},{xPercent:0,duration:.8},.6);
  enter('#six',function(el){ G.fromTo($$('li',el),{y:-50,rotation:function(i){ return i%2 ? 18 : -18; }},{y:0,rotation:0,duration:.8,ease:'bounce.out',stagger:.09,clearProps:'transform'}); },'top 96%');

  /* автобус едет за прокруткой, фраза собирается по слову */
  var toks = $$('#bus .tok'), road = $('#bus .road'), bus = $('#bus .busv');
  var bt = G.timeline({scrollTrigger:scrub('#bus','top 86%','top 24%')});
  bt.fromTo(bus,{x:function(){ return -bus.getBoundingClientRect().width - road.offsetWidth*.3; }},{x:0,duration:1,ease:'power1.out'},0)
    .fromTo('#bus .whl',{rotation:-720,svgOrigin:function(i){ return i ? '168 84' : '52 84'; }},{rotation:0,svgOrigin:function(i){ return i ? '168 84' : '52 84'; },duration:1,ease:'power1.out'},0)
    .fromTo(toks,{y:function(i){ return [-70,60,-60,70][i]; },rotation:function(i){ return [-16,12,-10,14][i]; },scale:.7},{y:0,rotation:0,scale:1,duration:.4,ease:'back.out(1.6)',stagger:.17},.08);
  enter('.path4',function(el){ G.fromTo($$('i',el),{scale:.3,rotation:-40},{scale:1,rotation:0,duration:.6,ease:'back.out(2.4)',stagger:.16,clearProps:'transform'}); });

  /* мокапы: въезд и параллакс */
  $$('.mock').forEach(function(m){ var x = +(m.dataset.mx||0)*(phone?.5:1), y = +(m.dataset.my||0);
    G.fromTo(m,{x:x,y:y||30,rotation:x?x/16:0},{x:0,y:0,rotation:0,ease:'none',scrollTrigger:scrub(m,'top 98%','top 48%')}); });

  /* карточки уходят под низ стопки, пока кипит чайник */
  var deck = $$('#fls .fl'), rot = [7,-5,0];
  function lay(){ deck.forEach(function(c,i){ G.to(c,{rotation:rot[i],x:0,y:0,duration:.35}); c.style.zIndex = i; }); }
  var ft = G.timeline({repeat:-1,repeatDelay:1.1,scrollTrigger:{trigger:'#kett',start:'top bottom',end:'bottom top',toggleActions:'play pause resume pause'}});
  ft.to({}, {duration:.6,onComplete:function(){ var c = deck[2]; G.to(c,{x:phone?46:170,y:phone?-60:0,rotation:phone?10:16,duration:.35,ease:'power2.in',onComplete:function(){ deck.unshift(deck.pop()); lay(); }}); }});
  G.fromTo('.kt',{rotation:-1.5},{rotation:1.5,transformOrigin:'50% 100%',duration:.14,yoyo:true,repeat:-1,repeatDelay:.05});

  /* мяч катится по маршруту A0, A1, A2 */
  var path = $('#trk'), tb = $('#tball'), tr = $('#track'), done = $('#trk2'), len = path.getTotalLength();
  function ball(p){ var q = path.getPointAtLength(len*p); G.set(tb,{left:q.x/10+'%',top:q.y/1.3+'%',x:-28,y:-28,rotation:p*900}); done.style.clipPath = 'inset(-10% '+(100-q.x/10)+'% -10% 0)'; }
  var o = {p:0}; ball(0);
  G.to(o,{p:1,ease:'none',onUpdate:function(){ ball(o.p); },scrollTrigger:scrub(tr,'top 84%',phone?'top 12%':'top 22%')});
  G.fromTo(phone?'.km':'.kw',{rotationX:24,transformPerspective:1200,transformOrigin:'50% 100%'},{rotationX:0,ease:'none',scrollTrigger:scrub('.karta','top 96%','top 46%')});

  /* гайды расходятся от главного телефона */
  if(!phone){ G.fromTo('.gd:nth-child(2)',{xPercent:70,rotation:10},{xPercent:0,rotation:0,ease:'none',scrollTrigger:scrub('.gds','top 92%','top 34%')}); G.fromTo('.gd:nth-child(3)',{xPercent:-70,rotation:-10},{xPercent:0,rotation:0,ease:'none',scrollTrigger:scrub('.gds','top 92%','top 34%')}); }
  else $$('.gd').forEach(function(g,i){ G.fromTo(g,{rotation:[0,-8,8][i],scale:.88},{rotation:0,scale:1,ease:'none',scrollTrigger:scrub(g,'top 98%','top 62%')}); });

  /* ступеньки растут по очереди */
  enter('#lad',function(el){ G.fromTo(el.children,{scaleY:.15},{scaleY:1,duration:.7,ease:'back.out(1.7)',stagger:.1}); G.fromTo($$('b',el),{y:-40},{y:0,duration:.6,ease:'bounce.out',stagger:.1,delay:.15}); });
  ScrollTrigger.batch('[data-rv]',{start:'top 93%',once:true,onEnter:function(b){ G.fromTo(b,{y:40,scale:.96},{y:0,scale:1,duration:.7,ease:'back.out(1.5)',stagger:.09,clearProps:'transform'}); }});
  $$('[data-tilt]').forEach(function(r){ var d = +r.dataset.tilt; G.fromTo(r,{rotation:d*1.6,x:phone?d*5:d*-16},{rotation:0,x:0,ease:'none',scrollTrigger:scrub(r,'top 98%','top 58%')}); });
  enter('#once',function(el){ var s = $$('span',el); G.fromTo($('.ic',s[0]),{rotation:0},{rotation:-360,duration:1,ease:'power2.inOut'}); G.fromTo(s[1],{scale:.4},{scale:1,duration:.8,ease:'elastic.out(1,.5)',delay:.5}); });
  $$('.count').forEach(function(c){ var v = {n:0}, to = +c.dataset.to; G.to(v,{n:to,duration:1.4,ease:'power2.out',scrollTrigger:{trigger:c,start:'top 94%',once:true},onUpdate:function(){ c.textContent = Math.round(v.n) + c.dataset.s; }}); });

  /* финал: aber вычеркивается, und встает на его место */
  var ft2 = G.timeline({scrollTrigger:scrub('#fin','top 84%','top 40%')});
  ft2.fromTo('#fin s',{'--cut':0,rotation:0},{'--cut':1,rotation:-6,duration:.5}).fromTo('#fin b',{yPercent:-60,rotation:24,scale:.6},{yPercent:0,rotation:0,scale:1,duration:.6,ease:'back.out(1.7)'},.35);

  /* фон образца */
  $$('.gl[data-y]').forEach(function(g){ G.to(g,{y:+g.dataset.y,rotation:+g.dataset.r,ease:'none',scrollTrigger:scrub(g.closest('section'),'top bottom','bottom top',1)}); });
  $$('.ghost').forEach(function(g,i){ G.fromTo(g,{x:i%2?60:-60},{x:i%2?-60:60,ease:'none',scrollTrigger:scrub(g.closest('section'),'top bottom','bottom top',1)}); });
  G.fromTo('.drape',{yPercent:48},{yPercent:0,ease:'none',scrollTrigger:{trigger:'#final',start:'top 80%',end:'bottom bottom',scrub:1}});

  if(matchMedia('(hover:hover) and (pointer:fine)').matches){
    addEventListener('pointermove',function(e){ G.to('.glh',{x:(e.clientX/innerWidth-.5)*26,y:(e.clientY/innerHeight-.5)*18,duration:.7,overwrite:'auto'}); },{passive:true});
  }
  addEventListener('load',function(){ ScrollTrigger.refresh(); });
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ ScrollTrigger.refresh(); });
})();
