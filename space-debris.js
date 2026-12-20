import * as THREE from "./vendor/three.module.js";

const { randFloat, smoothstep } = THREE.MathUtils;

// Displace the sphere in object space so the craters change the silhouette, too.
function carvedRock(seed, detail) {
  const geo = new THREE.IcosahedronGeometry(1, detail);
  const positions = geo.attributes.position;
  const points = new THREE.Vector3();
  const pits = Array.from({length: 16}, (_, i) => {
    const y = 1 - (i + .5) / 8;
    const radius = Math.sqrt(1 - y*y);
    const angle = i * 2.4 + seed;
    return {
      center: new THREE.Vector3(radius * Math.cos(angle), y, radius * Math.sin(angle)),
      size: .11 + .24 * (.5 + .5 * Math.sin(i * 13.9 + seed))
    };
  });
  const shades = [];
  for (let i = 0; i < positions.count; i++) {
    points.fromBufferAttribute(positions, i);
    const { x, y, z } = points;
    const ridges = Math.sin(4*x + seed) * Math.cos(5*y - 2*z)
      + .6 * Math.cos(7*z + 4*y) * Math.sin(6*x + 5*y + seed);
    const grit = Math.sin(17*x + 11*z + 2*ridges) * Math.sin(14*y - 9*z + seed + 3*ridges);
    let r = 1 + .12*ridges + .019*grit;
    let shade = .82 + .1*ridges + .085*grit;
    for (const pit of pits) {
      const d = points.distanceTo(pit.center) / pit.size;
      if (d > 1.35) continue;
      const bowl = 1 - smoothstep(d, .38, .98);
      const lip = 1 - smoothstep(Math.abs(d - 1), 0, .34);
      r += pit.size * (.16 * lip - .46 * bowl);
      shade += .24 * lip - .38 * bowl;
    }
    positions.setXYZ(i, x * r, y * r, z * r);
    shades.push(shade);
  }
  geo.setAttribute("shade", new THREE.Float32BufferAttribute(shades, 1));
  geo.computeVertexNormals();
  return geo;
}

function rockMaterial(visibility, heat = 0) {
  return new THREE.ShaderMaterial({
    transparent: true,
    uniforms: { visibility, heat: {value: heat} },
    vertexShader: `
      attribute float shade;
      varying vec3 stone, n, eye;
      varying float albedo;
      void main(){
        vec4 local = vec4(position,1.);
        vec3 direction = normalize(normal + .54 * normalize(position));
        #ifdef USE_INSTANCING
          local = instanceMatrix * local;
          direction = mat3(instanceMatrix) * direction;
        #endif
        vec4 view = modelViewMatrix * local;
        stone = position;
        albedo = shade;
        n = normalMatrix * direction;
        eye = -view.xyz;
        gl_Position = projectionMatrix * view;
      }`,
    fragmentShader: `
      uniform float visibility, heat;
      varying vec3 stone, n, eye;
      varying float albedo;
      float hash(vec3 p){
        p = fract(p * .1031);
        p += dot(p, p.yzx + 33.33);
        return fract((p.x + p.y) * p.z);
      }
      void main(){
        vec3 N = normalize(n);
        float rim = pow(1.-clamp(dot(N,normalize(eye)),0.,1.), 2.6);
        float key = max(0.,dot(N,normalize(vec3(-.85,.76,.38))));
        float edge = max(0.,dot(N,normalize(vec3(.8,.35,-.25))));
        float grain = hash(floor(stone * 92.)) + hash(floor(stone * 39.)) - 1.;
        float detail = 1. + grain * .43 * (1.-smoothstep(.008,.04,length(fwidth(stone))));
        vec3 rock = vec3(.029,.021,.066) + vec3(.50,.58,.73)*key*key;
        rock += vec3(.29,.105,.62)*edge*edge + rim*vec3(.15,.33,.61);
        rock *= albedo * detail;
        rock += heat * vec3(1.,.28,.035) * (.16 + rim*2. + max(0.,-N.y)*1.3);
        gl_FragColor = vec4(rock, visibility);
        #include <colorspace_fragment>
      }`
  });
}

// Project the flight axis onto the camera-facing quad. Keep the glow round
// while the trail points back toward the course's vanishing point.
function cometTrail(visibility, time) {
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { visibility, time },
    vertexShader: `
      varying vec2 coord;
      varying float lengthOnScreen;
      void main(){
        vec3 head = modelViewMatrix[3].xyz;
        vec3 tail = head - 22. * modelViewMatrix[2].xyz;
        float scale = length(modelViewMatrix[0].xyz);
        vec2 path = (tail.xy * (head.z/tail.z) - head.xy) / scale;
        lengthOnScreen = max(length(path),.001);
        vec2 axis = path / lengthOnScreen;
        coord = vec2((uv.x-.5)*6., mix(-3.,max(3.,lengthOnScreen),uv.y));
        head.xy += scale * (vec2(axis.y,-axis.x)*coord.x + axis*coord.y);
        gl_Position = projectionMatrix * vec4(head,1.);
      }`,
    fragmentShader: `
      varying vec2 coord;
      varying float lengthOnScreen;
      uniform float visibility, time;
      void main(){
        float x = coord.x, y = coord.y;
        float r = length(coord);
        float t = max(y,0.) * 9. / lengthOnScreen;
        float falloff = (1.-smoothstep(.1,9.,t))*smoothstep(-.32,.45,y);
        float a = x + .025*t*sin(t*.92-time*2.6) + .012*t*cos(t*2.-time*4.);
        float width = .44 + t*.17;
        float s = a / width;
        float rays = .5+.5*sin(s*16. + sin(s*9.-time*3.+t)*2.);
        float pulse = .9 + .1*sin(t*6. - time*12.);
        vec3 plume = vec3(.165,.035,.8)*exp(-s*s*.7);
        plume += vec3(.21,.17,.9)*exp(-s*s*2.)*rays;
        plume += vec3(.65,.74,1.)*exp(-s*s*22.)*exp(-t*.32);
        float strand = (x-.42*sin(t*.51)-.11*t)/(.06+.025*t);
        plume += vec3(.95,.48,.22)*exp(-strand*strand)*exp(-t*.38);
        vec3 glow = vec3(.6,.09,.95)*exp(-r*r*.89)
          + vec3(1.,.38,.065)*exp(-r*r*2.9)*1.7
          + vec3(1.,.87,.55)*exp(-r*r*9.);
        float spark = exp(-abs(x)*2.2 - abs(y)*42.);
        vec3 light = glow + spark*vec3(1.,.8,.55) + plume*falloff*pulse;
        gl_FragColor = vec4(light,visibility*(1.-smoothstep(2.,3.,abs(x))));
      }`
  });
  const plane = new THREE.PlaneGeometry(6,6);
  const mesh = new THREE.Mesh(plane,material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -3;
  return mesh;
}

