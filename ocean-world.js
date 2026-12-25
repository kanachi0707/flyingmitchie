import * as THREE from "./vendor/three.module.js";

// Horizon, sky, deep water, shallows, key light, ambient light, sun height.
const skies = [
  [0xffcb91, 0x839ae5, 0x24497c, 0xfb9680, 0xffbb78, 0xffe0d0, .16],
  [0xc1f2ff, 0x209ff8, 0x075ba4, 0x0cdddb, 0xfff4cb, 0xffffff, .39],
  [0xabf9e8, 0x237bcc, 0x065276, 0x22ca9f, 0xfff5cf, 0xcefff4, .32],
  [0xff9c63, 0x743d8d, 0x351655, 0xdb545e, 0xff9951, 0xffb498, .135],
  [0x383d87, 0x081039, 0x020f29, 0x083679, 0x92cfff, 0x7d93d8, -.075]
].map(([horizon, sky, deep, shallow, sun, ambient, height]) => ({
  horizon:new THREE.Color(horizon), zenith:new THREE.Color(sky),
  deep:new THREE.Color(deep), shallow:new THREE.Color(shallow),
  sunlight:new THREE.Color(sun), ambient:new THREE.Color(ambient), height
}));

// Tileable ripples: two moving layers drive both the sun glitter and whitecaps.
function makeRipples(compact) {
  const n = compact ? 128 : 256;
  const heights = new Float32Array(n * n);
  for (let k = 1; k <= 36; k++) {
    const angle = k * 2.4;
    const fx = Math.round(Math.sqrt(k) * Math.cos(angle) * 3);
    const fz = Math.round(Math.sqrt(k) * Math.sin(angle) * 5);
    const amplitude = 1 / Math.pow(k, 0.72);
    for (let j = 0; j < n; j++) {
      for (let i = 0; i < n; i++) {
        heights[j * n + i] += Math.sin((fx * i + fz * j) * 2 * Math.PI / n + k) * amplitude;
      }
    }
  }
  const data = new Uint8Array(n * n * 4);
  for (let j = 0; j < n; j++) {
    for (let i = 0; i < n; i++) {
      const p = j * n + i;
      const h = heights[p];
      data[p * 4] = THREE.MathUtils.clamp(128 + 420 * (n/256) * (h - heights[j * n + (i + 1) % n]), 0, 255);
      data[p * 4 + 1] = THREE.MathUtils.clamp(128 + 350 * (n/256) * (h - heights[(p + n) % heights.length]), 0, 255);
      data[p * 4 + 2] = THREE.MathUtils.clamp(128 + 38 * h, 0, 255);
      data[p * 4 + 3] = 255;
    }
  }
  const map = new THREE.DataTexture(data, n, n);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.magFilter = THREE.LinearFilter;
  map.minFilter = THREE.LinearMipMapLinearFilter;
  map.generateMipmaps = true;
  map.needsUpdate = true;
  return map;
}

