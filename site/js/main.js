/* ============ REVEAL ON SCROLL (Apple-style) ============ */
(function(){
  const items = document.querySelectorAll('.reveal');
  // стаггер внутри одного родителя
  const groups = new Map();
  items.forEach(el=>{
    const p = el.parentElement;
    if(!groups.has(p)) groups.set(p,0);
    const i = groups.get(p); groups.set(p,i+1);
    el.style.transitionDelay = Math.min(i*80,400)+'ms';
  });
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target);} });
  },{threshold:0.12, rootMargin:'0px 0px -8% 0px'});
  items.forEach(el=>io.observe(el));
})();

/* ============ NAV: scrolled + active link + burger ============ */
(function(){
  const nav = document.getElementById('nav');
  const links = document.querySelectorAll('.nav-pill a');
  const sections = [...links].map(a=>document.querySelector(a.getAttribute('href'))).filter(Boolean);
  function onScroll(){
    nav.classList.toggle('scrolled', window.scrollY>30);
    let cur = sections[0];
    sections.forEach(s=>{ if(s.getBoundingClientRect().top <= 140) cur = s; });
    links.forEach(a=>a.classList.toggle('active', a.getAttribute('href')==='#'+(cur&&cur.id)));
  }
  window.addEventListener('scroll', onScroll, {passive:true}); onScroll();

  const burger = document.querySelector('.nav-burger');
  const pill = document.querySelector('.nav-pill');
  burger && burger.addEventListener('click', ()=>{
    const open = pill.style.display==='flex';
    pill.style.display = open?'none':'flex';
    pill.style.position='absolute'; pill.style.top='64px'; pill.style.left='12px'; pill.style.right='12px';
    pill.style.flexDirection='column'; pill.style.background='rgba(9,15,26,.95)';
  });
  pill && pill.addEventListener('click', e=>{ if(e.target.tagName==='A' && window.innerWidth<=640){ pill.style.display='none'; }});
})();

/* ============ HERO BG PARALLAX (scroll) ============ */
(function(){
  const bg = document.querySelector('.hero-bg');
  if(!bg) return;
  window.addEventListener('scroll', ()=>{
    const y = window.scrollY;
    if(y<900) bg.style.transform = `scale(1.08) translateY(${y*0.18}px)`;
  }, {passive:true});
})();

