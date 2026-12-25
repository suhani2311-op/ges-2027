import * as THREE from 'three';
import { POINTS, LAND } from './globe-data.js';

/* The landing scene from the original site: a red tunnel you fly through as you scroll, with particles
   and a dotted globe with routes that meet at Kharagpur. Navigation triggers a warp. */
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

  /* Globe, radius 1. It has its own scene and camera, drawn in a square area, so it stays perfectly round. */
  const gScene = new THREE.Scene(), gCam = new THREE.PerspectiveCamera(24, 1, 0.1, 40), HALF = 1.75; gCam.position.z = HALF / Math.tan((12 * Math.PI) / 180); renderer.autoClear = false;
  const disc = document.createElement('canvas'), pen = disc.getContext('2d'); disc.width = disc.height = 32; pen.fillStyle = '#fff'; pen.arc(16, 16, 15, 0, 7); pen.fill();
  const round = new THREE.CanvasTexture(disc);
  const at = (lat, lon, r = 1) => { const a = lat * Math.PI / 180, o = lon * Math.PI / 180; return new THREE.Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r); };
  const mask = Uint8Array.from(atob(LAND), (c) => c.charCodeAt(0)), land = [], sea = [], turn = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < POINTS; i++) { const y = 1 - (2 * (i + 0.5)) / POINTS, r = Math.sqrt(1 - y * y), a = i * turn; if (mask[i >> 3] & (1 << (i & 7))) land.push(Math.sin(a) * r, y, Math.cos(a) * r); else if (i % 3 === 0) sea.push(Math.sin(a) * r, y, Math.cos(a) * r); }
  const globe = new THREE.Group(), fades = [], sized = []; gScene.add(globe);
  const fade1 = (m, o) => { m.transparent = true; m.fog = false; fades.push([m, o]); return m; };
  const dots = (arr, color, size, o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3)); const p = new THREE.Points(g, fade1(new THREE.PointsMaterial({ color, size, map: round, alphaTest: 0.4, sizeAttenuation: false, depthWrite: false }), o)); sized.push([p.material, size]); globe.add(p); return p; };
  // Dark body with a lit rim. It also hides the dots on the far side.
  const body = new THREE.ShaderMaterial({ transparent: true, uniforms: { o: { value: 1 } }, vertexShader: 'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'uniform float o;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-max(dot(n,v),0.),3.);float l=max(dot(n,normalize(vec3(-.5,.7,.6))),0.);gl_FragColor=vec4(mix(vec3(.085,.012,.022)+vec3(.12,.012,.022)*l,vec3(1.,.27,.27),f*.85),o*.96);}' });
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(0.985, 64, 48), body));
  dots(sea, 0x9c2a36, 0.009, 0.8); dots(land, 0xff5f55, 0.0215, 1);
  const home = at(22.35, 87.3), pin = dots([home.x * 1.012, home.y * 1.012, home.z * 1.012], 0xffffff, 0.05, 1);
  const routes = [[51.5, -0.1], [25.2, 55.3], [1.35, 103.8], [35.7, 139.7], [-33.9, 151.2], [37.8, -122.4], [-1.3, 36.8], [52.5, 13.4]].map(([la, lo], i) => {
    const b = at(la, lo), mid = home.clone().add(b).normalize().multiplyScalar(1 + home.distanceTo(b) * 0.42), c = new THREE.CubicBezierCurve3(home, home.clone().lerp(mid, 0.8), b.clone().lerp(mid, 0.8), b);
    globe.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(c.getPoints(60)), fade1(new THREE.LineBasicMaterial({ color: 0xffb08a, depthWrite: false }), 0.5)));
    return { c, p: dots([0, 0, 0], 0xffe3d6, 0.032, 1), s: 0.1 + (i % 3) * 0.025, o: i * 0.37 };
  });

  let w = 0, h = 0, mx = 0, my = 0, warp = 0, warpT = 0, raf = 0, dead = false;
  const clock = new THREE.Clock();
  function frame() {
    const t = reduce ? 2 : clock.getElapsedTime(); warp += (warpT - warp) * 0.045;
    const d = scrollY * 0.012 + warp + t * 0.9, fade = Math.max(0, 1 - scrollY / (h * 0.9)), onHome = !!document.querySelector('.hero');
    const calm = onHome ? 0.22 + 0.78 * fade : 0.22;                       // quiet behind body text
    rings.forEach((r, i) => { const z = -((((i * GAP - d) % L) + L) % L); r.position.z = z; r.rotation.z = i * 0.11 + t * 0.06; r.material.opacity = 0.85 * calm * THREE.MathUtils.smoothstep(-z, 0.3, 3.5); });
    beamMat.opacity = 0.35 * calm; pm.opacity = 0.9 * Math.max(0.35, calm);
    const off = d % L; dustA.position.z = off; dustB.position.z = off - L;
    camera.rotation.y += (-mx * 0.25 - camera.rotation.y) * 0.05; camera.rotation.x += (-my * 0.18 - camera.rotation.x) * 0.05; camera.rotation.z = Math.sin(t * 0.2) * 0.04;
    renderer.setViewport(0, 0, w, h); renderer.clear(); renderer.render(scene, camera);
    if (onHome && fade > 0.01) {
      const desk = w > 940, R = desk ? Math.min(h * 0.385, w * 0.215) : Math.min(w * 0.36, 170), cx = desk ? w * 0.755 : w * 0.68, cy = desk ? h * 0.53 : 58 + R * 0.92, S = HALF * R;
      // Sways around India, so Kharagpur and its routes stay in view
      globe.rotation.set(0.36 + my * 0.25, -1.4 + Math.sin(t * 0.13) * 0.85 + mx * 0.4, 0); body.uniforms.o.value = fade;
      fades.forEach(([m, o]) => { m.opacity = o * fade; }); sized.forEach(([m, k]) => { m.size = k * R; }); pin.material.size = (0.05 + Math.sin(t * 2.6) * 0.014) * R;
      routes.forEach((r) => { r.p.position.copy(r.c.getPoint((t * r.s + r.o) % 1)); });
      renderer.setViewport(cx - S, h - cy - S + (1 - fade) * h * 0.12, S * 2, S * 2); renderer.clearDepth(); renderer.render(gScene, gCam);
    }
  }
  const loop = () => { raf = 0; if (dead || document.hidden) return; frame(); if (!reduce) raf = requestAnimationFrame(loop); };
  const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };
  const resize = () => { w = document.documentElement.clientWidth; h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); wake(); };
  resize(); addEventListener('resize', resize); document.addEventListener('visibilitychange', wake); if (reduce) addEventListener('scroll', wake, { passive: true });
  if (matchMedia('(hover:hover)').matches && !reduce) addEventListener('pointermove', (e) => { mx = e.clientX / w - 0.5; my = e.clientY / h - 0.5; }, { passive: true });
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; canvas.hidden = true; });
  return { warp: (n = 22) => { if (!reduce) warpT += n; }, wake };
}
