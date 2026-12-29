import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export async function mount(host, play) {
  const [asset, path] = await Promise.all([
    new GLTFLoader().loadAsync("./models/girona.glb"),
    fetch("./models/climb.json").then((r) => r.json()),
  ]);
  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.65));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  renderer.shadowMap.needsUpdate = true;
  const world = new T.Scene(),
    camera = new T.PerspectiveCamera(51, 1, 0.15, 450);
  const sun = new T.DirectionalLight(0xffedd5, 2.25);
  sun.position.set(48, 74, 30);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -66,
    right: 66,
    top: 66,
    bottom: -66,
    near: 1,
    far: 200,
  });
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.normalBias = 0.04;
  sun.shadow.bias = -0.00015;
  world.add(asset.scene, sun, new T.HemisphereLight(0xfff9f0, 0xb7b8cc, 1.55));
  asset.scene.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = o.receiveShadow = true;
    }
  });
  host.append(renderer.domElement);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableZoom = false;
  controls.minDistance = 5;
  controls.maxDistance = 190;
  controls.maxPolarAngle = Math.PI * 0.58;
  // Keep scrolling available to mouse users. Touch pinch and buttons handle zoom.
  const pointers = new Map();
  let span = 0;
  function touch(e) {
    if (e.pointerType !== "touch") return;
    if (e.type === "pointerup" || e.type === "pointercancel")
      pointers.delete(e.pointerId);
    else pointers.set(e.pointerId, new T.Vector2(e.clientX, e.clientY));
    if (pointers.size !== 2) {
      span = 0;
      return;
    }
    const [a, b] = pointers.values(),
      d = a.distanceTo(b);
    if (span && d) zoom(span / d);
    span = d;
  }
  const events = ["pointerdown", "pointermove", "pointerup", "pointercancel"];
  events.forEach((e) => host.addEventListener(e, touch));
  let playing = false,
    frame = 0,
    start = 0;
  const draw = () => renderer.render(world, camera);
  function stop() {
    if (!playing) return;
    cancelAnimationFrame(frame);
    playing = false;
    play(false);
    controls.target
      .copy(camera.position)
      .addScaledVector(
        camera.getWorldDirection(new T.Vector3()),
        Math.max(7, camera.position.z),
      );
    controls.update();
  }
  controls.addEventListener("start", stop);
  controls.addEventListener("change", draw);
  let towerDistance = 0;
  function zoom(scale) {
    stop();
    const distance = T.MathUtils.clamp(
      controls.getDistance() * scale,
      controls.minDistance,
      controls.maxDistance,
    );
    camera.position.sub(controls.target).setLength(distance);
    if (towerDistance) {
      // Move the focus up the belfry as the field of view narrows.
      const progress = T.MathUtils.clamp(
        (towerDistance - distance) / (towerDistance - 5),
        0,
        1,
      );
      controls.target.y = T.MathUtils.lerp(42, 54.8, progress);
    }
    camera.position.add(controls.target);
    controls.update();
  }
  function view(label) {
    stop();
    if (label.startsWith("Zoom"))
      return zoom(label === "Zoom in" ? 0.78 : 1.28);
    if (label.startsWith("Rotate")) {
      camera.position
        .sub(controls.target)
        .applyAxisAngle(
          new T.Vector3(0, 1, 0),
          label === "Rotate left" ? -0.35 : 0.35,
        )
        .add(controls.target);
    } else {
      const [eye, focus] = {
        "Rose window": [
          [3, 22, 14],
          [0, 21.5, 0],
        ],
        "Bell tower": [
          [36, 48, 15],
          [15.7, 42, -5.6],
        ],
        "Roof plan": [
          [-6, 142, -10.9],
          [-6, 0, -11],
        ],
        Apse: [
          [24, 42, -116],
          [0, 13, -51],
        ],
        Cloister: [
          [-77, 58, -10],
          [-26, 10, -24],
        ],
        "South side": [
          [98, 36, -29],
          [4, 21, -27],
        ],
        Staircase: [
          [-12, 2, 70],
          [0, -5, 24],
        ],
      }[label] || [
        [81, 57, 97],
        [-3, 9, -11],
      ];
      controls.target.set(...focus);
      camera.position
        .set(...eye)
        .sub(controls.target)
        .multiplyScalar(Math.max(1, 0.94 / camera.aspect))
        .add(controls.target);
    }
    if (!label.startsWith("Rotate"))
      towerDistance = label === "Bell tower" ? controls.getDistance() : 0;
    controls.update();
    draw();
  }
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    draw();
  });
  camera.aspect = host.clientWidth / host.clientHeight;
  view("Reset view");
  resize.observe(host);
  function animate(now) {
    const f = T.MathUtils.clamp((now - start) * 0.03, 0, path.length - 1);
    const i = Math.floor(f),
      p = path[i],
      q = path[Math.min(i + 1, path.length - 1)];
    const [x, y, z, u, v, w] = p.map((a, j) =>
      T.MathUtils.lerp(a, q[j], f - i),
    );
    camera.position.set(x, y, z);
    camera.lookAt(x + u, y + v, z + w);
    draw();
    if (f >= path.length - 1) stop();
    else frame = requestAnimationFrame(animate);
  }
  return {
    view,
    toggle() {
      if (playing) return stop();
      towerDistance = 0;
      playing = true;
      play(true);
      start = performance.now();
      frame = requestAnimationFrame(animate);
    },
    dispose() {
      cancelAnimationFrame(frame);
      resize.disconnect();
      controls.dispose();
      events.forEach((e) => host.removeEventListener(e, touch));
      asset.scene.traverse((o) => {
        if (o.isMesh) {
          o.geometry.dispose();
          o.material.dispose();
        }
      });
      sun.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
