import * as THREE from "./vendor/three.module.js";

const TAU = 2 * Math.PI;
const { randFloat: random } = THREE.MathUtils;

// A camera-centred sky dome leaves the full depth range available for scenery.
function backdrop(stage, uniforms) {
  const material = new THREE.ShaderMaterial({
    uniforms, side: THREE.BackSide, depthWrite: false,
    defines: { [stage.toUpperCase()]: 1 },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position, 1.);
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform float clock, travel;
      float hash(vec2 p) {
        vec3 a = fract(vec3(p.xyx) * .1031);
        a += dot(a, a.yzx + 33.33);
        return fract((a.x + a.y) * a.z);
      }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f*f*(3.-2.*f);
        return mix(mix(hash(i), hash(i+vec2(1,0)), f.x),
                   mix(hash(i+vec2(0,1)), hash(i+1.), f.x), f.y);
      }
      void main() {
        vec3 d = normalize(ray);
        vec2 p = d.xy / max(.2,-d.z);
        #ifdef SEA
          float h = smoothstep(-.42,.53,p.y);
          vec3 color = mix(vec3(.002,.014,.087),vec3(.005,.34,.49),h*h);
          vec2 uv = vec2(p.x-.42*p.y,p.y);
          float shafts = noise(vec2(uv.x*16.,clock*.18))*.72
                       + noise(vec2(uv.x*49.,clock*.29))*.28;
          color += vec3(.18,.52,.59)*pow(shafts,3.)*smoothstep(-.34,.6,p.y);
          vec2 surface = d.xz/max(.06,d.y)*vec2(2.,4.) + vec2(clock*.18,-travel*.06);
          float wave = noise(surface) + .35*noise(surface*2.7+clock*.34);
          color += vec3(.24,.68,.69)*smoothstep(.06,.63,p.y)*smoothstep(.6,1.28,wave);
          color += vec3(.23,.56,.57)*pow(max(0.,dot(d,normalize(vec3(-.27,.58,-1.)))),23.);
        #else
          #ifdef SKY
            vec3 color = mix(vec3(.018,.12,.54),vec3(.1,.48,1.),smoothstep(-.52,.05,p.y));
            color = mix(color,vec3(.47,.88,1.),smoothstep(-.02,.63,p.y));
            vec2 sun = vec2(.49,.28);
            vec3 sunlight = vec3(.85,.75,.49);
          #else
            vec3 color = mix(vec3(.28,.055,.13),vec3(1.,.32,.15),smoothstep(-.52,-.02,p.y));
            color = mix(color,vec3(1.,.67,.32),smoothstep(-.05,.23,p.y));
            color = mix(color,vec3(.77,.31,.44),smoothstep(.22,.76,p.y));
            vec2 sun = vec2(.26,.155);
            vec3 sunlight = vec3(1.,.73,.42);
          #endif
          vec2 uv = p * vec2(3.4,24.) + vec2(clock*.025,0.);
          float haze = noise(uv) + .38*noise(uv*2.3);
          color = mix(color,vec3(1.,.94,.86),smoothstep(.78,1.3,haze)*.43*smoothstep(.03,.23,p.y));
          float r = length(p-sun);
          color += sunlight*(.37*exp(-r*7.) + .42*exp(-r*23.) + 1.-smoothstep(.061,.064,r));
        #endif
        gl_FragColor = vec4(color,1.);
        #include <colorspace_fragment>
      }`
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(260,32,16),material);
  dome.renderOrder = -100;
  dome.frustumCulled = false;
  return dome;
}

// Each batch is one draw call, with travel and recycling handled on the GPU.
// Parts of one object share an anchor, so they wrap to the horizon together.
function batch(group, uniforms, geometry, haze, surface = "", movement = "") {
  const parts = [];
  const transform = new THREE.Object3D();
  function add(anchor, xyz, scale, tint, rotation = [0,0,0]) {
    transform.position.set(...xyz);
    transform.scale.set(...scale);
    transform.rotation.set(...rotation);
    transform.updateMatrix();
    parts.push({ anchor, matrix: transform.matrix.clone(), tint });
  }
  function build() {
    const material = new THREE.ShaderMaterial({
      uniforms: { ...uniforms, haze: { value: new THREE.Color(haze) } },
      transparent: true,
      vertexShader: `
        attribute vec3 flow;
        uniform float travel, clock;
        varying vec3 N, local, world, size, tint;
        varying float seed, dist;
        void main() {
          float z = 32. - mod(32.-flow.x-travel*flow.y,184.);
          seed = flow.z;
          local = position;
          size = vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vec3 p = (instanceMatrix*vec4(position,1.)).xyz;
          p.z += z;
          ${movement}
          world = p;
          N = normalize(mat3(instanceMatrix)*(normal/(size*size)));
          tint = instanceColor;
          vec4 eye = viewMatrix*vec4(p,1.);
          dist = -eye.z;
          gl_Position = projectionMatrix*eye;
        }`,
      fragmentShader: `
        uniform vec3 haze;
        uniform float playerZ, clock, travel;
        varying vec3 N, local, world, size, tint;
        varying float seed, dist;
        void main() {
          float alpha = (1.-smoothstep(playerZ,playerZ+7.,world.z))*(1.-smoothstep(103.,146.,dist));
          if (alpha < .005) discard;
          vec3 n = normalize(N);
          float light = max(0.,dot(n,normalize(vec3(.54,.86,.35))));
          vec3 color = tint*(.5+.65*light);
          ${surface}
          float mist = smoothstep(14.,138.,dist);
          gl_FragColor = vec4(mix(color,haze,mist*.92),alpha);
          #include <colorspace_fragment>
        }`
    });
    const mesh = new THREE.InstancedMesh(geometry,material,parts.length);
    geometry.setAttribute("flow",new THREE.InstancedBufferAttribute(
      new Float32Array(parts.flatMap(part=>part.anchor)),3
    ));
    parts.forEach(({matrix,tint},i)=>{
      mesh.setMatrixAt(i,matrix);
      mesh.setColorAt(i,new THREE.Color(tint));
    });
    mesh.frustumCulled = false;
    mesh.renderOrder = -12;
    group.add(mesh);
  }
  return { add, build };
}

function sky(group, uniforms) {
  const mist = 0xb6e2ff;
  const clouds = batch(group,uniforms,new THREE.SphereGeometry(1,16,10),mist,`
    float shade = smoothstep(-1.,.8,n.y+.36*n.x);
    color = mix(vec3(.38,.62,.91),vec3(1.,1.,.99),shade);
    color += .16*pow(1.-max(0.,dot(n,normalize(cameraPosition-world))),2.);
  `,`p.y += .32*sin(clock*.46+seed);`);
  for (let i=0;i<22;i++) {
    const side = i%2 ? 1 : -1;
    const anchor = [-i*8.25, .34 + (i%5)*.08, i];
    const x = side*random(19,36);
    const y = i%3 ? random(6,15) : random(-12,-7);
    for (let j=-2;j<=2;j++) {
      const r = (4.8-Math.abs(j)*1.3)*random(.8,1.24);
      clouds.add(anchor,[x+j*3.3,y+r*.41,random(-1,1)],[r*1.45,r,r*1.2],0xffffff);
    }
  }
  clouds.build();

  const bob = `p.y += .46*sin(.8*clock+seed);`;
  const balloons = batch(group,uniforms,new THREE.SphereGeometry(1,48,26),mist,`
    float panel = atan(local.z,local.x)*6.;
    float seam = cos(panel);
    vec3 silk = mix(tint,vec3(1.,.88,.58),smoothstep(-.04,.04,seam));
    if (abs(local.y+.22)<.042 || abs(local.y-.47)<.044) silk=vec3(1.,.66,.08);
    color = silk*(.43+.68*light)*(.85+.15*abs(seam));
    color += vec3(.27,.07,.01)*smoothstep(.55,1.,-local.y);
  `,bob);
  const baskets = batch(group,uniforms,new THREE.BoxGeometry(),mist,"",bob);
  for (let i=0;i<6;i++) {
    const anchor = [-10-i*30,.64,i*3];
    const x = (i%2 ? 1 : -1)*random(10.5,14.5);
    const y = 3+Math.sin(i*4)*3.7;
    balloons.add(anchor,[x,y,0],[2,2.55,2],[0xf93c45,0xff7716,0x2074de][i%3]);
    baskets.add(anchor,[x,y-3.1,0],[.85,.63,.7],0x996044);
    baskets.add(anchor,[x,y-2.82,0],[.91,.13,.76],0xffbc53);
    for(const sign of [-1,1]) {
      baskets.add(anchor,[x+sign*.51,y-2.47,0],[.048,.96,.048],0x502932,[0,0,-sign*.32]);
    }
  }
  balloons.build();
  baskets.build();
}

function sea(group, uniforms) {
  const haze = 0x0b5283;
  const reef = batch(group,uniforms,new THREE.DodecahedronGeometry(1,0),haze,`
    float ripple = sin(world.x*2.+clock)+cos((world.z-travel*.84)*2.+clock*.86);
    color += vec3(.02,.2,.23)*pow(max(0.,1.-abs(ripple)),4.)*light;
  `);
  const coral = batch(group,uniforms,new THREE.CylinderGeometry(.68,1,1,7),haze,`
    color += tint*.32*smoothstep(-.5,.5,local.y);
  `,`p.x += .16*sin(clock*1.4+seed)*smoothstep(-6.,-1.,p.y);`);
  for (let i=0;i<24;i++) {
    const anchor = [-4-i*7.6,.84,i];
    const x = (i%2 ? 1 : -1)*random(11.5,15.5);
    const y = random(-6.7,-4.7);
    reef.add(anchor,[x,y-3,0],[5.3,4.2,6.7],0x126086);
    reef.add(anchor,[x,y-.56,0],[4.3,1.67,4.8],0x1d9b99);
    for (let k=0;k<4;k++) {
      const base = x+random(-2.8,2.8);
      const z = random(-3,3);
      const tint = [0xff6362,0xffbc4b,0xd451cf,0x34edbb][(i+k)%4];
      const length = random(1.7,4.8);
      coral.add(anchor,[base,y+length*.5,z],[.23,length,.22],tint);
      for (const sign of [-1,1]) {
        const branch = y+length*random(.38,.7);
        coral.add(anchor,[base+sign*.44,branch,z],[.16,1.4,.16],tint,[0,0,-sign*.78]);
        coral.add(anchor,[base+sign*.91,branch+.98,z],[.125,1.22,.13],tint);
      }
    }
  }
  reef.build();
  coral.build();

  const swim = `
    p.y += .42*sin(clock*1.8+seed);
    p.x += .47*cos(clock*1.15+seed);
    p.z += .13*sin(clock*6.+seed+p.x*3.);
  `;
  const shoal = batch(group,uniforms,new THREE.SphereGeometry(1,10,6),haze,`
    color = mix(tint,vec3(.76,.97,1.),smoothstep(.15,.75,-local.y))*(.55+light*.64);
    if (abs(local.x)<.61 && cos(local.x*16.)>.62) color *= .48;
    if (distance(vec2(-sign(world.x)*local.x,local.y),vec2(.61,.15))<.14) color=vec3(.01,.02,.08);
  `,swim);
  const fins = batch(group,uniforms,new THREE.ConeGeometry(1,1,5),haze,"",swim);
  for (let i=0;i<8;i++) {
    const side = i%2 ? 1 : -1;
    for (let k=0;k<10;k++) {
      const anchor = [-8-i*22,.74,i+k*.18];
      const x = side*random(9,15), y = 3.1+2.35*Math.sin(i*2.6)+random(-1.6,1.6);
      const z = random(-4,4);
      const r = random(.46,.89);
      shoal.add(anchor,[x,y,z],[r,r*.49,r*.27],i%3 ? 0x44d5ff : 0xffa91d);
      fins.add(anchor,[x+side*r,y,z],[r*.46,r*.69,r*.1],0xffa42f,[0,0,side*1.57]);
    }
  }
  shoal.build();
  fins.build();
}

function city(group, uniforms) {
  const haze = 0xf29f85;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(210,208).rotateX(-Math.PI/2),
    new THREE.ShaderMaterial({
      uniforms,
      vertexShader: `
        varying vec3 world;
        void main() {
          world = (modelMatrix*vec4(position,1.)).xyz;
          gl_Position = projectionMatrix*viewMatrix*vec4(world,1.);
        }`,
      fragmentShader: `
        uniform float travel;
        varying vec3 world;
        void main() {
          float x = abs(world.x);
          float z = world.z - travel*.78;
          float depth = length(cameraPosition-world);
          vec3 color = vec3(.095,.062,.119);
          if (x>7.) {
            color = vec3(.31,.17,.186);
            float joint = min(fract(z*.38),fract((x-7.)*.54));
            color *= .8 + .2*smoothstep(0.,.04,joint);
            if (x<7.22) color = vec3(.76,.46,.31);
          } else if (abs(x-6.52)<.064 || (abs(x-4.)<.08 && mod(z,6.)<2.4)) {
            color = vec3(.95,.59,.21);
          }
          color += vec3(.35,.105,.03)*exp(-abs(x-7.5)*.7);
          color = mix(color,vec3(.91,.34,.24),smoothstep(5.,106.,depth));
          gl_FragColor = vec4(color,1.);
          #include <colorspace_fragment>
        }`
    }));
  ground.position.set(0,-4.72,-72);
  group.add(ground);
  const towers = batch(group,uniforms,new THREE.BoxGeometry(),haze,`
    vec2 wall = vec2(abs(n.x)>.5 ? local.z*size.z : local.x*size.x,local.y*size.y);
    vec2 grid = wall*vec2(.73,.78);
    vec2 cell = abs(fract(grid)-.5);
    float id = fract(sin(dot(floor(grid),vec2(23.3,54.9))+seed)*3892.7);
    float windowMask = (1.-smoothstep(.29,.36,cell.x))*(1.-smoothstep(.23,.31,cell.y));
    float reflection = smoothstep(-.52,.57,local.y+.18*local.x);
    vec3 glass = mix(tint*.54,vec3(.87,.38,.24),reflection*.65);
    glass = mix(glass,vec3(1.,.73,.33),step(.72,id)*.89);
    color = tint*(.47+light*.87) + vec3(.16,.066,.04)*reflection;
    if (abs(n.y)<.2 && local.y<.46) color = mix(color,glass,windowMask);
    color += vec3(.24,.095,.02)*max(0.,n.x)*reflection;
  `);
  const trim = batch(group,uniforms,new THREE.BoxGeometry(),haze,`
    if(tint.r>.8) color=tint*(1.15+.22*sin(clock*3.+seed));
  `);
  const trees = batch(group,uniforms,new THREE.DodecahedronGeometry(1,0),haze,`
    color += vec3(.17,.065,.023)*light;
  `);
  for (let i=0;i<56;i++) {
    const side = i%2 ? 1 : -1;
    const far = i >= 28;
    const anchor = [-(i%28)*6.55 - (far ? 8 : 0),far ? .45 : .78,i];
    const x = side*(far ? random(32,45) : random(17.5,22));
    const h = far ? random(19,39) : random(9,23);
    const w = random(5.8,9.6);
    const top = h-9;
    towers.add(anchor,[x,h*.5-9,0],[w,h,8.6],[0x784961,0x494372,0x5a526a,0x95566a,0x51567d][i%5]);
    trim.add(anchor,[x,top,0],[w+.14,.37,8.78],0x563348);
    trim.add(anchor,[x,top+.57,0],[w*.55,.92,4.4],0x473549);
    if (i%3===0) {
      trim.add(anchor,[x,top+2.3,0],[.15,3.6,.15],0x53345a);
      trim.add(anchor,[x,top+4.1,0],[.31,.33,.31],0xff451c);
    }
    if (far) continue;
    const tx = side*9.4;
    const z = 5.2;
    trim.add(anchor,[tx,-3.8,z],[.32,3.8,.32],0x58374a);
    trees.add(anchor,[tx,-1.46,z],[1.32,2,1.34],i%3 ? 0x28785f : 0xdea138);
    trees.add(anchor,[tx+.7,-1.7,z],[1.1,1.33,.88],0x359362);
    trim.add(anchor,[side*8.1,-2.1,-1],[.12,5.4,.12],0x322c49);
    trim.add(anchor,[side*7.72,.57,-1],[.86,.14,.17],0x322c49);
    trim.add(anchor,[side*7.5,.41,-1],[.52,.18,.26],0xffdf76);
  }
  towers.build();
  trees.build();
  trim.build();
}

export function createClassicScenery(stage, playerZ) {
  const group = new THREE.Group();
  const uniforms = {
    travel: { value: 0 }, clock: { value: 0 }, playerZ: { value: playerZ }
  };
  group.add(backdrop(stage,uniforms));
  const build = {sky,sea,city}[stage];
  build(group,uniforms);
  group.userData.update = (dt,speed) => {
    uniforms.travel.value += dt*speed;
    uniforms.clock.value += dt;
  };
  return group;
}
