import * as THREE from 'three';

/* The landing scene from the original site: a red tunnel you fly through as you scroll, with particles
   and a point-cloud core that morphs between a cube and a diamond. Navigation triggers a warp. */
export function initScene(canvas) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, small = innerWidth < 860;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog(0x140206, 8, 70);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 120); scene.add(camera);
  const COUNT = 34, GAP = 3.6, L = COUNT * GAP, SIDES = 8, R = 7;

  const circle = Array.from({ length: SIDES }, (_, i) => { const a = (i / SIDES) * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * R, Math.sin(a) * R, 0); });
  const ringGeo = new THREE.BufferGeometry().setFromPoints(circle);
  const rings = Array.from({ length: COUNT }, () => { const r = new THREE.LineLoop(ringGeo, new THREE.LineBasicMaterial({ color: 0xe8222f, transparent: true })); scene.add(r); return r; });
  const beamMat = new THREE.LineBasicMaterial({ color: 0x8a0f1c, transparent: true, opacity: 0.35 });
  scene.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(circle.flatMap((p) => [p, new THREE.Vector3(p.x, p.y, -L)])), beamMat));

  const PN = small ? 700 : 1400, pp = new Float32Array(PN * 3);
  for (let i = 0; i < PN; i++) { const a = Math.random() * Math.PI * 2, r = 1.5 + Math.random() * 5.2; pp.set([Math.cos(a) * r, Math.sin(a) * r, -Math.random() * L], i * 3); }
  const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3));
  const pm = new THREE.PointsMaterial({ color: 0xe8222f, size: 0.075, transparent: true, opacity: 0.9, depthWrite: false });
  const dustA = new THREE.Points(pg, pm), dustB = new THREE.Points(pg, pm); scene.add(dustA, dustB);

  const dirs = new THREE.IcosahedronGeometry(1, 9).attributes.position.array, cube = new Float32Array(dirs.length), gem = new Float32Array(dirs.length);
  for (let i = 0; i < dirs.length; i += 3) {
    const x = dirs[i], y = dirs[i + 1], z = dirs[i + 2], m = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)), s = Math.abs(x) + Math.abs(y) + Math.abs(z);
    cube.set([(x / m) * 1.2, (y / m) * 1.2, (z / m) * 1.2], i); gem.set([(x / s) * 1.7, (y / s) * 2.2, (z / s) * 1.7], i);
  }
  const cpos = cube.slice(), cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cpos, 3));
  const cmat = new THREE.PointsMaterial({ color: 0xff3b47, size: 0.055, transparent: true, depthWrite: false });
  const core = new THREE.Points(cg, cmat), wrap = new THREE.Group(); core.frustumCulled = false; wrap.add(core); camera.add(wrap);

  let w = 0, h = 0, mx = 0, my = 0, warp = 0, warpT = 0, raf = 0, dead = false;
  const clock = new THREE.Clock();
  function frame() {
    const t = reduce ? 2 : clock.getElapsedTime(); warp += (warpT - warp) * 0.045;
    const d = scrollY * 0.012 + warp + t * 0.9, fade = Math.max(0, 1 - scrollY / (h * 0.9)), home = !!document.querySelector('.hero');
    const calm = home ? 0.22 + 0.78 * fade : 0.22;                       // quiet behind body text
    rings.forEach((r, i) => { const z = -((((i * GAP - d) % L) + L) % L); r.position.z = z; r.rotation.z = i * 0.11 + t * 0.06; r.material.opacity = 0.85 * calm * THREE.MathUtils.smoothstep(-z, 0.3, 3.5); });
    beamMat.opacity = 0.35 * calm; pm.opacity = 0.9 * Math.max(0.35, calm);
    const off = d % L; dustA.position.z = off; dustB.position.z = off - L;
    wrap.visible = home && fade > 0.01;
    if (wrap.visible) {
      const s = Math.min(1, Math.max(0, 0.5 + Math.sin(t * 0.55) * 3)), m = s * s * (3 - 2 * s);
      for (let i = 0; i < cpos.length; i++) cpos[i] = cube[i] + (gem[i] - cube[i]) * m;
      cg.attributes.position.needsUpdate = true; core.rotation.set(t * 0.2, t * 0.35, 0); cmat.opacity = 0.95 * fade;
      const desk = w > 940; wrap.position.set(desk ? 4.3 : 0, desk ? 0.1 : 2.6, -9 - (1 - fade) * 6); wrap.scale.setScalar(desk ? 1.45 : 0.62);
    }
    camera.rotation.y += (-mx * 0.25 - camera.rotation.y) * 0.05; camera.rotation.x += (-my * 0.18 - camera.rotation.x) * 0.05; camera.rotation.z = Math.sin(t * 0.2) * 0.04;
    renderer.render(scene, camera);
  }
  const loop = () => { raf = 0; if (dead || document.hidden) return; frame(); if (!reduce) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const resize = () => { w = document.documentElement.clientWidth; h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); wake(); };
  resize(); addEventListener('resize', resize); document.addEventListener('visibilitychange', wake); if (reduce) addEventListener('scroll', wake, { passive: true });
  if (matchMedia('(hover:hover)').matches && !reduce) addEventListener('pointermove', (e) => { mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5; }, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; canvas.hidden = true; });
  return { warp: (n = 22) => { if (!reduce) warpT += n; }, wake };
}