function createWater(uniforms, compact) {
  const grid = new THREE.PlaneGeometry(860, 520, compact ? 72 : 180, compact ? 80 : 155);
  const water = new THREE.Mesh(grid.rotateX(-Math.PI / 2),
    new THREE.ShaderMaterial({
      uniforms,
      defines: compact ? { LIGHT_WATER: 1 } : {},
      vertexShader: `
        uniform float clock, travel;
        varying vec3 world;
        void main(){
          world = (modelMatrix * vec4(position,1.)).xyz;
          float z = world.z - travel;
          world.y += .15*sin(world.x*.39 + z*.54 + clock*1.6) + .12*sin(z*.91-clock*1.8)
                    + .11*cos(world.x*.22 - z*.25 - clock);
          gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
        }`,
      fragmentShader: `
        uniform sampler2D ripples;
        uniform float clock, travel;
        uniform vec3 bird;
        uniform vec3 deep, shallow, horizon, sunColor, moonColor, sunDir, moonDir;
        uniform float night, sunPower, moonPower;
        varying vec3 world;
        float glitter(vec3 ray, vec3 direction){
          float flash = max(0.,dot(ray,direction));
          return pow(flash,42.)*.52 + pow(flash,245.)*3.4;
        }
        void main(){
          vec2 p = world.xz - vec2(0.,travel);
          vec3 eye = cameraPosition - world;
          float dist = length(eye);
          eye /= dist;
          vec3 a = texture2D(ripples,p/35. + clock*vec2(.015,.031)).rgb - .5;
          #ifdef LIGHT_WATER
          vec3 b = vec3(0.);
          #else
          vec3 b = texture2D(ripples,p/13. - clock*vec2(.021,.043)).rgb - .5;
          #endif
          vec3 c = texture2D(ripples,p/163.).rgb - .5;
          vec3 normal = normalize(vec3(a.x*.6 + b.x*.31, 1., a.y*.7 + b.y*.47));
          float reflection = pow(1.-max(0.,dot(normal,eye)),3.);
          #ifdef LIGHT_WATER
          float shade = smoothstep(-.42,.56,c.z + world.y*.44);
          #else
          float shade = smoothstep(-.42,.56,c.z + .13*sin(p.x*.17+p.y*.13) + world.y*.44);
          #endif
          vec3 col = mix(deep,shallow,shade);
          col = mix(col,mix(shallow,horizon,.58),reflection*.79);
          col += shallow * max(0.,a.z+b.z*.5)*.45;
          col += smoothstep(.36,.53,a.z + b.z*.29 + world.y*.31)*mix(.68,.055,night);
          vec3 reflected = reflect(-eye,normal);
          if(sunPower > 0.) col += sunColor*sunPower*glitter(reflected,sunDir);
          if(moonPower > 0.) col += moonColor*moonPower*moonPower*glitter(reflected,moonDir);
          col += night*vec3(.02,.72,.93)*smoothstep(.27,.47,c.z+a.z*.18);
          vec2 trail = world.xz - bird.xz;
          col *= 1.-.42*exp(-dot(trail,trail)*.63);
          float wake = abs(abs(trail.x)-.24*trail.y);
          col += (1.-smoothstep(.0,.6,wake+abs(a.z))) * smoothstep(0.,3.,trail.y) * (1.-smoothstep(1.7,4.,bird.y));
          gl_FragColor = vec4(mix(col,horizon,smoothstep(75.,365.,dist)),1.);
          #include <colorspace_fragment>
        }`
    }));
  water.position.z = -220;
  return water;
}

function createSky(uniforms) {
  return new THREE.Mesh(new THREE.SphereGeometry(600, 36, 24), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, uniforms,
    vertexShader: `
      varying vec3 ray;
      void main(){
        ray = position;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform sampler2D ripples;
      uniform float clock, travel;
      uniform vec3 horizon, zenith, sunlight, sunColor, moonColor, sunDir, moonDir;
      uniform float night, sunPower, moonPower;
      void main(){
        vec3 v = normalize(ray);
        float sun = max(0.,dot(v,sunDir));
        vec3 sky = mix(horizon,zenith,smoothstep(-.02,.41,v.y));
        sky *= 1.-.56*smoothstep(.38,.98,v.y);
        vec2 uv = v.xz / max(.04,v.y) * .038 + vec2(clock*.001,-travel*.00006);
        float veil = texture2D(ripples,uv).b + .26*texture2D(ripples,uv*2.5).b;
        sky = mix(sky,sunlight,smoothstep(.68,1.04,veil)*mix(.55,.04,night)*smoothstep(.02,.22,v.y));
        float aboveSea = smoothstep(-.002,.002,v.y);
        if(sunPower > 0.){
          sky += sunColor*sunPower*(.27*pow(sun,12.) + .65*pow(sun,210.) + 2.*smoothstep(.999,.9994,sun)*aboveSea);
        }
        if(moonPower > 0.){
          float moon = max(0.,dot(v,moonDir));
          sky += moonColor*moonPower*moonPower*(.012*pow(moon,12.) + .65*pow(moon,210.));
          float disc = smoothstep(.999,.9994,moon)*aboveSea;
          sky = mix(sky,vec3(.68,.94,1.) + moonColor*.22,disc*moonPower);
        }
        if(night > .0){
          vec2 cell = v.xy*50.;
          float seed = fract(sin(dot(floor(cell),vec2(41.3,73.1)))*43758.5);
          float star = 1.-smoothstep(.012,.095,length(fract(cell)-.5));
          sky += night*star*step(.79,seed)*(.7+.3*sin(clock*2.+seed*170.))*smoothstep(.04,.16,v.y);
        }
        gl_FragColor = vec4(sky,1.);
        #include <colorspace_fragment>
      }`
  }));
}