/* ============ FLOAT CARDS: idle float + mouse parallax ============ */
(function(){
  const cards = [...document.querySelectorAll('.float-card')];
  if(!cards.length) return;
  const isTouch = matchMedia('(hover:none)').matches;
  let mx=0, my=0;
  if(!isTouch){
    window.addEventListener('mousemove', e=>{
      mx = (e.clientX/window.innerWidth - .5)*2;
      my = (e.clientY/window.innerHeight - .5)*2;
    });
  }
  const meta = cards.map((c,i)=>({depth:parseFloat(c.dataset.float||'.4'), phase:i*1.7}));
  function loop(t){
    const sec = t/1000;
    cards.forEach((c,i)=>{
      const m = meta[i];
      const fx = isTouch?0:mx*m.depth*16;
      const fy = (isTouch?0:my*m.depth*16) + Math.sin(sec*0.8 + m.phase)*7*m.depth;
      c.style.transform = `translate3d(${fx.toFixed(2)}px, ${fy.toFixed(2)}px, 0)`;
    });
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

/* ============ STAT COUNTERS ============ */
(function(){
  const nums = document.querySelectorAll('.stat-num');
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{
      if(!e.isIntersecting) return;
      const el = e.target, target = +el.dataset.count, suf = el.dataset.suffix||'';
      const dur=1400, t0=performance.now();
      function tick(now){
        const p = Math.min((now-t0)/dur,1);
        const eased = 1-Math.pow(1-p,3);
        el.textContent = Math.round(target*eased)+suf;
        if(p<1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick); io.unobserve(el);
    });
  },{threshold:.5});
  nums.forEach(n=>io.observe(n));
})();

/* ============ QUIZ ============ */
(function(){
  const quiz = document.querySelector('.quiz'); if(!quiz) return;
  const steps = quiz.querySelectorAll('.quiz-step');
  const bar = quiz.querySelector('.quiz-bar');
  const back = quiz.querySelector('.quiz-back');
  const count = quiz.querySelector('.quiz-count');
  const total = steps.length-1; // последний — форма
  let cur = 0;
  function show(n){
    steps.forEach((s,i)=>s.classList.toggle('active', i===n));
    cur = n;
    bar.style.width = Math.min(((n+1)/(total+1))*100,100)+'%';
    back.disabled = n===0;
    count.textContent = n<total ? `Шаг ${n+1} из ${total}` : 'Последний шаг';
  }
  quiz.querySelectorAll('.quiz-step .opts').forEach(opts=>{
    opts.addEventListener('click', e=>{
      if(e.target.tagName!=='BUTTON') return;
      [...opts.children].forEach(b=>b.classList.remove('sel'));
      e.target.classList.add('sel');
      setTimeout(()=>{ if(cur<steps.length-1) show(cur+1); }, 260);
    });
  });
  back.addEventListener('click', ()=>{ if(cur>0) show(cur-1); });
  show(0);

  // демо-обработка форм
  document.querySelectorAll('form').forEach(f=>{
    f.addEventListener('submit', ()=>{
      const btn = f.querySelector('button[type=submit]');
      if(btn){ const old=btn.textContent; btn.textContent='Заявка отправлена ✓';
        btn.style.filter='brightness(.95)'; setTimeout(()=>btn.textContent=old,2600); }
    });
  });
})();

/* ============ BEFORE / AFTER SLIDER ============ */
(function(){
  const ba = document.getElementById('ba'); if(!ba) return;
  const wrap = ba.querySelector('.ba-before-wrap');
  const handle = ba.querySelector('.ba-handle');
  const beforeImg = ba.querySelector('.ba-before');
  function setW(){ beforeImg.style.width = ba.clientWidth+'px'; }
  setW(); window.addEventListener('resize', setW);
  let active=false;
  function move(clientX){
    const r = ba.getBoundingClientRect();
    let p = (clientX-r.left)/r.width; p=Math.max(0,Math.min(1,p));
    wrap.style.width=(p*100)+'%'; handle.style.left=(p*100)+'%';
  }
  const down=e=>{active=true; move((e.touches?e.touches[0]:e).clientX);};
  const mv=e=>{ if(active) move((e.touches?e.touches[0]:e).clientX); };
  const up=()=>active=false;
  ba.addEventListener('mousedown',down); window.addEventListener('mousemove',mv); window.addEventListener('mouseup',up);
  ba.addEventListener('touchstart',down,{passive:true}); window.addEventListener('touchmove',mv,{passive:true}); window.addEventListener('touchend',up);
  // лёгкое авто-демо при первом появлении
  const io=new IntersectionObserver(es=>{es.forEach(e=>{ if(e.isIntersecting){
    let p=0.5,dir=1,n=0; const id=setInterval(()=>{ p+=dir*0.012; if(p>0.66){dir=-1} if(p<0.34){dir=1}
      wrap.style.width=(p*100)+'%'; handle.style.left=(p*100)+'%'; if(++n>120)clearInterval(id); },16);
    io.disconnect(); }});},{threshold:.5});
  io.observe(ba);
})();

/* ============ FAQ ACCORDION ============ */
(function(){
  document.querySelectorAll('.faq-item').forEach(item=>{
    const q=item.querySelector('.faq-q'), a=item.querySelector('.faq-a');
    q.addEventListener('click', ()=>{
      const open=item.classList.contains('open');
      document.querySelectorAll('.faq-item.open').forEach(o=>{o.classList.remove('open');o.querySelector('.faq-a').style.maxHeight=null;});
      if(!open){ item.classList.add('open'); a.style.maxHeight=a.scrollHeight+'px'; }
    });
  });
})();
