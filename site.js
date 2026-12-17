const $ = selector => document.querySelector(selector);
const printButton = $('#print-resume');
if (printButton) {
  printButton.hidden = false;
  printButton.onclick = () => window.print();
} else {
  startStudio();

}

function startStudio() {
  const canvas = $('canvas');
  canvas.width = 1536;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const stars = [[49,75],[390,84],[491,54],[371,337],[317,277],[1085,47],[1203,84],[1272,187],[1308,129],[1378,55],[1464,187],[1457,34]];
  const motion = $('#motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let active = !preference.matches;
  try {
    const saved = localStorage.getItem('studio-motion');
    if (saved) active = saved === 'on';
  } catch {}
  let timer;
  let frame = 0;
  let awakeUntil = 0;
  const rect = (x,y,w,h,color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x,y,w,h);
  };
  function shine(x,y,strength) {
    ctx.save();
    ctx.globalAlpha = strength;
    ctx.shadowColor = '#2cfff0';
    ctx.shadowBlur = 28;
    rect(x-6,y-23,12,46,'#b4fff5');
    rect(x-23,y-6,46,12,'#dcfff4');
    ctx.restore();
  }
  function draw() {
    frame++;
    ctx.clearRect(0,0,1536,1024);
    stars.forEach(([x,y],i) => shine(x,y,Math.pow((1+Math.sin(frame*.17+i*11))/2,4)));
    for(let i=0;i<10;i++) {
      const col = (frame+i)%10;
      rect(730+col*13,915,13,9,'rgba(63,255,231,'+(i/10)+')');
    }
    // Draw discrete eyelid and fingertip sprites in the scene's pixel grid.
    if(frame%51<2 || frame%133===0) {
      for(const x of [616,858]) {
        rect(x,405,54,86,'#ffa368');
        rect(x,456,54,14,'#170f18');
        rect(x+10,447,34,10,'#170f18');
      }
    }
    if(frame%64<52) {
      const x = [574,903,617,946,659,859][Math.floor(frame/2)%6];
      rect(x,867,24,29,'#fa9b56');
      rect(x,893,24,7,'#ad502e');
      rect(x-3,902,29,8,'#ceffcf');
    }
    const alert = frame%94>67 || performance.now()<awakeUntil;
    if(alert) {
      for(const [x,y] of [[1128,785],[1226,797]]) {
        rect(x-2,y-2,52,30,'#ffb449');
        rect(x+12,y-4,24,36,'#1d0e0a');
        rect(x+13,y,9,10,'#fff');
      }
      rect(1410,805,42,55,'#1a0e0d');
      rect(1420,807,25,48,'#fa7f17');
      rect(1410,780,42,39,'#1a0e0d');
      rect(1419,784,26,34,'#fff0c1');
    }
    if(frame%94>60 || alert) {
      const y = 663 - frame%26*4;
      const heart = ['0110110','1111111','1111111','0111110','0011100','0001000'];
      heart.forEach((row,j) => [...row].forEach((v,i) => {
        if(v==='1') rect(1230+i*10,y+j*10,10,10,'#ff896c');
      }));
    }
    const streak = frame%114;
    if(streak<14) {
      for(let i=0;i<8;i++) rect(1480-streak*22+i*12,32+streak*14-i*7,12,8,'rgba(167,255,255,'+(1-i/8)+')');
    }
  }
  function synchronize() {
    clearInterval(timer);
    document.documentElement.classList.toggle('still',!active);
    motion.textContent = active ? 'Ⅱ' : '▶';
    motion.title = active ? 'Pause animation' : 'Play animation';
    motion.setAttribute('aria-label',motion.title);
    if(active && !document.hidden) timer = setInterval(draw,80);
    else ctx.clearRect(0,0,1536,1024);
  }
  motion.onclick = () => {
    active = !active;
    try { localStorage.setItem('studio-motion',active?'on':'off'); } catch {}
    synchronize();
  };
  document.addEventListener('visibilitychange',synchronize);
  const wake = () => { awakeUntil = performance.now()+1800; };
  canvas.onpointerdown = wake;

  const chapters = [...document.querySelectorAll('#about,#work,#process,.journey,#contact')];
  let lastScroll = scrollY;
  let lastBuzz = 0;
  let scheduled = false;
  function followScroll() {
    scheduled = false;
    const distance = document.documentElement.scrollHeight - innerHeight;
    document.documentElement.style.setProperty('--progress',scrollY / Math.max(distance,1));
    const threshold = innerHeight * .45;
    const passedChapter = chapters.some(section => {
      const top = section.getBoundingClientRect().top;
      return top <= threshold && top + scrollY - lastScroll > threshold;
    });
    if (active && passedChapter && performance.now()-lastBuzz>650 &&
        matchMedia('(pointer:coarse)').matches && navigator.userActivation?.hasBeenActive) {
      navigator.vibrate?.(12);
      lastBuzz = performance.now();
    }
    lastScroll = scrollY;
  }
  window.addEventListener('scroll', () => {
    if (!scheduled) requestAnimationFrame(followScroll);
    scheduled = true;
  }, {passive:true});
  const observer = new IntersectionObserver(entries => {
    for(const entry of entries) {
      if(!entry.isIntersecting) continue;
      entry.target.classList.add('enter');
      observer.unobserve(entry.target);
    }
  });
  document.querySelectorAll('.split,.project,.method,footer').forEach(node => observer.observe(node));
  synchronize();
}

