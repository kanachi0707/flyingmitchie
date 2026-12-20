import * as THREE from "./vendor/three.module.js";

export const FINISH_SECONDS = 2.2;

function finishBanner() {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#0b214a";
  ctx.fillRect(0,0,1024,128);
  ctx.fillStyle = "#fffce4";
  for (const edge of [0,768]) {
    for (let i=0;i<32;i++) {
      const row = Math.floor(i/8);
      if ((i+row)%2) ctx.fillRect(edge+i%8*32,row*32,32,32);
    }
  }
  ctx.textAlign = "center";
  ctx.font = "italic 900 102px sans-serif";
  ctx.fillStyle = "#ffe461";
  ctx.fillText("FINISH",512,101);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return new THREE.Mesh(new THREE.PlaneGeometry(36,4.5),
    new THREE.MeshBasicMaterial({map:texture}));
}

export function createFinish(scene) {
  const gate = new THREE.Group();
  const banner = finishBanner();
  banner.position.y = 20;
  gate.add(banner);
  const gold = new THREE.MeshBasicMaterial({color:0xffdb48});
  const white = new THREE.MeshBasicMaterial({color:0xfff9dd});
  const segment = new THREE.CylinderGeometry(.52,.52,2,10);
  for (const sign of [-1,1]) {
    for (let i=0;i<12;i++) {
      const bar = new THREE.Mesh(segment,i%2 ? white : gold);
      bar.position.set(sign*18,1+i*2,0);
      gate.add(bar);
    }
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(36,.23,.2),gold);
    stripe.position.y = 20+sign*2.25;
    gate.add(stripe);
  }
  scene.add(gate);

  const bursts = new THREE.Group();
  const colors = [0xffdf56,0x5ffaff,0xff6ea9,0x96ff87,0xfff3de];
  const rays = new THREE.BufferGeometry();
  const vertices = [];
  for (let i=0;i<84;i++) {
    const angle = i*2.4;
    const radius = Math.sqrt((i+1)/84);
    vertices.push(Math.cos(angle)*radius,Math.sin(angle)*radius,Math.sin(i*5)*.2);
  }
  rays.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
  for (const color of colors) {
    bursts.add(new THREE.Points(rays,new THREE.PointsMaterial({
      color, size:.22, transparent:true, depthWrite:false, fog:false,
      blending:THREE.AdditiveBlending
    })));
  }
  scene.add(bursts);
  return (remaining, elapsed, demo, x, y, aspect) => {
    gate.visible = !demo && remaining < 330 && elapsed < .45;
    gate.position.z = -remaining + elapsed*38;
    bursts.visible = !demo && elapsed>0;
    if (!bursts.visible) return;
    bursts.children.forEach((burst,i) => {
      const t = (elapsed-i*.24)/1.16;
      burst.visible = t>0 && t<1;
      if (!burst.visible) return;
      const side = i%2 ? 1 : -1;
      const spread = Math.min(1,aspect);
      burst.position.set(x*.95+side*(i===4 ? 3 : 11-i)*spread,
        y+5+i%3*2.8-5*t*t,-11);
      burst.scale.setScalar((1-(1-t)**3)*7);
      burst.material.opacity = 1-t*t;
    });
  };
}