// Each lobe uses [x, y, width radius, height radius, depth radius].
const cloudShapes = {
  cumulus: [[0,0,25,5,13], [-12,4,11,8,10], [1,8,13,13,12], [14,4,9,7,9]],
  streak: [[-8,0,31,3,8], [13,2,23,3,7], [-5,5,14,3,6]],
  tower: [[0,0,24,5,11], [-10,5,11,9,10], [9,7,13,12,12], [0,16,13,13,12], [-4,25,9,8,9]],
  wisps: [[-23,1,9,4,7], [-2,0,10,5,8], [4,4,7,6,6], [22,6,6,3,4]],
  twin: [[0,0,33,5,13], [-16,5,13,11,11], [-10,10,9,9,9], [13,6,11,10,10], [24,2,9,5,7]]
};

// Store the full course as instance matrices, upload only the visible 448 m.
function scenery(scene) {
  const rock = new THREE.DodecahedronGeometry(1, 0);
  const cone = new THREE.CylinderGeometry(.78, 1, 1, 9);
  const cloud = new THREE.SphereGeometry(1, 10, 8);
  const material = new THREE.MeshLambertMaterial({flatShading:true});
  const groups = new Map();
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  let island = null;
  function add(shape, z, x, y, size, tint, tilt = 0) {
    if (!groups.has(shape)) groups.set(shape, []);
    dummy.position.set(x, y, 0);
    dummy.scale.set(...size);
    dummy.rotation.set(0, shape === cloud ? 0 : x * 11, tilt);
    dummy.updateMatrix();
    groups.get(shape).push({matrix:dummy.matrix.clone(), tint, z, island});
  }
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? 1 : -1;
    const x = s * (44 + (i * 23 % 47));
    const z = -32 * i + 4;
    const r = 11 + (i * 7 % 12);
    const h = 5 + i * 29 % 21;
    island = {x,z};
    add(cone,z,x,-.23,[r*1.45,2.3,r*1.3],0x3cdbcb);
    add(cone,z,x,.42,[r*1.3,2.4,r*1.18],0xffe1a2);
    for (let j = -1; j <= 1; j++) {
      const bx = x + j*r*.39;
      const height = h * (j === 0 ? 1 : .56);
      add(rock,z,bx,1,[r*.64,height,r*.76],0x586580,j*.18);
      add(rock,z,bx,height*.48,[r*.62,height*.66,r*.72],j===0 ? 0x16897b : 0x279961,j*.18);
      add(rock,z,bx,height*.87,[r*.45,height*.32,r*.5],0x99d950);
    }
    // Small foreground sandbars with palms or a striped beacon.
    island = null;
    const ax = s * (24 + i%4*3);
    add(cone,z+12,ax,.04,[6,1,5.5],0x62efe0);
    add(cone,z+12,ax,.57,[5,1.24,4.6],0xffe2ac);
    if (i % 4 === 0 || i % 5 === 0) {
      for (let k = 0; k < 5; k++) {
        const w = 1.7 - k * .17;
        add(cone,z+12,ax,2+k*1.8,[w,1.85,w],k%2 ? 0xf44432 : 0xfffcdf);
      }
      add(cone,z+12,ax,10,[1.4,.45,1.4],0x22395a);
      add(cone,z+12,ax,10.85,[.87,1.4,.87],0xffdb68);
      add(cone,z+12,ax,11.8,[1.3,.72,1.3],0xe53b2a);
    } else {
      for (let k = -1; k <= 1; k++) {
        const tx = ax + 2*k;
        const ty = 5.7 - Math.abs(k)*1.5;
        add(cone,z+12,tx,ty*.5,[.23,ty,.23],0x935634,-k*.09);
        for (let leaf = 0; leaf < 5; leaf++) {
          const a = leaf * 1.257;
          add(rock,z+12+Math.sin(a),tx+Math.cos(a),ty,[1.48,.36,.64],leaf%2 ? 0x23975a : 0x7cce39,Math.cos(a)*.35);
        }
      }
    }
  }
  // Eight banks per 448 m, staggered across the flight path.
  const clouds = [
    ["streak", -82, 52, -32, .9],
    ["cumulus", 66, 34, -86, .85],
    ["tower", -93, 32, -145, 1.1],
    ["wisps", 21, 58, -194, .9],
    ["twin", 117, 42, -253, 1.2],
    ["streak", -42, 38, -316, 1.1],
    ["cumulus", -135, 56, -379, 1.2],
    ["wisps", 83, 36, 21, 1.15]
  ];
  for (const [shape, x, y, z, scale] of clouds) {
    for (const [dx, dy, w, h, d] of cloudShapes[shape]) {
      add(cloud, z, x + dx*scale, y + dy*scale, [w*scale, h*scale, d*scale], 0xfafcff);
    }
  }
  for (const [geometry, parts] of groups) {
    const mesh = new THREE.InstancedMesh(geometry,material,parts.length);
    mesh.frustumCulled = false;
    parts.forEach((part,i)=>mesh.setColorAt(i,color.set(part.tint)));
    parts.mesh = mesh;
    scene.add(mesh);
  }
  function prepare(length) {
    // The title demo needs just the first segment; expand once before flight.
    const cycles = Math.ceil(length / 448) + 1;
    for (const parts of groups.values()) {
      for (const part of parts) {
        if (part.placements?.length >= cycles * 16) continue;
        part.placements = new Float32Array(cycles * 16);
        for (let i=0; i<cycles; i++) {
          const offset = i*16;
          part.matrix.toArray(part.placements,offset);
          part.placements[offset+14] = part.z - 448*i;
          if (!part.island) continue;
          const seed = part.island.x*7.41 - i*12.11;
          part.placements[offset+12] += Math.sign(part.island.x) * (9 + 13*Math.cos(seed));
          for (const j of [1,5,9,13]) part.placements[offset+j] *= .95 + .25*Math.sin(seed);
        }
      }
    }
  }
  prepare(448);
  const scaled = new THREE.Matrix4();
  function move(distance, cliffs) {
    for (const parts of groups.values()) {
      parts.forEach(({z,matrix,island,placements},i) => {
        const cycle = Math.max(0, Math.ceil((distance+z-46)/448));
        scaled.fromArray(placements,cycle*16);
        scaled.elements[14] += distance;
        if (island && cliffs) {
          for (const j of [1,5,9,13]) scaled.elements[j] += matrix.elements[j]*cliffs*1.15;
        }
        parts.mesh.setMatrixAt(i,scaled);
      });
      parts.mesh.instanceMatrix.needsUpdate = true;
    }
  }
  return {prepare,move};
}

