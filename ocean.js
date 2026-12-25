import * as THREE from "./vendor/three.module.js";
import { createMitchie } from "./mitchie.js?v=2.1.31";
import { createOceanWorld } from "./ocean-world.js?v=2.1.33";
import { createFinish, FINISH_SECONDS } from "./ocean-finish.js?v=2.1.0";
import { createOceanRun, COMBO_TIME, BOOST_TIME, STAR_TIME, GOAL_DISTANCE, RANGE, MID, RISE, RADIUS, AURA_RADIUS, ZONE_NAMES, isMilestone } from "./ocean-run.js?v=2.1.22";

export const goalLabel = GOAL_DISTANCE.toLocaleString("en-US") + "m";

// Share the sky's dusk transition. Brighten only pickups, in their existing
// draw pass, so the sea and distant scenery retain their night colours.
function lightPickups(templates, night) {
  function applyNightLight(shader) {
    shader.uniforms.pickupNight = night;
    shader.fragmentShader = "uniform float pickupNight;\n" + shader.fragmentShader
      .replace("#include <opaque_fragment>", `
        #ifdef PHONG
          outgoingLight += diffuseColor.rgb * pickupNight * .92;
        #elif defined(USE_COLOR)
          outgoingLight += pickupNight * vec3(.14);
        #endif
        #include <opaque_fragment>
      `)
      .replace("#include <fog_fragment>", `
        vec3 clearPickup = gl_FragColor.rgb;
        #include <fog_fragment>
        gl_FragColor.rgb = mix(gl_FragColor.rgb, clearPickup, .8 * pickupNight);
      `);
  }
  for (const template of Object.values(templates)) {
    template.traverse(part => {
      if (!part.isMesh) return;
      for (const material of [part.material].flat()) material.onBeforeCompile = applyNightLight;
    });
  }
}

function makeFish(compact) {
  const fish = new THREE.Group();
  const ball = compact ? new THREE.SphereGeometry(1,12,8) : new THREE.SphereGeometry(1,20,12);
  function part(x,y,z,w,h,d,color) {
    const mesh = new THREE.Mesh(ball,new THREE.MeshPhongMaterial({color,shininess:55}));
    mesh.scale.set(w,h,d);
    mesh.position.set(x,y,z);
    fish.add(mesh);
    return mesh;
  }
  const red = 0xff3e33;
  for (const sign of [-1,1]) {
    part(-1.1,sign*.29,0,.33,.51,.15,red).rotation.z = sign*.57;
  }
  part(0,.57,0,.5,.26,.13,red);
  part(0,0,0,1.08,.73,.48,0xff8923);
  part(.03,-.24,0,.9,.48,.46,0xffefa3);
  part(-.22,0,.44,.38,.22,.1,red).rotation.z = .38;
  part(.5,.15,.38,.24,.24,.1,0xffffff);
  part(.57,.16,.47,.12,.135,.05,0x192438);
  part(.54,.22,.52,.034,.034,.025,0xffffff);
  return fish;
}

function makeStar() {
  const star = new THREE.Group();
  const shape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const angle = Math.PI/2 + i*Math.PI/5;
    const r = i % 2 ? .74 : 1.54;
    const x = r*Math.cos(angle), y = r*Math.sin(angle);
    if (i === 0) shape.moveTo(x,y);
    else shape.lineTo(x,y);
  }
  shape.closePath();
  const gem = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, {
    depth: .24, bevelThickness: .16, bevelSize: .15, bevelSegments: 2
  }), [
    new THREE.MeshBasicMaterial({color:0xffed47}),
    new THREE.MeshPhongMaterial({color:0xff8400,emissive:0xbb4400,shininess:65})
  ]);
  gem.position.z = -.12;
  const inset = new THREE.Mesh(new THREE.ShapeGeometry(shape), new THREE.MeshBasicMaterial({color:0xfffcd4}));
  inset.scale.setScalar(.62);
  inset.position.z = .29;
  star.add(gem,inset);
  return star;
}

