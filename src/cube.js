import * as THREE from 'three';

/* A 3 x 3 puzzle cube with a summit photograph on each face. It shuffles itself, solves, and shows the next side.
   Move the pointer (or a finger) across it and the layer underneath turns that way. Move off and it solves itself again. */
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
  const QUARTER = Math.PI / 2, STEP = 24;                    // STEP: pixels of pointer travel that turn a layer
  let queue = [], done = [], move = null, hold = 1.6, view = 0, yaw = VIEWS[0][1], pitch = VIEWS[0][0], seen = false, raf = 0, last = 0, T = 0, from = null, at = [0, 0], over = false, away = 0, tapped = null;
  const reset = () => cubies.forEach((c) => { rig.attach(c); c.position.set(...c.userData.home); c.quaternion.identity(); });
  const shuffle = () => { let p = -1; for (let i = 0; i < 6; i++) { let a; do a = (Math.random() * 3) | 0; while (a === p); p = a; queue.push([a, ((Math.random() * 3) | 0) - 1, Math.random() < 0.5 ? 1 : -1]); } };
  function turn(dt) {
    if (!move && !queue.length && !over && done.length) queue = done.slice().reverse().map(([a, l, d]) => [a, l, -d]);   // retrace every turn, so the photos come back
    if (!move && queue.length) { const m = queue.shift(), [a, l] = m; pivot.rotation.set(0, 0, 0); pivot.updateMatrixWorld(); cubies.filter((c) => Math.round(c.position[AX[a]]) === l).forEach((c) => pivot.attach(c)); move = { m, t: 0 }; }
    if (!move) { if (!over && (hold -= dt) < 0) { view = (view + 1) % VIEWS.length; hold = 3; shuffle(); } return; }
    const [a, l, d] = move.m; move.t = Math.min(1, move.t + dt / (over ? 0.24 : Math.min(0.42, 3 / (queue.length + 1)))); pivot.rotation[AX[a]] = ease(move.t) * d * QUARTER;
    if (move.t < 1) return;
    pivot.updateMatrixWorld(); [...pivot.children].forEach((c) => { rig.attach(c); c.position.round(); }); move = null;
    const b = done[done.length - 1]; if (b && b[0] === a && b[1] === l && b[2] === -d) done.pop(); else done.push([a, l, d]);
    box.dataset.turns = done.length; if (!done.length && !queue.length) { reset(); hold = 3; }
  }
  function step(dt) {
    T += dt; if (over && away && !move && performance.now() - away > 200) { if (hit(...at)) away = 0; else leave(); }
    if (!reduce) turn(dt);
    const [vp, vy] = VIEWS[view], gap = vy - yaw, k = reduce ? 1 : 1 - Math.exp(-dt * 2.6); yaw += Math.atan2(Math.sin(gap), Math.cos(gap)) * k; pitch += (vp - pitch) * k;
    rig.rotation.set(pitch, yaw + (reduce ? 0 : Math.sin(T * 0.6) * 0.09), 0); rig.position.y = reduce ? 0 : Math.sin(T * 0.9) * 0.08;
    renderer.render(scene, camera);
  }
  const ray = new THREE.Raycaster(), hit = (x, y) => { const r = box.getBoundingClientRect(); ray.setFromCamera(new THREE.Vector2(((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2), camera); return ray.intersectObjects(cubies)[0]; };
  // Which layer turns, and which way, when the pointer travels (dx, dy) across the face at this point?
  function swipe(h, dx, dy) {
    const axis = (v) => { const a = v.toArray(), i = [0, 1, 2].reduce((m, j) => (Math.abs(a[j]) > Math.abs(a[m]) ? j : m), 0); return [i, Math.sign(a[i])]; };
    const [n, ns] = axis(h.face.normal.clone().applyQuaternion(h.object.quaternion)), p = h.point.clone().project(camera); let best = null;
    [0, 1, 2].forEach((t) => {
      if (t === n) return; const e = new THREE.Vector3().setComponent(t, 0.5).applyQuaternion(rig.quaternion).add(h.point).project(camera), ex = (e.x - p.x) * box.clientWidth, ey = -(e.y - p.y) * box.clientHeight, dot = (ex * dx + ey * dy) / Math.hypot(ex, ey);
      if (!best || Math.abs(dot) > Math.abs(best.dot)) best = { t, dot };
    });
    const [a, s] = axis(new THREE.Vector3().setComponent(n, ns).cross(new THREE.Vector3().setComponent(best.t, Math.sign(best.dot))));
    return [a, Math.round(h.object.position.getComponent(a)), s];
  }
  const mv = (e) => {
    if (reduce) return; at = [e.clientX, e.clientY]; const h = hit(...at);
    if (!h) { from = null; if (over && !away) away = performance.now(); return; }
    away = 0; if (!over) { over = true; queue = []; } if (!from) { from = [e.clientX, e.clientY]; return; }
    const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (Math.hypot(dx, dy) < STEP) return;
    if (move) { from = [e.clientX - dx * 0.6, e.clientY - dy * 0.6]; return; }
    queue = [swipe(h, dx, dy)]; from = [e.clientX, e.clientY]; tapped = null; wake();
  };
  const leave = () => { over = false; away = 0; from = null; }, down = (e) => { tapped = e.pointerType === 'mouse' ? null : performance.now(); mv(e); };
  const up = (e) => { if (e.pointerType === 'mouse') return; leave(); if (tapped && e.type === 'pointerup' && performance.now() - tapped < 400 && !move && !done.length && !reduce) shuffle(); tapped = null; };
  const loop = (now) => { raf = 0; if (!seen || document.hidden) return; const dt = Math.min(Math.max((now - last) / 1000, 0.001), 0.04); last = now; step(dt); if (!reduce) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const size = () => { renderer.setSize(box.clientWidth, box.clientHeight, false); camera.aspect = box.clientWidth / box.clientHeight; camera.updateProjectionMatrix(); wake(); };
  box.addEventListener('pointerdown', down); box.addEventListener('pointermove', mv); box.addEventListener('pointerleave', leave); box.addEventListener('pointerup', up); box.addEventListener('pointercancel', up); document.addEventListener('visibilitychange', wake);
  const ro = new ResizeObserver(size); ro.observe(box); const io = new IntersectionObserver((es) => { const e = es[es.length - 1]; seen = e.isIntersecting; if (seen) wake(); }); io.observe(box);
  return () => { seen = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', wake); cubies.forEach((c) => c.geometry.dispose()); mats.forEach((m) => { m.map.dispose(); m.dispose(); }); renderer.dispose(); renderer.forceContextLoss(); };
}