function makeLandmarks(scene) {
  const falls = new THREE.Group();
  const foam = new THREE.MeshBasicMaterial({color:0xeaffff});
  const stream = new THREE.MeshBasicMaterial({color:0x71e8ff});
  const tube = new THREE.CylinderGeometry(1,1,1,7);
  const ridge = new THREE.Group();
  const stone = new THREE.DodecahedronGeometry(1);
  const basalt = new THREE.MeshLambertMaterial({color:0x315470,flatShading:true});
  const moss = new THREE.MeshLambertMaterial({color:0x5bb646,flatShading:true});
  for (const i of [-1,0,1]) {
    const peak = new THREE.Mesh(stone,basalt);
    peak.scale.set(8,16,9);
    peak.position.set(i*7,9+Math.abs(i)*3,-6);
    const top = new THREE.Mesh(stone,moss);
    top.scale.set(8,3,8);
    top.position.set(i*7,22+Math.abs(i)*3,-6);
    ridge.add(peak,top);
  }
  falls.position.z = 3;
  ridge.add(falls);
  for (let i=-3; i<=3; i++) {
    const strand = new THREE.Mesh(tube, i%3 ? stream : foam);
    strand.position.set(i*.91, 0, Math.cos(i)*.3);
    falls.add(strand);
  }
  const dolphin = new THREE.Group();
  const skin = new THREE.MeshPhongMaterial({color:0x2979aa,shininess:75});
  const body = new THREE.Mesh(new THREE.SphereGeometry(1,12,8),skin);
  body.scale.set(2,.65,.74);
  dolphin.add(body);
  const fin = new THREE.Mesh(new THREE.ConeGeometry(.55,1.16,5),skin);
  fin.position.set(-.28,.89,0);
  fin.rotation.z = .52;
  dolphin.add(fin);
  const nose = body.clone();
  nose.scale.set(.83,.18,.22);
  nose.position.set(1.78,-.15,0);
  dolphin.add(nose);
  const flukes = new THREE.Group();
  flukes.position.x = -1.5;
  dolphin.add(flukes);
  for (const side of [-1,1]) {
    const tail = body.clone();
    tail.position.set(-.5,0,side*.42);
    tail.scale.set(.55,.12,.7);
    tail.rotation.y = -side*.56;
    flukes.add(tail);
  }
  scene.add(ridge,dolphin);

  function jumpInDemo(camera,time) {
    // The demo travels slowly. Let the dolphin jump on its own clock instead.
    const period = 4.2;
    const t = (time % period) / 2.2;
    dolphin.visible = t < 1;
    if (!dolphin.visible) return;
    const side = Math.floor(time/period) % 2 ? 1 : -1;
    // In portrait the menu fills the middle, so jump in the foreground.
    const portrait = camera.aspect < 1;
    const depth = portrait ? 16 - 4*t : 32 - 14*t;
    const halfWidth = depth * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const offset = Math.min(halfWidth, 31) * (.94 - (portrait ? .72 : .6)*t);
    const arc = 2*t - 1;
    dolphin.scale.setScalar(portrait ? .56 : 1);
    dolphin.position.set(
      camera.position.x - depth*Math.tan(camera.rotation.y) + side*offset,
      (portrait ? 5.25 : 7)*(1-arc*arc) - 3,
      camera.position.z - depth
    );
    dolphin.rotation.set(0, side > 0 ? Math.PI : 0, Math.atan(-1.65*arc), "YXZ");
    flukes.rotation.z = .38*Math.sin(t*5*Math.PI);
  }

  return (distance,time,zone,demo,camera) => {
    const leap = (distance%340)/340;
    dolphin.visible = zone>=1 && zone<2;
    if (dolphin.visible && demo) {
      jumpInDemo(camera,time);
    } else if (dolphin.visible && leap>.1 && leap<.9) {
      const side = Math.floor(distance/340)%2 ? 1 : -1;
      const angle = (leap-.35)*Math.PI*2;
      dolphin.scale.setScalar(1);
      dolphin.position.set(side*(18-5*Math.sin(angle)), 5*Math.cos(angle)-1, leap*340-175);
      dolphin.rotation.set(0,side>0 ? Math.PI : 0,-angle*.68,"XYZ");
      flukes.rotation.z = 0;
    } else {
      dolphin.visible = false;
    }
    ridge.visible = zone>1.75 && zone<3.25;
    if (ridge.visible) {
      const side = Math.floor((distance+400)/448)%2 ? -1 : 1;
      ridge.position.set(side*41,0, (distance+400)%448-410);
      ridge.rotation.y = -side*.85;
      ridge.scale.y = THREE.MathUtils.smoothstep(zone,1.75,2) * (1-THREE.MathUtils.smoothstep(zone,3,3.25));
      falls.children.forEach((strand,i) => {
        const height = 21+Math.sin(i*4+time*5);
        strand.scale.set(.68,height,.6);
        strand.position.y = height/2;
      });
    }
  };
}