function makeAura() {
  const material = new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{phase:{value:0}, strength:{value:0}},
    vertexShader:`
      varying vec3 n, eye;
      void main() {
        vec4 p = modelViewMatrix * vec4(position,1.);
        n = normalMatrix * normal;
        eye = -p.xyz;
        gl_Position = projectionMatrix * p;
      }`,
    fragmentShader:`
      varying vec3 n, eye;
      uniform float phase, strength;
      void main() {
        vec3 normal = normalize(n);
        float rim = 1. - max(0., dot(normal,normalize(eye)));
        float wave = .5 + .5*sin(phase*4. + 8.*normal.x + 6.*normal.y);
        float glint = pow(wave, 8.) * smoothstep(.25,.75,rim);
        vec3 gold = mix(vec3(1.,.44,.02),vec3(1.,.96,.36),wave);
        vec3 color = mix(gold,vec3(1.,1.,.93),smoothstep(.54,.79,rim)+glint*.45);
        gl_FragColor = vec4(color, strength * min(1., .035 + .96*rim*rim + .32*glint));
        #include <colorspace_fragment>
      }`
  });
  const shell = new THREE.Mesh(new THREE.SphereGeometry(AURA_RADIUS,48,32), material);
  const mote = new THREE.Mesh(new THREE.OctahedronGeometry(.105), new THREE.MeshBasicMaterial({color:0xfffaad}));
  const lights = new THREE.InstancedMesh(mote.geometry,mote.material,18);
  lights.frustumCulled = false;
  shell.add(lights);
  function update(run, demo) {
    shell.visible = !demo && run.aura > 0;
    if (!shell.visible) return;
    const t = run.elapsed;
    const strength = Math.min(1,(STAR_TIME-run.aura)*7,run.aura*2.5);
    shell.position.set(run.x,run.y,0);
    material.uniforms.phase.value = t;
    material.uniforms.strength.value = strength;
    for (let i=0; i<lights.count; i++) {
      const a = t*1.8 + i*2.4;
      const r = AURA_RADIUS * (1.02 + .09*Math.sin(i + t*3));
      mote.position.set(r*Math.cos(a), r*Math.sin(a), .55*Math.sin(a*3+i));
      mote.scale.setScalar(strength*(.7 + .5*Math.sin(i*5+t*7)));
      mote.scale.y *= 1.8;
      mote.updateMatrix();
      lights.setMatrixAt(i,mote.matrix);
    }
    lights.instanceMatrix.needsUpdate = true;
  }
  return {shell,update};
}

function makeRing(rainbow, compact) {
  const ring = new THREE.Group();
  const segments = compact ? 36 : 56;
  const tube = new THREE.TorusGeometry(RADIUS,rainbow ? .32 : .225,compact ? 8 : 12,segments);
  let material;
  if (rainbow) {
    const colors = [];
    const uv = tube.attributes.uv;
    const color = new THREE.Color();
    for(let i=0;i<uv.count;i++){
      color.setHSL(uv.getX(i),1,.53);
      colors.push(color.r,color.g,color.b);
    }
    tube.setAttribute("color",new THREE.Float32BufferAttribute(colors,3));
    material = new THREE.MeshBasicMaterial({vertexColors:true});
  } else {
    material = new THREE.MeshPhongMaterial({color:0xffac09, emissive:0xb44100, shininess:34});
  }
  const rim = new THREE.MeshBasicMaterial({color:rainbow ? 0xffffff : 0xfff7ab});
  ring.add(new THREE.Mesh(tube,material));
  const shine = new THREE.Mesh(new THREE.TorusGeometry(RADIUS,.07,compact ? 4 : 6,segments),rim);
  shine.position.z = rainbow ? .28 : .196;
  ring.add(shine);
  if (compact) return ring;
  ring.add(new THREE.Mesh(new THREE.TorusGeometry(RADIUS-.16,.064,6,56),rim));
  const gem = new THREE.OctahedronGeometry(.32);
  for(let i=0;i<4;i++){
    const marker = new THREE.Mesh(gem,rim);
    marker.position.set(Math.cos(i*Math.PI/2)*RADIUS,Math.sin(i*Math.PI/2)*RADIUS,.16);
    ring.add(marker);
  }
  return ring;
}

