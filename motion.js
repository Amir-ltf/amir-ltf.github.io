(() => {
  const tree = document.querySelector('.tree');
  const branches = tree.querySelector('.branches');
  const logos = [...tree.querySelectorAll('a')];
  const positions = [[22,61,79],[78,61,68],[22,40,87],[78,40,68],[26,20,73],[74,20,55],[50,6,56]];
  const clamp = value => Math.max(0, Math.min(1,value));
  const ease = x => x*x*(3-2*x);
  function branch(width) {
    const path = document.createElementNS(branches.namespaceURI,'path');
    path.setAttribute('fill','none');
    path.setAttribute('stroke','#66ffce');
    path.setAttribute('stroke-width',width);
    path.setAttribute('stroke-linecap','round');
    path.setAttribute('pathLength','1');
    path.style.strokeDasharray = '1';
    branches.append(path);
    return path;
  }
  const trunk = branch(2);
  const links = logos.map((logo,index) => ({
    logo,
    path: index === 6 ? trunk : branch(1.6)
  }));

  // End each branch below the actual caption, even if it wraps.
  function layoutTree() {
    const width = tree.clientWidth;
    const height = tree.clientHeight;
    const center = width/2;
    const base = height*.85 - tree.querySelector('.root').offsetHeight/2 - 7;
    branches.setAttribute('viewBox', '0 0 '+width+' '+height);
    links.forEach(({logo},i) => {
      const [x,y,size] = positions[i];
      const narrowX = i%2 ? 78 : 22;
      logo.style.left = (width<530 && i<6 ? narrowX : x)+'%';
      logo.style.top = y+'%';
      logo.style.setProperty('--width',size+'%');
    });
    const endpoints = logos.map(logo => ({
      x:logo.offsetLeft,
      y:logo.offsetTop+logo.offsetHeight/2+2
    }));
    const crown = endpoints[6].y;
    trunk.setAttribute('d',`M${center} ${base} V${crown}`);
    links.slice(0,6).forEach((link,i) => {
      const {x,y} = endpoints[i];
      const pair = Math.floor(i/2)*2;
      const fork = Math.min(base-8, Math.max(endpoints[pair].y,endpoints[pair+1].y)+height*.105);
      const bend = (fork-y)*.96;
      link.start = (base-fork)/(base-crown);
      link.path.setAttribute('d',`M${center} ${fork} C${center} ${fork-bend}, ${x} ${y+bend}, ${x} ${y}`);
    });
  }

  function drawTree(growth) {
    const rise = clamp(growth/.74);
    trunk.style.strokeDashoffset = 1-rise;
    for(const {logo,path,start} of links) {
      const t = path===trunk ? rise : clamp((growth-start*.74)/.29);
      if(path!==trunk) path.style.strokeDashoffset = 1-ease(t);
      const reveal = ease(clamp((t-.45)/.55));
      logo.style.opacity = .16+.84*reveal;
      logo.style.transform = 'translateY('+((1-reveal)*12)+'px) scale('+(.9+.1*reveal)+')';
    }
  }

  function enableTilt(zone,item,angle) {
    function reset() {
      zone.classList.remove('tracking');
      for(const key of ['--pitch','--yaw','--light-x','--light-y']) item.style.removeProperty(key);
    }
    zone.addEventListener('pointermove',event => {
      if(event.pointerType==='touch'||document.documentElement.classList.contains('still')) return;
      const box = zone.getBoundingClientRect();
      const x = clamp((event.clientX-box.left)/box.width);
      const y = clamp((event.clientY-box.top)/box.height);
      zone.classList.add('tracking');
      item.style.setProperty('--pitch',(0.5-y)*angle+'deg');
      item.style.setProperty('--yaw',(x-0.5)*angle+'deg');
      item.style.setProperty('--light-x',x*100+'%');
      item.style.setProperty('--light-y',y*100+'%');
    });
    zone.addEventListener('pointerleave',reset);
    zone.addEventListener('pointercancel',reset);
    document.querySelector('#motion').addEventListener('click',reset);
  }
  enableTilt(document.querySelector('.shipment'),document.querySelector('.parcel'),32);
  enableTilt(document.querySelector('.tilt-zone'),document.querySelector('.model'),42);

  const steps = [...document.querySelectorAll('[data-step]')];
  const panels = [...document.querySelectorAll('.explanation p')];
  const model = document.querySelector('.model');
  function select(index) {
    steps.forEach((btn,i) => {
      btn.setAttribute('aria-pressed',String(i===index));
      panels[i].hidden = i!==index;
    });
    model.style.setProperty('--turn',[-25,27,-18,32,-32,15][index]+'deg');
    model.style.setProperty('--tilt',[30,17,-16,32,14,26][index]+'deg');
    model.querySelector('.symbol').textContent = ['SKU ?','⌕  /  Cart','</>','Odoo','360 px','● Live'][index];
  }
  steps.forEach((btn,i) => btn.onclick = () => select(i));
  select(0);

  const stage = document.querySelector('.stage');
  const journey = document.querySelector('.journey');
  const fallback = document.querySelector('.fallback');
  const skills = [...document.querySelectorAll('.skills span')];
  const parcels = skills.map(item => item.cloneNode(true));
  document.querySelector('.load').append(...parcels.slice().reverse());
  let paintCart;
  let queued = false, current, previousTime;
  function paint() {
    queued = false;
    const still = document.documentElement.classList.contains('still');
    const bounds = tree.getBoundingClientRect();
    const distance = tree.parentElement.offsetHeight-bounds.height;
    const growth = distance>5
      ? (.5*(innerHeight-bounds.height)-tree.parentElement.getBoundingClientRect().top)/distance+.12
      : (innerHeight-bounds.top)/(Math.min(innerHeight,bounds.height)*.92);
    drawTree(still || tree.contains(document.activeElement) ? 1 : growth);
    const row = journey.getBoundingClientRect();
    const target = still ? .72 : clamp(-row.top / Math.max(1,row.height-stage.offsetHeight));
    const now=performance.now();
    const dt=Math.min(48,now-previousTime);
    previousTime=now;
    if(still || current==null || row.top>innerHeight || row.bottom<0 || Math.abs(target-current)<.00015) current=target;
    else {
      current+=(target-current)*(1-Math.exp(-dt/86));
      schedule();
    }
    const progress=current;
    const enter = ease(clamp(progress/.21));
    const exit = ease(clamp((progress-.74)/.23));
    const travel = enter+exit-1;
    const revealTitle = still ? 1 : ease(clamp((progress-.76)/.17));
    const title = stage.querySelector('h2');
    title.style.opacity = revealTitle;
    title.style.transform = 'translateZ('+(-260*(1-revealTitle))+'px)';
    stage.style.setProperty('--road',progress*280+'px');
    const drops = skills.map((skill,i) => {
      const t = clamp((progress-.18-i*.12)/.16);
      skill.style.opacity = still ? 1 : .45+.55*t;
      skill.style.transform = 'translateY('+(-9*Math.sin(t*Math.PI))+'px)';
      return t;
    });
    if (row.top>innerHeight || row.bottom<0) return;
    if (paintCart) paintCart(travel,drops,progress,still);
    else {
      fallback.style.transform = 'translateX('+travel*innerWidth+'px)';
      parcels.forEach((box,i) => {
        box.style.opacity = clamp(drops[i]*6);
        box.style.transform = 'translateY('+((drops[i]**2-1)*innerHeight)+'px)';
      });
    }
  }
  function schedule() {
    if (!queued) requestAnimationFrame(paint);
    queued = true;
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  tree.addEventListener('focusin',schedule);
  tree.addEventListener('focusout',schedule);
  const treeObserver = new ResizeObserver(() => {
    layoutTree();
    schedule();
  });
  [tree,tree.querySelector('.root'),...logos].forEach(node=>treeObserver.observe(node));
  layoutTree();
  new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  paint();
  if (location.protocol!=='file:') {
    import('./trolley.js?v=14').then(module => {
      paintCart = module.buildCart(document.querySelector('.render'),skills.map(s=>s.textContent));
      fallback.hidden = true;
      schedule();
    }).catch(() => { fallback.hidden = false; });
  }
})();