export function createOceanWorld(scene, compact = false) {
  scene.fog = new THREE.FogExp2(0xc1f2ff, .0068);
  const light = new THREE.DirectionalLight(0xfff4cb, 2.2);
  light.position.set(-5,9,4);
  const ambient = new THREE.HemisphereLight(0xffffff,0x6fc4ff,1.8);
  scene.add(light, ambient);
  const uniforms = {
    travel: {value:0}, clock: {value:0}, ripples: {value:makeRipples(compact)},
    bird: {value:new THREE.Vector3()}, sunDir:{value:new THREE.Vector3()}, night:{value:0},
    moonDir:{value:new THREE.Vector3()}, sunPower:{value:1}, moonPower:{value:0},
    sunColor:{value:new THREE.Color()}, moonColor:{value:skies[4].sunlight},
    horizon:{value:scene.fog.color}, zenith:{value:new THREE.Color()},
    deep:{value:new THREE.Color()}, shallow:{value:new THREE.Color()},
    sunlight:{value:light.color}
  };
  const sky = createSky(uniforms);
  // Draw the water before the sky so depth testing can skip the hidden sky.
  sky.renderOrder = 2;
  const water = createWater(uniforms, compact);
  water.renderOrder = 1;
  scene.add(sky,water);
  const landmarks = makeLandmarks(scene);
  const {prepare,move} = scenery(scene);
  function update(camera,distance,time,position,zone = 1, demo = false) {
    // Crossfade on both sides of each 2 km marker.
    const phase = Math.max(0,zone - .5);
    const index = Math.floor(phase);
    const a = skies[index], b = skies[Math.min(index+1, skies.length-1)];
    const mix = THREE.MathUtils.smoothstep(phase-index,.22,.78);
    for (const key of ["deep","shallow","horizon","zenith","sunlight"]) {
      uniforms[key].value.lerpColors(a[key],b[key],mix);
    }
    ambient.color.lerpColors(a.ambient,b.ambient,mix);
    const night = uniforms.night.value = index === 4 ? 1 : index === 3 ? mix : 0;
    ambient.intensity = 1.8 - night*1.25;
    light.intensity = 2.2 - night*1.45;
    // The moon clears the horizon before sunset. Keep both in view in portrait.
    const sunX = -Math.min(.52, camera.aspect*.44);
    const moonX = Math.min(.61, camera.aspect*.54);
    const sunHeight = zone < 3.22 ? THREE.MathUtils.lerp(a.height,b.height,mix)
      : THREE.MathUtils.lerp(skies[3].height,skies[4].height,THREE.MathUtils.smoothstep(zone,3.22,4.22));
    const moonHeight = THREE.MathUtils.lerp(-.06,.27,THREE.MathUtils.smoothstep(zone,2.98,4.5));
    uniforms.sunDir.value.set(sunX,sunHeight,-1).normalize();
    uniforms.moonDir.value.set(moonX,moonHeight,-1).normalize();
    uniforms.sunColor.value.copy(index < 3 ? light.color : skies[3].sunlight);
    uniforms.sunPower.value = THREE.MathUtils.smoothstep(sunHeight,-.05,.045);
    uniforms.moonPower.value = THREE.MathUtils.smoothstep(moonHeight,-.035,.035)*(.32+.68*night);
    uniforms.travel.value = distance;
    uniforms.clock.value = time;
    uniforms.bird.value.copy(position);
    sky.position.copy(camera.position);
    const cliffs = THREE.MathUtils.smoothstep(zone,1.7,2.1) * (1-THREE.MathUtils.smoothstep(zone,2.9,3.3));
    move(demo ? distance%448 : distance,cliffs);
    landmarks(distance,time,zone,demo,camera);
  }
  return {prepare,update,night:uniforms.night};
}