function makeEffects(scene) {
  const shard = new THREE.OctahedronGeometry(.1);
  const sparks = new THREE.InstancedMesh(shard,new THREE.MeshBasicMaterial(),80);
  // Allocate the vertex colour buffer before the first ring burst.
  sparks.setColorAt(0,new THREE.Color(0xffffff));
  const particles = Array.from({length:80},()=>({life:0,pos:new THREE.Vector3(),v:new THREE.Vector3()}));
  const dummy = new THREE.Object3D();
  dummy.scale.setScalar(0);
  dummy.updateMatrix();
  for (let i=0; i<sparks.count; i++) sparks.setMatrixAt(i,dummy.matrix);
  sparks.frustumCulled = false;
  const wind = new THREE.InstancedMesh(new THREE.BoxGeometry(.018,.018,1),
    new THREE.MeshBasicMaterial({transparent:true,opacity:.6,depthWrite:false}),86);
  wind.frustumCulled = false;
  scene.add(sparks,wind);
  let next = 0;
  function burst(item) {
    const color = new THREE.Color(item.kind==="fish" ? 0x63ffff : 0xffdf38);
    for (let i=0;i<32;i++){
      const a = Math.PI*2*i/32;
      const p = particles[next];
      p.life = .48;
      p.pos.set(item.x+Math.cos(a)*1.75,item.y+Math.sin(a)*1.75,0);
      p.v.set(Math.cos(a)*7,Math.sin(a)*7,Math.random()*7);
      if (item.kind==="fork") color.setHSL(i/32,1,.6);
      sparks.setColorAt(next,i%3 ? color : new THREE.Color(0xffffff));
      next = (next+1)%particles.length;
    }
    sparks.instanceColor.needsUpdate = true;
  }
  function update(dt,run) {
    let count = 0;
    particles.forEach((p,i)=>{
      if (p.life <= 0) return;
      p.life = Math.max(0,p.life-dt);
      if(p.life>0) count++;
      dummy.position.copy(p.pos.addScaledVector(p.v,dt));
      dummy.scale.setScalar(p.life*3.8);
      dummy.updateMatrix();
      sparks.setMatrixAt(i,dummy.matrix);
    });
    sparks.visible = count>0;
    if (sparks.visible) sparks.instanceMatrix.needsUpdate = true;
    wind.material.opacity = run.boost>0 ? .85 : .36;
    wind.count = run.boost>0 ? 86 : 32;
    for (let i=0;i<wind.count;i++) {
      const r = 4 + i*17%13;
      dummy.position.set(run.x+r*Math.cos(i*2.4),run.y+r*Math.sin(i*2.4),10-(run.distance+i*13.7)%63);
      dummy.scale.set(1,1,run.speed*.044);
      dummy.updateMatrix();
      wind.setMatrixAt(i,dummy.matrix);
    }
    wind.instanceMatrix.needsUpdate = true;
  }
  return {update,burst,wind,sparks};
}

