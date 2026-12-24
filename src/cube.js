import * as THREE from 'three';

/* A 3 x 3 puzzle cube with a summit photograph on each face. It shuffles itself, solves, and shows the next side.
   Drag to turn it; select it to shuffle again. */
export function mountCube(box, photos) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let renderer; try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch { box.style.backgroundImage = `url('${photos[0]}')`; box.classList.add('flat'); return () => {}; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); box.append(renderer.domElement);
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50); camera.position.z = 10.6;
  const rig = new THREE.Group(), pivot = new THREE.Group(); rig.add(pivot); scene.add(rig);
  const loader = new THREE.TextureLoader(), inner = new THREE.MeshBasicMaterial({ color: 0x7c0f1b });
  const mats = photos.slice(0, 6).map((src) => { const t = loader.load(src, () => wake()); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return new THREE.MeshBasicMaterial({ map: t }); });
  // for each box face: is this cubie on the outside, and which column and row of the photo does it carry?
  const FACE = [(x, y, z) => x === 1 && [1 - z, y + 1], (x, y, z) => x === -1 && [z + 1, y + 1], (x, y, z) => y === 1 && [x + 1, 1 - z], (x, y, z) => y === -1 && [x + 1, z + 1], (x, y, z) => z === 1 && [x + 1, y + 1], (x, y, z) => z === -1 && [1 - x, y + 1]];
  const cubies = [];
  for (let x = -1; x < 2; x++) for (let y = -1; y < 2; y++) for (let z = -1; z < 2; z++) {
    const g = new THREE.BoxGeometry(0.95, 0.95, 0.95), uv = g.attributes.uv;
    const m = FACE.map((f, k) => { const c = f(x, y, z); if (!c) return inner; for (let v = k * 4; v < k * 4 + 4; v++) uv.setXY(v, 1 / 6 + ((c[0] + uv.getX(v)) / 3) * (2 / 3), (c[1] + uv.getY(v)) / 3); return mats[k]; });
    const q = new THREE.Mesh(g, m); q.userData.home = [x, y, z]; q.position.set(x, y, z); rig.add(q); cubies.push(q);
  }
  const AX = ['x', 'y', 'z'], ease = (t) => t * t * (3 - 2 * t);
  const VIEWS = [[0.42, -0.62], [0.42, -2.19], [0.42, 2.52], [0.42, 0.95]];
  let queue = [], move = null, hold = 1.6, view = 0, yaw = VIEWS[0][1], pitch = VIEWS[0][0], dy = 0, dp = 0, seen = false, raf = 0, last = 0, T = 0, drag = null, moved = 0;
  const reset = () => cubies.forEach((c) => { rig.attach(c); c.position.set(...c.userData.home); c.quaternion.identity(); });
  const shuffle = () => { const s = []; let p = -1; for (let i = 0; i < 6; i++) { let a; do a = (Math.random() * 3) | 0; while (a === p); p = a; s.push([a, ((Math.random() * 3) | 0) - 1, Math.random() < 0.5 ? 1 : -1]); } queue = [...s, ...s.slice().reverse().map(([a, l, d]) => [a, l, -d])]; };
  function step(dt) {
    T += dt;
    if (!reduce) {
      if (!move && queue.length) { const [a, l, d] = queue.shift(); pivot.rotation.set(0, 0, 0); pivot.updateMatrixWorld(); cubies.filter((c) => Math.round(c.position[AX[a]]) === l).forEach((c) => pivot.attach(c)); move = { a, d, t: 0 }; }
      if (move) {
        move.t = Math.min(1, move.t + dt / 0.42); pivot.rotation[AX[move.a]] = ease(move.t) * move.d * Math.PI / 2;
        if (move.t === 1) { pivot.updateMatrixWorld(); [...pivot.children].forEach((c) => { rig.attach(c); c.position.round(); }); move = null; if (!queue.length) { reset(); hold = 3; } }
      } else if (!queue.length && drag === null && (hold -= dt) < 0) { view = (view + 1) % VIEWS.length; dy = dp = 0; shuffle(); }
    }
    const [vp, vy] = VIEWS[view]; let gap = vy + dy - yaw; if (drag === null && !dy) gap = Math.atan2(Math.sin(gap), Math.cos(gap));
    const k = reduce ? 1 : 1 - Math.exp(-dt * 2.6); yaw += gap * (drag !== null ? 0.35 : k); pitch += (vp + dp - pitch) * (drag !== null ? 0.35 : k);
    rig.rotation.set(pitch, yaw + (reduce ? 0 : Math.sin(T * 0.6) * 0.09), 0); rig.position.y = reduce ? 0 : Math.sin(T * 0.9) * 0.08;
    renderer.render(scene, camera);
  }
  const loop = (now) => { raf = 0; if (!seen || document.hidden) return; const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.04); last = now; step(dt); if (!reduce) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const size = () => { renderer.setSize(box.clientWidth, box.clientHeight, false); camera.aspect = box.clientWidth / box.clientHeight; camera.updateProjectionMatrix(); wake(); };
  const down = (e) => { drag = [e.clientX, e.clientY]; moved = 0; }, mv = (e) => { if (!drag) return; const x = e.clientX - drag[0], y = e.clientY - drag[1]; drag = [e.clientX, e.clientY]; moved += Math.abs(x) + Math.abs(y); dy += x * 0.01; dp = Math.max(-1.3, Math.min(0.6, dp + y * 0.007)); wake(); };
  const up = () => { if (!drag) return; drag = null; hold = Math.max(hold, 3); if (moved < 6 && !queue.length && !move && !reduce) shuffle(); };
  box.addEventListener('pointerdown', down); addEventListener('pointermove', mv); addEventListener('pointerup', up); addEventListener('pointercancel', up); document.addEventListener('visibilitychange', wake);
  const ro = new ResizeObserver(size); ro.observe(box); const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); }); io.observe(box);
  return () => { seen = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); removeEventListener('pointermove', mv); removeEventListener('pointerup', up); removeEventListener('pointercancel', up); document.removeEventListener('visibilitychange', wake); cubies.forEach((c) => c.geometry.dispose()); mats.forEach((m) => { m.map.dispose(); m.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); };
}
