import * as T from './assets/three.js';

export function buildCart(host,labels) {
  const renderer = new T.WebGLRenderer({alpha:true,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
  host.append(renderer.domElement);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-5,5,5,-5,.1,80);
  camera.position.set(0,0,20);
  const chassis = new T.Group(), cart = new T.Group();
  scene.add(chassis); chassis.add(cart);
  scene.add(new T.HemisphereLight(0xeeffff,0x296784,1.85));
  function light(color,power,x,y,z) {
    const source = new T.DirectionalLight(color,power);
    source.position.set(x,y,z);
    scene.add(source);
  }
  light(0xffffff,2,4,9,7);
  light(0x43ffdc,4,-3,2,-4);
  const metal = new T.MeshStandardMaterial({color:0x9beae4,metalness:.48,roughness:.26});
  const rubber = new T.MeshStandardMaterial({color:0x142434});
  const mint = new T.MeshStandardMaterial({color:0x52ffbf,emissive:0x087d65});
  const orange = new T.MeshStandardMaterial({color:0xff8646});
  function mesh(parent,geometry,material,x,y,z) {
    const item = new T.Mesh(geometry,material);
    item.position.set(x,y,z);
    parent.add(item);
    return item;
  }
  function bar(a,b,r=.028,material=metal,parent=cart) {
    const start = new T.Vector3(...a);
    const end = new T.Vector3(...b);
    const middle = start.clone().lerp(end,.5);
    const rod = mesh(parent,new T.CylinderGeometry(r,r,start.distanceTo(end),10),material,...middle.toArray());
    rod.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());
  }
  const wheels = [];
  for(const z of [-.9,.9]) {
    bar([-2.8,1.55,z],[-2.35,1.55,z],.085,orange);
    bar([-2.35,1.55,z],[-1.54,-1.45,z],.068);
    bar([-1.54,-1.45,z],[2,-1.45,z],.073);
    bar([-1.72,-.78,z],[2,-1.45,z],.05);
    for(const x of [-1.4,1.76]) {
      const wheel = new T.Group();
      chassis.add(wheel);
      bar([x,-1.43,z],[x,-1.84,z],.086,metal,chassis);
      wheel.position.set(x,-1.84,z);
      wheels.push(wheel);
      mesh(wheel,new T.TorusGeometry(.302,.112,12,48),rubber,0,0,0);
      mesh(wheel,new T.TorusGeometry(.244,.032,8,40),mint,0,0,.088);
      mesh(wheel,new T.CylinderGeometry(.085,.085,.28,20),orange,0,0,0).rotation.x=Math.PI/2;
      for(let j=0;j<3;j++) {
        const angle=j*Math.PI*2/3;
        bar([0,0,.095],[.24*Math.sin(angle),.24*Math.cos(angle),.095],.035,j?metal:orange,wheel);
      }
      mesh(wheel,new T.TorusGeometry(.316,.038,8,12,.94),orange,0,0,.108).rotation.z=1.1;
      mesh(wheel,new T.TorusGeometry(.316,.019,8,8,.35),mint,0,0,.108).rotation.z=2.24;
    }
    for(let i=0;i<=14;i++) {
      if(z>0 && i!==0 && i!==14) continue;
      const t = i/14;
      bar([-1.7+t*3.48,-.78,z],[-2.2+t*4.58,1.34,z],.021);
    }
    for(let i=0;i<=4;i++) {
      const t = i/4;
      const left = -1.7-.5*t;
      const right = 1.78+.6*t;
      const y = -.78+2.12*t;
      if(z<0 || i===0 || i===4) bar([left,y,z],[right,y,z],i===4?.063:.027,i===4?mint:metal);
      if(z>0) for(const x of [left,right]) bar([x,y,-z],[x,y,z],.034,i===4?mint:metal);
    }
  }
  bar([-2.8,1.55,-.94],[-2.8,1.55,.94],.14,orange);
  for(let i=-3;i<=3;i++) {
    for(const edge of [-1,1]) bar([(edge<0?-1.7:1.78),-.78,i*.22],[(edge<0?-2.2:2.38),1.34,i*.22],.025);
  }
  // Open front with a low retaining rail so lettering stays clear.
  bar([-1.76,-.57,.9],[1.85,-.57,.9],.03);
  function print(width,height,draw) {
    const canvas=document.createElement('canvas');
    canvas.width=width; canvas.height=height;
    draw(canvas.getContext('2d'));
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
    return new T.MeshBasicMaterial({map});
  }
  const shade=print(256,256,c=>{
    const g=c.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'#000814ee'); g.addColorStop(1,'#00081400');
    c.fillStyle=g; c.fillRect(0,0,256,256);
  });
  shade.transparent=true; shade.depthWrite=false;
  mesh(chassis,new T.PlaneGeometry(7,4.4),shade,0,-2.26,0).rotation.x=-Math.PI/2;
  for(const w of wheels) mesh(chassis,new T.PlaneGeometry(1.7,1.3),shade,w.position.x,-2.255,w.position.z).rotation.x=-Math.PI/2;
  const ink='#102337';
  const marks=[
    'M98 81 L57 121 L98 161 M149 81 L190 121 L149 161 M135 67 L110 175',
    'M60 92 L123 59 L186 92 L123 126 Z M60 92 V155 L123 188 L186 155 V92 M123 126 V188 M92 76 L154 109',
    'M112 53 Q113 118 48 124 Q112 128 112 192 Q118 129 177 124 Q116 117 112 53 Z M174 50 V91 M154 70 H194',
    'M54 181 H194 M71 155 V119 H89 V155 Z M115 155 V89 H133 V155 Z M159 155 V56 H177 V155 Z'
  ];
  const boxes=labels.map((label,i)=>{
    const color=['#61f1cf','#ffa458','#b6a0ff','#ffe16b'][i];
    const face=print(768,256,c=>{
      const g=c.createLinearGradient(0,0,0,256);
      g.addColorStop(0,'#fff6dc');g.addColorStop(.12,color);g.addColorStop(1,color);
      c.fillStyle=g;c.fillRect(0,0,768,256);
      c.fillStyle=ink;c.fillRect(0,235,768,21);
      c.beginPath();c.roundRect(30,28,185,185,36);c.fill();
      c.strokeStyle=color;c.lineWidth=13;c.lineJoin=c.lineCap='round';
      c.stroke(new Path2D(marks[i]));
      c.textAlign='center'; c.font='900 100px Arial';
      c.fillText(label,475,156,462);
      for(let j=0;j<6;j++) c.fillRect(728,25+j*34,16,19);
    });
    const side=print(384,256,c=>{
      c.fillStyle=color;c.fillRect(0,0,384,256);
      c.fillStyle='#06132b55';c.fillRect(0,0,384,256);
      c.fillStyle=ink;c.fillRect(0,235,384,21);c.fillRect(128,0,128,67);
      c.strokeStyle=ink;c.lineWidth=12;
      c.stroke(new Path2D('M103 198 H281 M148 175 V101 M113 136 L148 101 L183 136 M236 175 V101 M201 136 L236 101 L271 136'));
    });
    const top=print(768,384,c=>{
      c.fillStyle=color;c.fillRect(0,0,768,384);
      c.fillStyle=ink;c.fillRect(0,128,768,128);
      c.fillStyle=color;
      for(let x=0;x<770;x+=76) c.fill(new Path2D('M'+x+' 225 l32 -66 h30 l-32 66Z'));
    });
    const box=new T.Group();
    mesh(box,new T.BoxGeometry(2.94,.98,1.37),[side,side,top,side,face,face],0,0,0);
    cart.add(box);
    return box;
  });
  let width,height;
  return (travel,drops,progress,still) => {
    if(width!==host.clientWidth || height!==host.clientHeight) {
      width=host.clientWidth;
      height=host.clientHeight;
      renderer.setSize(width,height,false);
      camera.top=Math.max(5.8,3.8*height/width);
      camera.bottom=-camera.top;
      camera.right=camera.top*width/height;
      camera.left=-camera.right;
      camera.updateProjectionMatrix();
    }
    const crawl=still?0:Math.min(1,Math.max(0,(progress-.12)/.7))-.5;
    const x=travel*(camera.right+4)+crawl*2.35;
    chassis.position.set(x,-camera.top*.25,0);
    chassis.rotation.set(.18,-.34+travel*.48+Math.sin(progress*8)*.1,0);
    wheels.forEach(w=>w.rotation.z=-x/.414);
    let load=0,impact=0;
    for(const t of drops) if(t>=.83) {
      load++;
      const phase=(t-.83)/.17;
      impact+=Math.sin(phase*Math.PI*2)*(1-phase)**2;
    }
    cart.position.y=-.018*load-.19*impact;
    cart.rotation.z=.028*impact+.014*Math.sin(travel*Math.PI*2);
    boxes.forEach((box,i)=>{
      const t=drops[i];
      box.visible=t>0;
      const fall=1-Math.min(1,t/.83)**2;
      const bounce=t>.83?.14*Math.sin(Math.PI*(t-.83)/.17):0;
      const sign=i%2?1:-1;
      box.position.set(sign*(.12+fall*1.8),-.23+i+fall*(camera.top*1.55+2)+bounce,0);
      box.rotation.set(fall*2,fall*sign*2.7,sign*(fall*.95+.015));
    });
    renderer.render(scene,camera);
  };
}