export function createOcean(playSound, compact = false) {
  let run;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(65,1,.1,800);
  const world = createOceanWorld(scene, compact);
  const finish = createFinish(scene);
  const mitchie = createMitchie(.48);
  const bird = mitchie.root;
  scene.add(bird);
  const aura = makeAura();
  scene.add(aura.shell);
  const templates = {
    ring:makeRing(false,compact), fork:makeRing(true,compact), fish:makeFish(compact), star:makeStar()
  };
  lightPickups(templates,world.night);
  const models = new Map();
  const pickups = new THREE.Group();
  scene.add(pickups);
  let first = 0, end = 0;
  const effects = makeEffects(scene);
  const hud = Object.fromEntries([...document.querySelectorAll("[data-ocean]")].map(el=>[el.dataset.ocean,el]));
  let bank = 0;
  let demoDistance = 0;
  let popup;
  let countdown = 0;
  let finishElapsed = 0;
  let zoneIndex = -1;
  let milestone;
  async function prepare(renderer, progress) {
    pickups.clear();
    first = end = 0;
    if (run) run.reset();
    else run = createOceanRun(compact);
    world.prepare(GOAL_DISTANCE);
    const {items} = run;
    for (let i=0; i<items.length; i++) {
      const item = items[i];
      if (!models.has(item)) models.set(item,templates[item.kind].clone());
      models.get(item).position.set(item.x,item.y,-item.distance);
      if ((i+1)%128 === 0) await progress(Math.floor(10 + 50*(i+1)/items.length));
    }
    await progress(60);

    // All copies share geometry and materials. Draw one of each, including
    // normally hidden effects and landmarks, on the actual output framebuffer.
    pickups.add(...Object.values(templates));
    const hidden = [], culled = [];
    scene.traverse(object => {
      if (!object.visible) hidden.push(object);
      if (object.frustumCulled) culled.push(object);
      object.visible = true;
      object.frustumCulled = false;
    });
    try {
      await renderer.compileAsync(scene,camera);
      await progress(75);
      renderer.setScissor(0,0,2,2);
      renderer.setScissorTest(true);
      for (let i=0; i<ZONE_NAMES.length; i++) {
        const distance = (i+.5)*GOAL_DISTANCE/ZONE_NAMES.length;
        world.update(camera,distance,0,bird.position,i+.5);
        if (i===0) scene.traverse(object => { object.visible = true; });
        renderer.render(scene,camera);
        await progress(78+i*3);
      }
    } finally {
      renderer.setScissorTest(false);
      for (const object of hidden) object.visible = false;
      for (const object of culled) object.frustumCulled = true;
      pickups.clear();
    }
  }
  function showCount(label) {
    hud.countdown.hidden = false;
    hud.countdown.textContent = label;
    hud.countdown.animate([
      { opacity: 1, scale: 1.25 },
      { opacity: 1, scale: 1, offset: .25 },
      { opacity: 1, scale: 1, offset: .75 },
      { opacity: 0, scale: .9 }
    ], { duration: label === "GO!" ? 550 : 1000, easing: "ease-out", fill: "forwards" });
  }
  function collect(item,points) {
    effects.burst(item);
    playSound(points ? "clear" : "bonus",points ? run.combo : 0);
    if (points && isMilestone(run.combo)) {
      hud.milestone.textContent = run.combo + " COMBO!";
      milestone?.cancel();
      milestone = hud.milestone.animate([
        {opacity:0,scale:1.5},{opacity:1,scale:1,offset:.16},
        {opacity:1,scale:1,offset:.72},{opacity:0,scale:1.1}
      ],{duration:1300,easing:"ease-out"});
    }
    const prefix = item.kind==="fork" ? "×3  +" : "+";
    hud.gain.textContent = points ? prefix+points.toLocaleString("en-US") : item.kind === "star" ? "STAR AURA!" : "FISH BOOST!";
    popup?.cancel();
    popup = hud.gain.animate([
      {opacity:1,transform:"translate(-50%,0) scale(1.16)"},
      {opacity:0,transform:"translate(-50%,-42px) scale(.95)"}
    ],{duration:640,easing:"ease-out"});
  }
  const numbers = new Intl.NumberFormat("en-US");
  const lastNumber = new Map();
  function setNumber(element, value, suffix = "") {
    if (lastNumber.get(element) === value) return;
    lastNumber.set(element, value);
    element.textContent = numbers.format(value) + suffix;
  }
  function updateHud() {
    const progress = run.distance/GOAL_DISTANCE;
    const zone = Math.min(ZONE_NAMES.length-1, Math.floor(progress*ZONE_NAMES.length));
    if (zone !== zoneIndex) {
      zoneIndex = zone;
      hud.zone.textContent = ZONE_NAMES[zone];
    }
    hud.progress.style.transform = "scaleX("+progress+")";
    const metres = Math.ceil(GOAL_DISTANCE - run.distance);
    setNumber(hud.distance, metres, "m");
    hud.distance.classList.toggle("urgent", metres <= 400);
    setNumber(hud.score, run.score);
    setNumber(hud.combo, run.combo);
    setNumber(hud.speed, countdown > 0 ? 0 : Math.round(run.speed*3.6));
    hud.meter.style.transform = "scaleX(" + run.remaining/COMBO_TIME + ")";
    hud.boost.hidden = run.boost<=0;
    hud.fuel.style.transform = "scaleX(" + run.boost/BOOST_TIME + ")";
    hud.aura.hidden = run.aura<=0;
    hud.charge.style.transform = "scaleX(" + run.aura/STAR_TIME + ")";
    hud.hint.hidden = run.elapsed>4 || run.combo>2;
  }
  function reset() {
    finishElapsed = 0;
    hud.finish.hidden = true;
    milestone?.cancel();
    countdown = 3;
    hud.countdown.hidden = true;
    bank = 0;
    popup?.cancel();
    mitchie.reset();
    effects.update(1,run);
    updateHud();
  }
  function render(renderer,aspect,dt,demo,time,result = false) {
    camera.aspect = aspect;
    const mobile = aspect < 1;
    camera.fov = (mobile ? 74 : 62) + (demo ? 0 : (run.speed-32)*.27);
    camera.updateProjectionMatrix();
    if (demo) demoDistance += dt * 10;
    const distance = demo ? demoDistance : run.distance;
    const x = demo ? Math.sin(time*.19)*6 : run.x;
    const y = demo ? 5+Math.sin(time*.38) : run.y;
    const touchFlight = compact && !demo;
    const followX = touchFlight ? .78 : (mobile ? .88 : .71);
    // Keep the horizon fixed at the starting altitude when changing follow.
    const cameraY = touchFlight ? MID*.84 + (y-MID)*.55 : y*.84;
    camera.position.set(x * followX, cameraY + 4.2, mobile ? 13 : 10);
    camera.rotation.set(demo ? -.085 : -.11,-x*.009,demo ? 0 : bank,"YXZ");
    bird.position.set(x,y-.97,0);
    bird.visible = !demo;
    aura.update(run,demo);
    const zone = demo ? (result ? ZONE_NAMES.length : 1.5) : distance/GOAL_DISTANCE*ZONE_NAMES.length;
    world.update(camera,distance,time,bird.position,zone,demo);
    finish(GOAL_DISTANCE-distance,finishElapsed,demo,x,y,aspect);
    if (demo || distance >= GOAL_DISTANCE) {
      if (pickups.children.length) pickups.clear();
    } else updatePickups(distance,time);
    effects.wind.visible = !demo && countdown <= 0 && run.distance < GOAL_DISTANCE;
    if (demo) effects.sparks.visible = false;
    else effects.update(dt,run);
    renderer.render(scene,camera);
  }
  function updatePickups(distance,time) {
    const items = run.items;
    while (end < items.length && items[end].distance <= distance+212) {
      pickups.add(models.get(items[end++]));
    }
    while (first < end && items[first].distance <= distance-5) {
      pickups.remove(models.get(items[first++]));
    }
    for (let i=first; i<end; i++) {
      const item = items[i];
      const model = models.get(item);
      const z = distance-item.distance;
      model.visible = !item.taken;
      if(!model.visible) continue;
      model.position.z = z;
      if (item.kind === "star") {
        model.rotation.set(0, .45*Math.sin(time*3), .16*Math.sin(time*4));
        model.scale.setScalar(Math.min(1,(z+212)/26) * (1+.06*Math.sin(time*6)));
        continue;
      }
      model.rotation.z = item.kind==="fish" ? Math.sin(time*8)*.19 : time*.6;
      const isFish = item.kind === "fish";
      model.rotation.y = Math.sin(time*4+item.index) * (isFish ? .46 : .08);
      model.scale.setScalar(Math.min(1,(z+212)/26) * (isFish ? 1.26 : 1));
    }
  }
  function advance(dt,inputX,inputY,steeringScale = 1) {
    if (run.distance >= GOAL_DISTANCE) {
      finishElapsed += dt;
      mitchie.fly(dt,0,0,32);
      return finishElapsed >= FINISH_SECONDS;
    }
    if (countdown > 0) {
      const previous = Math.ceil(countdown);
      countdown = Math.max(0, countdown - dt);
      if (countdown > 0) {
        if (Math.ceil(countdown) !== previous) showCount(Math.ceil(countdown));
        mitchie.fly(dt, 0, 0, 0);
        return false;
      }
      showCount("GO!");
      playSound("stage");
      updateHud();
      return false;
    }
    if (run.elapsed >= .55) hud.countdown.hidden = true;
    const x = THREE.MathUtils.clamp(inputX,-1,1)*RANGE;
    const y = MID + THREE.MathUtils.clamp(inputY,-1,1)*RISE;
    const oldX = run.x, oldY = run.y;
    for(let left=dt;left>0;left-=1/60) run.step(Math.min(left,1/60),x,y,collect,steeringScale);
    const vx = (run.x-oldX)/Math.max(dt,.001);
    mitchie.fly(dt,vx,(run.y-oldY)/Math.max(dt,.001),run.speed);
    bank += (-.095*Math.tanh(vx*.055)-bank)*(1-Math.exp(-dt*5));
    updateHud();
    if (run.distance >= GOAL_DISTANCE) {
      hud.finish.hidden = false;
      popup?.cancel();
      milestone?.cancel();
      playSound("bonus");
    }
    return false;
  }
  return {prepare,reset,startCountdown:()=>showCount(countdown),advance,render,get run() { return run; }, get countingDown() { return countdown > 0; },
    get finished() { return run?.distance >= GOAL_DISTANCE; }};
}