function cometDust(visibility, time) {
  const geo = new THREE.BufferGeometry();
  const points = [];
  for (let i = 0; i < 64; i++) points.push(randFloat(-1,1),Math.random(),Math.random());
  geo.setAttribute("position",new THREE.Float32BufferAttribute(points,3));
  const material = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    uniforms: { visibility, time },
    vertexShader: `
      uniform float time;
      varying float alpha, tint;
      void main(){
        float t = fract(position.y+time*(.31+.27*position.z));
        float angle = position.z * 6.28318;
        vec2 offset = vec2(cos(angle),sin(angle))*position.x*(.45+1.5*t);
        vec4 v = modelViewMatrix * vec4(offset,-22.*t,1.);
        gl_Position = projectionMatrix * v;
        gl_PointSize = clamp((35.+position.z*80.)/-v.z,1.,6.);
        alpha = (1.-t)*(.65+.35*sin(34.*t));
        tint = position.z;
      }`,
    fragmentShader: `
      uniform float visibility;
      varying float alpha, tint;
      void main(){
        float f = 1.-smoothstep(.05,.5,length(gl_PointCoord-.5));
        gl_FragColor = vec4(mix(vec3(.47,.75,1.),vec3(1.,.75,.37),step(.74,tint)),f*alpha*visibility);
      }`
  });
  const dust = new THREE.Points(geo,material);
  dust.frustumCulled = false;
  dust.renderOrder = -2;
  return dust;
}

export function createSpaceDebris(playerZ) {
  const field = new THREE.Group();
  const shapes = [carvedRock(1,16),carvedRock(3,13),carvedRock(7,15)];
  const pebble = carvedRock(9,3);
  const count = 12;
  const span = 152;
  const pieces = Array.from({length:count},(_,i)=>{
    const side = i % 2 ? 1 : -1;
    const comet = i % 3 === 1;
    const visibility = {value:1};
    const time = {value:i};
    const cluster = new THREE.Group();
    const rock = new THREE.Mesh(shapes[i%3],rockMaterial(visibility,comet ? 1 : 0));
    rock.renderOrder = -5;
    cluster.add(rock);
    if (comet) {
      rock.scale.set(.46,.41,.4);
      cluster.add(cometTrail(visibility,time),cometDust(visibility,time));
    } else {
      const chips = new THREE.InstancedMesh(pebble,rock.material,9);
      const chip = new THREE.Object3D();
      for (let k=0;k<chips.count;k++) {
        chip.position.set(side*randFloat(-.4,2.6),randFloat(-2,2),randFloat(-2.5,2.5));
        chip.scale.setScalar(randFloat(.055,.27));
        chip.rotation.set(k,i,k+i);
        chip.updateMatrix();
        chips.setMatrixAt(k,chip.matrix);
      }
      chips.renderOrder = -5;
      cluster.add(chips);
    }
    function place() {
      const scale = comet ? randFloat(.85,1.26) : randFloat(.8,1.92);
      cluster.scale.setScalar(scale);
      cluster.position.x = side*(7.7 + scale*1.5 + randFloat(0,3.6));
      cluster.position.y = randFloat(-5.2,5.6);
      if (!comet) rock.scale.set(randFloat(.84,1.25),randFloat(.7,1.05),randFloat(.78,1.18));
    }
    place();
    rock.rotation.set(i,2*i,i*.5);
    cluster.position.z = -5 - i*span/count;
    field.add(cluster);
    const spin = side * randFloat(.28,.68);
    return (dt,speed)=>{
      time.value += dt;
      cluster.position.z += dt*speed*(comet ? 1.27 : .84);
      if (cluster.position.z > playerZ+10) {
        cluster.position.z -= span;
        place();
      }
      const z = cluster.position.z;
      visibility.value = smoothstep(z,-126,-38)*(1-smoothstep(z,playerZ,playerZ+8));
      cluster.visible = visibility.value > .005;
      rock.rotation.x += dt * spin;
      rock.rotation.y += dt * spin * 1.37;
    };
  });
  field.userData.update = (dt,speed) => {
    for (const step of pieces) step(dt,speed);
  };
  return field;
}
