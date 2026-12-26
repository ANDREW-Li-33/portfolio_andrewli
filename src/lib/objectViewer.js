// Copied from the WareVerse project website (docs/js/viewer.js), plus dispose().
// Three.js viewer for one exported object: a GLB in MuJoCo's frame plus the joint data
// from src/data/wareverseObjects.json. Each MuJoCo body is a node; a hinge turns its node about the
// joint's pivot and axis, given in the body frame (the parent frame at rest).

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// Same view as the MuJoCo scenes (azimuth 135 deg, elevation -25 deg), in three.js axes.
const VIEW_DIR = new THREE.Vector3(0.64, 0.42, 0.64).normalize();
const PART_COLORS = ['#e4572e', '#4c78a8', '#59a14f', '#b07aa1', '#f2b134', '#17becf',
  '#9c755f', '#e377c2', '#76b7b2', '#bcbd22', '#ff9da7', '#5f6b7a', '#8cd17d'];
const HIGHLIGHT = new THREE.Color('#ff8a1f');

export class ObjectViewer {
  constructor(container, { thumbnail = false } = {}) {
    this.container = container;
    this.thumbnail = thumbnail;
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: thumbnail });
    this.renderer.setPixelRatio(thumbnail ? 1 : Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NeutralToneMapping;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setClearColor(0x000000, 0);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.75;
    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x8a96a8, 0.55));
    this.sun = new THREE.DirectionalLight(0xffffff, 1.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.01;
    this.scene.add(this.sun, this.sun.target);

    this.camera = new THREE.PerspectiveCamera(35, 1, 0.01, 200);
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.maxPolarAngle = Math.PI * 0.6;
    this.controls.addEventListener('change', () => this.requestRender());

    // MuJoCo is z-up and three.js is y-up: everything from the GLB hangs under this node.
    this.root = new THREE.Group();
    this.root.rotation.x = -Math.PI / 2;
    this.scene.add(this.root);

    this.ground = new THREE.Group();
    this.scene.add(this.ground);

    this.loader = new GLTFLoader();
    this.entry = null;
    this.model = null;
    this.values = new Map();
    this.mode = 'texture';
    this.animating = false;
    this.onTick = null;
    this._dirty = true;
    this._running = false;
    this._clock = new THREE.Clock();

    this._resize = this._resize.bind(this);
    this._frame = this._frame.bind(this);
    if (!thumbnail) {
      this._observer = new ResizeObserver(this._resize);
      this._observer.observe(container);
    }
  }

  // ------------------------------------------------------------------ loading

  async load(entry, onProgress) {
    this.clear();
    this.entry = entry;
    const gltf = await this.loader.loadAsync(entry.model, (e) => {
      if (onProgress && e.total) onProgress(e.loaded / e.total);
    });
    if (this.entry !== entry) return false; // another load started meanwhile
    this.model = gltf.scene;
    this.root.add(this.model);

    this.bodies = new Map();
    this.rest = new Map();
    this.visuals = [];
    this.collisions = [];
    this.model.traverse((o) => {
      const kind = o.userData.kind;
      if (kind === 'body') {
        this.bodies.set(o.userData.body, o);
        this.rest.set(o.userData.body, { p: o.position.clone(), q: o.quaternion.clone() });
      } else if (o.isMesh && kind === 'visual') {
        o.castShadow = true;
        o.receiveShadow = true;
        o.material = o.material.clone();
        o.userData.texture = o.material;
        o.userData.body = this._owningBody(o);
        this.visuals.push(o);
      } else if (o.isMesh && kind === 'collision') {
        o.visible = false;
        o.renderOrder = 2;
        o.material = new THREE.MeshStandardMaterial({
          color: '#ff7a1a', transparent: true, opacity: 0.55, roughness: 0.6,
          flatShading: true, side: THREE.DoubleSide, depthWrite: false,
          polygonOffset: true, polygonOffsetFactor: -1,
        });
        this.collisions.push(o);
      }
    });

    // Parts colours: one per body, in body order.
    const order = [...this.bodies.keys()];
    for (const m of this.visuals) {
      const i = Math.max(0, order.indexOf(m.userData.body));
      m.userData.parts = new THREE.MeshStandardMaterial({ color: PART_COLORS[i % PART_COLORS.length], roughness: 0.7 });
      m.userData.ghost = m.material.clone();
      Object.assign(m.userData.ghost, { transparent: true, opacity: 0.16, depthWrite: false });
    }

    // Joints by body, in file order; loop followers are driven from their table.
    this.joints = entry.joints;
    this.jointByName = new Map(this.joints.map((j) => [j.name, j]));
    this.jointsByBody = new Map();
    for (const j of this.joints) {
      if (!this.jointsByBody.has(j.body)) this.jointsByBody.set(j.body, []);
      this.jointsByBody.get(j.body).push(j);
      this.values.set(j.name, this.clamp(j, 0));
    }
    this.followers = new Map();
    for (const loop of entry.loops || []) {
      for (const f of loop.followers) this.followers.set(f, loop);
    }
    for (const loop of entry.loops || []) this._driveLoop(loop);
    for (const body of this.jointsByBody.keys()) this._poseBody(body);

    this.setMode(this.mode);
    this._frameObject();
    this.requestRender();
    return true;
  }

  clear() {
    this.setAnimating(false);
    if (this.model) {
      this.root.remove(this.model);
      this.model.traverse((o) => {
        if (!o.isMesh) return;
        o.geometry.dispose();
        for (const key of ['texture', 'parts', 'ghost']) {
          const mat = o.userData[key];
          if (mat) {
            if (mat.map && key === 'texture') mat.map.dispose();
            mat.dispose();
          }
        }
        if (o.material && o.material.dispose) o.material.dispose();
      });
    }
    this.model = null;
    this.values.clear();
    this.ground.clear();
  }

  _owningBody(mesh) {
    let o = mesh.parent;
    while (o && o.userData.kind !== 'body') o = o.parent;
    return o ? o.userData.body : null;
  }

  // ------------------------------------------------------------------ framing

  _visualBox() {
    // Update from the scene down, so the z-up to y-up turn on this.root is included.
    this.scene.updateMatrixWorld(true);
    const box = new THREE.Box3();
    for (const m of this.visuals) box.expandByObject(m);
    return box;
  }

  _frameObject() {
    const box = this._visualBox();
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());
    const radius = Math.max(size.length() / 2, 0.05);
    this.center = center;
    this.radius = radius;
    this.floorY = box.min.y;

    // Ground: soft shadow plus a metric grid (0.1 m cells, 0.5 m major lines).
    const extent = Math.max(2, Math.ceil(Math.max(size.x, size.z) * 3));
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(extent * 2, extent * 2),
      new THREE.ShadowMaterial({ opacity: this.thumbnail ? 0.22 : 0.18 }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = this.floorY + 0.0005;
    shadow.receiveShadow = true;
    this.ground.add(shadow);
    if (!this.thumbnail) {
      const minor = new THREE.GridHelper(extent, Math.round(extent / 0.1), 0xc9ced6, 0xe1e4e9);
      const major = new THREE.GridHelper(extent, Math.round(extent / 0.5), 0x9aa3af, 0x9aa3af);
      for (const g of [minor, major]) {
        g.position.y = this.floorY;
        g.material.transparent = true;
        g.material.opacity = g === minor ? 0.55 : 0.7;
        g.material.depthWrite = false;
        this.ground.add(g);
      }
      major.position.y += 0.0002;
    }

    // Light from above and slightly in front, shadow camera fitted to the object.
    this.sun.position.copy(center).add(new THREE.Vector3(radius * 1.5, radius * 4, radius * 2));
    this.sun.target.position.copy(center);
    const cam = this.sun.shadow.camera;
    cam.left = cam.bottom = -radius * 2;
    cam.right = cam.top = radius * 2;
    cam.near = 0.01;
    cam.far = radius * 10;
    cam.updateProjectionMatrix();

    this.controls.minDistance = radius * 0.5;
    this.controls.maxDistance = radius * 8;
    this.resetView();
  }

  resetView() {
    if (!this.center) return;
    const fov = THREE.MathUtils.degToRad(this.camera.fov);
    const aspect = Math.max(this.camera.aspect, 0.5);
    const fit = Math.min(fov, 2 * Math.atan(Math.tan(fov / 2) * aspect));
    const dist = (this.radius / Math.sin(fit / 2)) * (this.thumbnail ? 1.03 : 1.08);
    this.camera.position.copy(this.center).addScaledVector(VIEW_DIR, dist);
    this.camera.near = dist / 100;
    this.camera.far = dist * 20;
    this.camera.updateProjectionMatrix();
    this.controls.target.copy(this.center);
    this.controls.update();
    this.requestRender();
  }

  // ------------------------------------------------------------------ joints

  clamp(j, v) {
    if (!j.range) return v;
    return Math.min(j.range[1], Math.max(j.range[0], v));
  }

  getJoint(name) {
    return this.values.get(name) ?? 0;
  }

  isFollower(name) {
    return this.followers.has(name);
  }

  setJoint(name, value) {
    const j = this.jointByName.get(name);
    if (!j || this.isFollower(name)) return;
    this.values.set(name, this.clamp(j, value));
    this._poseBody(j.body);
    for (const loop of this.entry.loops || []) {
      if (loop.driver === name) this._driveLoop(loop);
    }
    this.requestRender();
  }

  resetJoints() {
    for (const j of this.joints) this.values.set(j.name, this.clamp(j, 0));
    for (const loop of this.entry.loops || []) this._driveLoop(loop);
    for (const body of this.jointsByBody.keys()) this._poseBody(body);
    this.requestRender();
  }

  // Followers of a closed loop: interpolate the table solved offline with MuJoCo.
  _driveLoop(loop) {
    const d = this.values.get(loop.driver) ?? 0;
    const xs = loop.driver_values;
    let i = 0;
    while (i < xs.length - 2 && xs[i + 1] < d) i++;
    const t = THREE.MathUtils.clamp((d - xs[i]) / (xs[i + 1] - xs[i] || 1), 0, 1);
    loop.followers.forEach((name, k) => {
      const v = loop.follower_values[i][k] * (1 - t) + loop.follower_values[i + 1][k] * t;
      this.values.set(name, v);
      this._poseBody(this.jointByName.get(name).body);
    });
  }

  _poseBody(bodyName) {
    const node = this.bodies.get(bodyName);
    const rest = this.rest.get(bodyName);
    if (!node || !rest) return;
    // Local transform = rest * J1 * J2 ..., each J a turn about the pivot or a slide.
    const q = new THREE.Quaternion();
    const p = new THREE.Vector3();
    for (const j of this.jointsByBody.get(bodyName) || []) {
      const v = this.values.get(j.name) ?? 0;
      const axis = new THREE.Vector3(...j.axis);
      const pivot = new THREE.Vector3(...j.pos);
      const qj = new THREE.Quaternion();
      const tj = new THREE.Vector3();
      if (j.type === 'slide') {
        tj.copy(axis).multiplyScalar(v);
      } else {
        qj.setFromAxisAngle(axis, v);
        tj.copy(pivot).sub(pivot.clone().applyQuaternion(qj));
      }
      p.add(tj.applyQuaternion(q));
      q.multiply(qj);
    }
    node.quaternion.copy(rest.q).multiply(q);
    node.position.copy(p.applyQuaternion(rest.q)).add(rest.p);
  }

  // Sweep every joint that has its own control: limited joints go end to end in 5 s,
  // free joints (wheels, casters, swivels) turn at 60 deg/s.
  setAnimating(on) {
    this.animating = on;
    if (on) {
      this._animT = 0;
      this._animStart = new Map(this.joints.map((j) => [j.name, this.values.get(j.name) ?? 0]));
    }
    this.requestRender();
  }

  _animate(dt) {
    this._animT += dt;
    const t = this._animT;
    for (const j of this.joints) {
      if (this.isFollower(j.name)) continue;
      if (j.range) {
        const [lo, hi] = j.range;
        const phase = Math.acos(THREE.MathUtils.clamp(1 - 2 * ((this._animStart.get(j.name) - lo) / (hi - lo || 1)), -1, 1));
        this.values.set(j.name, lo + (hi - lo) * (0.5 - 0.5 * Math.cos((2 * Math.PI * t) / 5 + phase)));
      } else {
        const v = this._animStart.get(j.name) + (Math.PI / 3) * t;
        this.values.set(j.name, Math.atan2(Math.sin(v), Math.cos(v)));
      }
    }
    for (const loop of this.entry.loops || []) this._driveLoop(loop);
    for (const body of this.jointsByBody.keys()) this._poseBody(body);
  }

  // ------------------------------------------------------------------ display

  setMode(mode) {
    this.mode = mode;
    if (!this.model) return;
    for (const m of this.visuals) {
      m.material = mode === 'parts' ? m.userData.parts : mode === 'collision' ? m.userData.ghost : m.userData.texture;
      m.castShadow = mode !== 'collision';
    }
    for (const c of this.collisions) c.visible = mode === 'collision';
    this.requestRender();
  }

  highlight(bodyNames, on) {
    if (!this.model) return;
    const set = new Set(bodyNames);
    for (const m of this.visuals) {
      const lit = on && set.has(m.userData.body);
      for (const key of ['texture', 'parts', 'ghost']) {
        const mat = m.userData[key];
        mat.emissive = mat.emissive || new THREE.Color();
        mat.emissive.copy(lit ? HIGHLIGHT : new THREE.Color(0, 0, 0));
        mat.emissiveIntensity = lit ? 0.45 : 0;
      }
    }
    this.requestRender();
  }

  // ------------------------------------------------------------------ render loop

  requestRender() {
    this._dirty = true;
  }

  start() {
    if (this._running) return;
    this._running = true;
    this._resize();
    this._clock.getDelta();
    requestAnimationFrame(this._frame);
  }

  stop() {
    this._running = false;
    this.setAnimating(false);
  }

  _frame() {
    if (!this._running) return;
    const dt = Math.min(this._clock.getDelta(), 0.05);
    if (this.animating && this.model) {
      this._animate(dt);
      if (this.onTick) this.onTick();
      this._dirty = true;
    }
    if (this.controls.update()) this._dirty = true;
    if (this._dirty) {
      this.renderer.render(this.scene, this.camera);
      this._dirty = false;
    }
    requestAnimationFrame(this._frame);
  }

  _resize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.requestRender();
  }

  // Free the WebGL context: browsers keep only a few of them alive.
  dispose() {
    this.stop();
    this.clear();
    this.entry = null;
    if (this._observer) this._observer.disconnect();
    this.controls.dispose();
    this.scene.environment.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
    this.renderer.domElement.remove();
  }

  // For the thumbnail tool: render once at a fixed size.
  renderStill(width, height) {
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.resetView();
    this.renderer.render(this.scene, this.camera);
    return this.renderer.domElement;
  }
}
