import * as THREE from "./vendor/three.module.js";

// Wrap the asymmetric white marking around the front half of the lathed body.
function bellyPatch(body, ivory) {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "white";
  ctx.beginPath();
  ctx.moveTo(256, 430);
  ctx.bezierCurveTo(373, 430, 400, 209, 586, 230);
  ctx.bezierCurveTo(593, 231, 595, 233, 592, 239);
  ctx.bezierCurveTo(553, 321, 598, 407, 768, 430);
  ctx.lineTo(768, 512);
  ctx.lineTo(256, 512);
  ctx.closePath();
  ctx.fill();

  const patch = body.clone();
  const { position, uv } = patch.attributes;
  for (let i = 0; i < position.count; i++) {
    uv.setY(i, (position.getY(i) + 1.5) / 3.06);
  }
  const material = ivory.clone();
  material.alphaMap = new THREE.CanvasTexture(canvas);
  material.alphaTest = 0.5;
  material.polygonOffset = true;
  material.polygonOffsetFactor = -1;
  material.polygonOffsetUnits = -1;
  return new THREE.Mesh(patch, material);
}

// The root stays on the collision plane. Only the inner rig banks and pitches.
export function createMitchie(scale) {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);
  rig.scale.setScalar(scale);

  const ink = new THREE.MeshBasicMaterial({ color: 0x32223e, side: THREE.BackSide });
  const plum = new THREE.MeshLambertMaterial({
    color: 0xe0adff, emissive: 0x572778, vertexColors: true
  });
  const gold = new THREE.MeshLambertMaterial({ color: 0xffc832, emissive: 0xcd7706 });
  const ivory = new THREE.MeshLambertMaterial({ color: 0xfffaff, emissive: 0xbeb1cf });
  const dark = new THREE.MeshBasicMaterial({ color: 0x291c36 });
  const ball = new THREE.SphereGeometry(1, 16, 12);

  // Bake a soft key light into the purple surfaces without lighting the gates.
  function shade(geometry) {
    const normals = geometry.attributes.normal;
    const colors = [];
    for (let i = 0; i < normals.count; i++) {
      const light = THREE.MathUtils.clamp(
        0.56 - 0.42 * normals.getX(i) + 0.53 * normals.getY(i) + 0.19 * normals.getZ(i), 0, 1
      );
      colors.push(0.48 + light, 0.32 + light, 0.66 + light * 0.64);
    }
    geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
    return geometry;
  }

  function part(parent, geometry, material, position, size, outline = 0) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.scale.set(...size);
    parent.add(mesh);
    if (outline) {
      const edge = new THREE.Mesh(geometry, ink);
      edge.scale.set(...size.map(axis => 1 + outline / axis));
      mesh.add(edge);
    }
    return mesh;
  }

  const profile = new THREE.SplineCurve([
    [0, -1.5], [0.62, -1.43], [1.08, -1.2], [1.28, -0.77],
    [1.23, -0.26], [1.02, 0.38], [0.88, 0.98], [0.56, 1.4], [0, 1.56]
  ].map(([x, y]) => new THREE.Vector2(x, y)));
  const body = shade(new THREE.LatheGeometry(profile.getPoints(32), 32));
  const torso = part(rig, body, plum, [0, 0, 0], [1, 1, 0.8], 0.044);
  torso.add(bellyPatch(body, ivory));
  const feather = shade(new THREE.SphereGeometry(1, 16, 12));
  // The tuft fans out from the scalp and ends in a broad, gently curved cap.
  const tuftShape = new THREE.Shape();
  tuftShape.moveTo(-0.36, -0.76);
  tuftShape.lineTo(-0.88, 0.73);
  tuftShape.quadraticCurveTo(-0.94, 0.9, -0.72, 0.92);
  tuftShape.quadraticCurveTo(0, 1.01, 0.72, 0.92);
  tuftShape.quadraticCurveTo(0.94, 0.9, 0.88, 0.73);
  tuftShape.lineTo(0.36, -0.76);
  tuftShape.closePath();
  const tuftGeometry = new THREE.ExtrudeGeometry(tuftShape, {
    depth: 1.4, bevelThickness: 0.3, bevelSize: 0.1, bevelSegments: 3, curveSegments: 6
  }).translate(0, 0, -0.7);
  const tuft = part(rig, shade(tuftGeometry), plum, [-0.3, 1.57, 0.05], [0.14, 0.215, 0.1], 0.034);
  const tail = part(rig, feather, plum, [0, -0.92, 0.89], [0.29, 0.18, 0.28], 0.026);
  tail.rotation.x = -0.45;
  part(rig, ball, gold, [0, 0.58, -0.78], [0.21, 0.11, 0.18], 0.018);

  const sides = [-1, 1].map(sign => {
    part(rig, ball, dark, [0.36 * sign, 0.83, -0.68], [0.078, 0.09, 0.062]);
    const shoulder = new THREE.Group();
    shoulder.position.set(sign * 0.87, -0.07, 0);
    rig.add(shoulder);
    part(shoulder, feather, plum, [sign * 0.43, 0, 0], [0.68, 0.245, 0.17], 0.036);
    part(shoulder, ball, ivory, [sign * 0.57, -0.135, 0.045], [0.41, 0.103, 0.126]);
    const foot = part(rig, ball, gold, [0.62 * sign, -1.39, 0.49], [0.275, 0.21, 0.27], 0.035);
    return { sign, shoulder, foot };
  });

  let phase = 0;
  function fly(delta, vx, vy, speed) {
    phase += delta * (5.8 + speed * 0.065);
    const beat = Math.sin(phase);
    const turn = Math.tanh(vx * 0.115);
    const climb = Math.tanh(vy * 0.11);
    const ease = 1 - Math.exp(-delta * 9);
    rig.position.y = scale * (2.06 - 0.09 * Math.cos(phase));
    rig.rotation.x += (-0.28 + climb * 0.24 - rig.rotation.x) * ease;
    rig.rotation.y += (-turn * 0.48 - rig.rotation.y) * ease;
    rig.rotation.z += (-turn * 0.35 - rig.rotation.z) * ease;
    tuft.rotation.z = 0.45 + 0.13 * Math.sin(phase - 0.55);
    for (const { sign, shoulder, foot } of sides) {
      shoulder.rotation.z = sign * (0.44 + beat * (0.46 + climb * 0.14)) - rig.rotation.z * 0.45;
      shoulder.rotation.y = -sign * (0.25 + speed * 0.006);
      foot.position.y = -1.39 + sign * Math.sin(phase - 0.8) * 0.055;
      foot.rotation.z = sign * (0.15 + beat * 0.1);
    }
  }

  function reset() {
    phase = 0;
    rig.rotation.set(-0.28, 0, 0);
    fly(0, 0, 0, 15);
  }
  reset();
  return { root, fly, reset };
}
