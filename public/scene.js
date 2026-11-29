// Atomverse — 3D интро сахнасы (шыны сфера, орбиталар, көпіршіктер, артқы жарқыл)
(function () {
  const canvas = document.getElementById('stage');
  if (!window.THREE || !canvas) { document.body.classList.add('ready'); return; }
  const T = THREE;
  let renderer;
  try { renderer = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
  catch (e) { canvas.style.background = 'radial-gradient(circle at 50% 45%,#3a5cff 0,#0a1440 35%,#030616 70%)'; document.body.classList.add('ready'); return; }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
  renderer.setClearColor(0x030616, 1);
  const scene = new T.Scene();
  scene.fog = new T.FogExp2(0x040922, 0.045);
  const cam = new T.PerspectiveCamera(50, 1, 0.1, 100);

  // --- Fresnel «шыны» шейдер ---
  function glass(color, opts = {}) {
    return new T.ShaderMaterial({
      transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: opts.side || T.FrontSide,
      uniforms: { c: { value: new T.Color(color) }, p: { value: opts.power || 2.2 }, k: { value: opts.k || 1.0 }, base: { value: opts.base || 0.05 }, L: { value: new T.Vector3(-0.6, 0.5, -1).normalize() } },
      vertexShader: 'varying vec3 vN;varying vec3 vV;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
      fragmentShader: 'uniform vec3 c;uniform float p;uniform float k;uniform float base;uniform vec3 L;varying vec3 vN;varying vec3 vV;void main(){float f=pow(1.-abs(dot(vN,vV)),p);vec3 h=normalize(L+vV);float s=pow(max(dot(vN,h),0.),40.)*0.9;float a=clamp(base+f*k+s,0.,1.);gl_FragColor=vec4(c*(base+f*k)+vec3(s),a);}'
    });
  }

  // --- Ортадағы сфера (күңгірт көк шыны шар + «тігістер») ---
  const core = new T.Group(); scene.add(core);
  const coreMat = new T.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}',
    fragmentShader: 'uniform float t;varying vec3 vN;varying vec3 vV;varying vec3 vP;void main(){float f=pow(1.-max(dot(vN,vV),0.),2.5);vec3 base=mix(vec3(.02,.04,.14),vec3(.06,.12,.38),vN.y*.5+.5);vec3 L=normalize(vec3(-.5,.6,.7));float s=pow(max(dot(reflect(-L,vN),vV),0.),30.);float seam=smoothstep(.035,0.,abs(sin(atan(vP.z,vP.x)*3.+t*.2)))*.35+smoothstep(.03,0.,abs(vP.y-.15*sin(t*.3)))*.25;vec3 col=base+vec3(.35,.55,1.)*f*1.3+vec3(.9,.95,1.)*s*.8+vec3(.4,.6,1.)*seam*.6;col+=vec3(.6,.3,.25)*pow(max(-vN.x,0.),6.)*.25;gl_FragColor=vec4(col,1.);}'
  });
  const sphere = new T.Mesh(new T.SphereGeometry(1.25, 96, 96), coreMat);
  core.add(sphere);
  const halo = new T.Mesh(new T.SphereGeometry(1.42, 64, 64), glass(0x6f9cff, { power: 3, k: 1.1, base: 0.0, side: T.BackSide }));
  core.add(halo);
  // электрон орбиталары
  const orbitMat = new T.MeshBasicMaterial({ color: 0x9cc0ff, transparent: true, opacity: 0.55, blending: T.AdditiveBlending, depthWrite: false });
  const orbits = [];
  for (let i = 0; i < 3; i++) {
    const o = new T.Mesh(new T.TorusGeometry(1.95 + i * 0.12, 0.012, 8, 200), orbitMat);
    o.rotation.set(Math.PI / 2 + (i - 1) * 0.9, i * 1.1, 0);
    const e = new T.Mesh(new T.SphereGeometry(0.06, 16, 16), new T.MeshBasicMaterial({ color: 0xffffff }));
    o.add(e); o.userData = { e, r: 1.95 + i * 0.12, s: 0.6 + i * 0.25, ph: i * 2 };
    core.add(o); orbits.push(o);
  }

  // --- Артқы жарқыл (жарық көзі мен сәулелер) ---
  function glowTex(stops) {
    const c = document.createElement('canvas'); c.width = c.height = 256;
    const g = c.getContext('2d'), gr = g.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([o, col]) => gr.addColorStop(o, col));
    g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    return new T.CanvasTexture(c);
  }
  const glowMat = (tex, op) => new T.SpriteMaterial({ map: tex, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false });
  const flare = new T.Sprite(glowMat(glowTex([[0, 'rgba(255,255,255,1)'], [0.12, 'rgba(210,225,255,.9)'], [0.35, 'rgba(90,130,255,.35)'], [1, 'rgba(20,40,160,0)']]), 1));
  flare.scale.set(9, 9, 1); flare.position.set(-0.9, 0.55, -2.2); scene.add(flare);
  const wide = new T.Sprite(glowMat(glowTex([[0, 'rgba(120,150,255,.55)'], [0.5, 'rgba(40,70,200,.18)'], [1, 'rgba(0,0,40,0)']]), 0.9));
  wide.scale.set(30, 22, 1); wide.position.set(-0.5, 0.3, -6); scene.add(wide);
  const streak = new T.Sprite(glowMat(glowTex([[0, 'rgba(230,240,255,.9)'], [0.3, 'rgba(150,180,255,.25)'], [1, 'rgba(0,0,0,0)']]), 0.7));
  streak.scale.set(16, 0.5, 1); streak.position.copy(flare.position); scene.add(streak);
  const streak2 = streak.clone(); streak2.material = streak.material.clone(); streak2.material.rotation = 0.6; streak2.scale.set(10, 0.35, 1); scene.add(streak2);
  // прожектор-сәулелер
  const rayMat = new T.MeshBasicMaterial({ color: 0x7f9fff, transparent: true, opacity: 0.06, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  for (let i = 0; i < 5; i++) {
    const r = new T.Mesh(new T.ConeGeometry(0.7 + i * 0.25, 16, 24, 1, true), rayMat);
    r.position.copy(flare.position); r.rotation.z = -1.1 - i * 0.12; r.rotation.y = i * 0.3; r.translateY(-8);
    scene.add(r);
  }

  // --- Шыны лентелер (спираль түтікшелер) ---
  const ribbons = new T.Group(); scene.add(ribbons);
  const ribMats = [glass(0x86a8ff, { power: 1.6, k: 1.2, base: 0.05 }), glass(0xb7c8ff, { power: 2.2, k: 1.4, base: 0.03 }), glass(0x5b7dff, { power: 1.4, k: 1.0, base: 0.06 })];
  function spiral(R, turns, h, tilt, phase, n = 220) {
    const pts = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = phase + t * turns * Math.PI * 2, r = R * (0.55 + 0.45 * Math.sin(t * Math.PI));
      pts.push(new T.Vector3(Math.cos(a) * r, (t - 0.5) * h + Math.sin(a * 0.5) * 0.4, Math.sin(a) * r));
    }
    const c = new T.CatmullRomCurve3(pts);
    return c;
  }
  const ribDefs = [[3.4, 1.15, 2.2, [0.5, 0, 0.3], 0, 0.16], [2.6, 1.6, 3.0, [-0.4, 0.4, -0.2], 1.4, 0.07], [4.6, 0.9, 1.4, [0.9, 0.2, 0.1], 3.0, 0.24], [2.2, 2.2, 1.0, [1.3, -0.3, 0.6], 4.2, 0.05], [5.6, 0.75, 3.2, [0.2, 1.0, -0.5], 2.2, 0.3], [3.0, 1.3, 4.0, [-1.0, -0.6, 0.8], 5.1, 0.09]];
  ribDefs.forEach(([R, turns, h, rot, ph, rad], i) => {
    const g = new T.TubeGeometry(spiral(R, turns, h, 0, ph), 260, rad, 18, false);
    const m = new T.Mesh(g, ribMats[i % 3]);
    m.rotation.set(rot[0], rot[1], rot[2]);
    m.userData.spin = (i % 2 ? -1 : 1) * (0.04 + i * 0.012);
    ribbons.add(m);
  });
  // жалпақ лента (жапырақ тәрізді бұралған)
  function flatRibbon(R, w, turns, ph) {
    const segs = 300, pos = [], idx = [];
    for (let i = 0; i <= segs; i++) {
      const t = i / segs, a = ph + t * turns * Math.PI * 2, r = R * (0.7 + 0.3 * Math.cos(t * 5)), y = Math.sin(t * Math.PI * 2) * 0.8;
      const tw = t * Math.PI * 3, ox = Math.cos(a) * r, oz = Math.sin(a) * r;
      const ux = Math.cos(a) * Math.cos(tw) * w, uy = Math.sin(tw) * w, uz = Math.sin(a) * Math.cos(tw) * w;
      pos.push(ox - ux, y - uy, oz - uz, ox + ux, y + uy, oz + uz);
      if (i < segs) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }
  const flatMat = glass(0x9fb8ff, { power: 0.9, k: 0.9, base: 0.08, side: T.DoubleSide });
  [[2.3, 0.22, 1.1, 0, [0.3, 0, -0.4]], [3.1, 0.16, 0.9, 2, [-0.6, 0.5, 0.3]]].forEach(([R, w, tu, ph, rot], i) => {
    const m = new T.Mesh(flatRibbon(R, w, tu, ph), flatMat); m.rotation.set(...rot); m.userData.spin = i ? 0.09 : -0.07; ribbons.add(m);
  });

  // --- Шыны көпіршіктер ---
  const N = innerWidth < 700 ? 110 : 220;
  const bubGeo = new T.SphereGeometry(1, 24, 24);
  const bubbles = new T.InstancedMesh(bubGeo, glass(0x9bb6ff, { power: 2.6, k: 1.25, base: 0.015 }), N);
  const bData = [], M4 = new T.Matrix4(), Q = new T.Quaternion(), S = new T.Vector3(), P = new T.Vector3();
  for (let i = 0; i < N; i++) {
    const r = 2.6 + Math.pow(Math.random(), 0.7) * 11, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    bData.push({ p: new T.Vector3(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.7, r * Math.sin(ph) * Math.sin(th) - 1), s: 0.05 + Math.pow(Math.random(), 3) * 0.55, v: 0.1 + Math.random() * 0.3, o: Math.random() * 6 });
  }
  scene.add(bubbles);
  // інжу-планеталар (жолақты лаванда шарлар)
  const pearlMat = new T.ShaderMaterial({
    uniforms: { t: { value: 0 } },
    vertexShader: 'varying vec3 vN;varying vec3 vP;void main(){vN=normalize(normalMatrix*normal);vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 vN;varying vec3 vP;void main(){float band=.5+.5*sin(vP.y*9.);vec3 c=mix(vec3(.75,.68,1.),vec3(1.,.9,.95),band);float l=max(dot(vN,normalize(vec3(-.4,.5,.8))),0.);c*=.45+.75*l;c+=vec3(.5,.6,1.)*pow(1.-max(vN.z,0.),3.)*.6;gl_FragColor=vec4(c,1.);}'
  });
  const pearls = [];
  [[-4.2, 2.4, -3, 0.32], [3.8, 2.9, -4.5, 0.26], [5.2, -0.6, -2, 0.2], [-3.2, -2.6, -1.2, 0.18], [1.8, 3.6, -7, 0.36], [-6.2, 0.8, -6, 0.3], [2.6, -3.2, -5, 0.22]].forEach(([x, y, z, s]) => {
    const m = new T.Mesh(new T.SphereGeometry(s, 32, 32), pearlMat); m.position.set(x, y, z); m.userData.b = new T.Vector3(x, y, z); scene.add(m); pearls.push(m);
    const ring = new T.Mesh(new T.SphereGeometry(s * 1.18, 24, 24), glass(0xc9b8ff, { power: 2, k: 0.9, base: 0, side: T.BackSide })); m.add(ring);
  });
  // ұсақ бөлшектер (жұлдыз шаңы)
  const dustG = new T.BufferGeometry(), dp = [];
  for (let i = 0; i < 1400; i++) dp.push((Math.random() - 0.5) * 40, (Math.random() - 0.5) * 26, -Math.random() * 30 + 6);
  dustG.setAttribute('position', new T.Float32BufferAttribute(dp, 3));
  const dust = new T.Points(dustG, new T.PointsMaterial({ color: 0x9db8ff, size: 0.04, transparent: true, opacity: 0.7, blending: T.AdditiveBlending, depthWrite: false }));
  scene.add(dust);

  // --- Анимация ---
  let W = 0, H = 0, mx = 0, my = 0, active = true, raf = 0;
  const t0 = performance.now();
  function size() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false); cam.aspect = W / H;
    cam.fov = W < H ? 68 : 50;
    if (W < H) cam.setViewOffset(W, H, 0, H * 0.17, W, H); else cam.clearViewOffset();
    cam.updateProjectionMatrix();
  }
  addEventListener('resize', size); size();
  addEventListener('pointermove', (e) => { mx = e.clientX / W - 0.5; my = e.clientY / H - 0.5; }, { passive: true });
  const ease = (x) => 1 - Math.pow(1 - x, 3);

  function frame(now) {
    const t = (now - t0) / 1000;
    const k = reduce ? 1 : ease(Math.min(t / 6.5, 1));
    // камера: жақыннан бастап артқа шегінеді (бейнедегідей)
    const dist = 3.2 + k * 6.3;
    const ang = -0.5 + k * 0.5 + Math.sin(t * 0.08) * 0.08;
    cam.position.set(Math.sin(ang) * dist + mx * 0.8, 0.25 + Math.sin(t * 0.12) * 0.2 - my * 0.6, Math.cos(ang) * dist);
    cam.lookAt(0, 0, 0);
    coreMat.uniforms.t.value = t; pearlMat.uniforms.t.value = t;
    core.rotation.y = t * 0.18; core.rotation.x = Math.sin(t * 0.2) * 0.12;
    orbits.forEach((o) => { const d = o.userData, a = t * d.s + d.ph; d.e.position.set(Math.cos(a) * d.r, Math.sin(a) * d.r, 0); });
    ribbons.children.forEach((m) => { m.rotation.y += m.userData.spin * 0.016; });
    ribbons.rotation.z = Math.sin(t * 0.1) * 0.1;
    for (let i = 0; i < N; i++) {
      const b = bData[i];
      P.copy(b.p); P.y += Math.sin(t * b.v + b.o) * 0.35; P.x += Math.cos(t * b.v * 0.7 + b.o) * 0.25;
      S.setScalar(b.s); M4.compose(P, Q, S); bubbles.setMatrixAt(i, M4);
    }
    bubbles.instanceMatrix.needsUpdate = true;
    pearls.forEach((p, i) => { p.position.y = p.userData.b.y + Math.sin(t * 0.4 + i) * 0.2; p.rotation.y = t * 0.3; });
    const pulse = 1 + Math.sin(t * 1.3) * 0.04 + (1 - k) * 0.6;
    flare.scale.set(9 * pulse, 9 * pulse, 1);
    streak.material.opacity = 0.55 + Math.sin(t * 0.9) * 0.15;
    dust.rotation.y = t * 0.01;
    renderer.render(scene, cam);
    if (active) raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
  setTimeout(() => document.body.classList.add('ready'), reduce ? 0 : 1600);

  // Сахна көрінбегенде (ішкі беттер / жасырын қойынды) жиілікті азайту
  window.AVScene = {
    setActive(on) {
      if (on === active) return; active = on;
      if (on) raf = requestAnimationFrame(frame);
      else { cancelAnimationFrame(raf); renderer.render(scene, cam); }
    }
  };
  document.addEventListener('visibilitychange', () => window.AVScene.setActive(!document.hidden));
})();
