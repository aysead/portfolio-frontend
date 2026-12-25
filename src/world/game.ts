import * as THREE from "three";
import * as CANNON from "cannon-es";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { Lang } from "../content";
import { joinPresence, type Pose } from "./presence";
import { createSound, type Material } from "./sound";
import { stations, type StationId } from "./stations";

const ISLAND = 23;
const CAT_R = 0.55;
const SPAWN = new CANNON.Vec3(0, 3, 4);
const MAX_GUESTS = 12;
const COATS = ["#e8953f", "#8d8f96", "#4a3a36", "#c9a06a", "#6f7f9c", "#b5654a"];

export interface WorldEvents {
  onReady(): void;
  onError(): void;
  onStation(id: StationId | null): void;
  onScore(score: number): void;
  onGuests(count: number): void;
  onSecret(key: string, found: number): void;
}

export const SECRET_COUNT = 5;

export function startWorld(container: HTMLElement, lang: Lang, events: WorldEvents) {
  const sound = createSound();
  let disposed = false;

  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.domElement.setAttribute("aria-label", lang === "tr" ? "3B portfolyo dünyası" : "3D portfolio world");
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#4a1424");
  scene.fog = new THREE.Fog("#4a1424", 34, 72);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
  camera.position.set(0, 13, 19);
  const resize = () => {
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  };
  resize();

  scene.add(new THREE.HemisphereLight("#ffe9d6", "#4a2418", 1.5));
  const sun = new THREE.DirectionalLight("#ffd9ae", 2.6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22 });
  sun.shadow.bias = -0.0005;
  scene.add(sun, sun.target);

  // ---- physics -------------------------------------------------------------
  const world = new CANNON.World({ gravity: new CANNON.Vec3(0, -20, 0) });
  world.allowSleep = true;
  world.defaultContactMaterial.friction = 0.35;
  world.defaultContactMaterial.restitution = 0.2;
  // The cat steers by setting its velocity, so it must not stick to floors or walls.
  const solid = new CANNON.Material("solid");
  const paws = new CANNON.Material("paws");
  world.addContactMaterial(new CANNON.ContactMaterial(paws, solid, { friction: 0, restitution: 0 }));
  const ground = new CANNON.Body({ mass: 0, shape: new CANNON.Plane(), material: solid });
  ground.quaternion.setFromEuler(-Math.PI / 2, 0, 0);
  world.addBody(ground);

  const fixed = (x: number, y: number, z: number, w: number, h: number, d: number) => {
    const body = new CANNON.Body({ mass: 0, shape: new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2)), material: solid });
    body.position.set(x, y, z);
    world.addBody(body);
    return body;
  };

  const catBody = new CANNON.Body({ mass: 4, shape: new CANNON.Sphere(CAT_R), fixedRotation: true, allowSleep: false,
    material: paws });
  catBody.position.copy(SPAWN);
  catBody.position.x += (Math.random() - 0.5) * 4; // so friends don't appear inside each other
  world.addBody(catBody);

  // ---- scenery ------------------------------------------------------------
  const material = (color: string) => new THREE.MeshStandardMaterial({ color, roughness: 0.92 });
  const disc = (x: number, z: number, r: number, color: string, y: number) => {
    const mesh = new THREE.Mesh(new THREE.CircleGeometry(r, 48), material(color));
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(x, y, z);
    mesh.receiveShadow = true;
    scene.add(mesh);
  };
  const cliff = new THREE.Mesh(new THREE.CylinderGeometry(ISLAND, ISLAND * 0.5, 9, 40, 1, true), material("#6e3b27"));
  cliff.position.y = -4.5;
  scene.add(cliff);
  disc(0, 0, ISLAND, "#b98760", 0);
  for (const s of stations) disc(s.x, s.z, s.id === "home" ? 5 : 4.2, "#d9b891", 0.012);
  for (const s of stations.slice(1)) {
    disc(s.x * 0.55, s.z * 0.55, 0.7, "#d9b891", 0.008);
    disc(s.x * 0.35, s.z * 0.35 + 1, 0.45, "#d9b891", 0.009);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.25, 1.42, 48), new THREE.MeshBasicMaterial({ color: "#fff4e4", transparent: true, opacity: 0.8 }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(s.x, 0.03, s.z + (s.id === "work" || s.id === "school" ? 1.6 : 0));
    scene.add(ring);
  }

  const canvasTexture = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    draw(canvas.getContext("2d")!);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
  };
  const sign = (text: string, x: number, y: number, z: number) => {
    const texture = canvasTexture(512, 128, (g) => {
      g.fillStyle = "#f4ece0";
      g.roundRect(4, 4, 504, 120, 60);
      g.fill();
      g.fillStyle = "#3f0f1c";
      g.textAlign = "center";
      g.textBaseline = "middle";
      let size = 68;
      do { g.font = `600 ${size--}px Fraunces, Georgia, serif`; } while (g.measureText(text).width > 440);
      g.fillText(text, 256, 68);
    });
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true }));
    sprite.scale.set(3.6, 0.9, 1);
    sprite.position.set(x, y, z);
    scene.add(sprite);
  };

  // ---- loose objects -------------------------------------------------------
  interface Loose { body: CANNON.Body; view: THREE.Object3D; home: CANNON.Vec3; moved: boolean }
  const loose: Loose[] = [];
  const addLoose = (view: THREE.Object3D, shape: CANNON.Shape, mass: number, x: number, y: number, z: number, sfx: Material, damping = 0.15) => {
    const body = new CANNON.Body({ mass, shape, linearDamping: damping, angularDamping: damping, sleepSpeedLimit: 0.3, sleepTimeLimit: 0.4 });
    body.position.set(x, y, z);
    body.sleep(); // stacks stay put until something touches them
    body.addEventListener("collide", (e: { contact: CANNON.ContactEquation }) => sound.hit(sfx, Math.abs(e.contact.getImpactVelocityAlongNormal())));
    world.addBody(body);
    view.position.set(x, y, z);
    scene.add(view);
    const item = { body, view, home: body.position.clone(), moved: false };
    loose.push(item);
    return item;
  };
  const boxShape = (w: number, h: number, d: number) => new CANNON.Box(new CANNON.Vec3(w / 2, h / 2, d / 2));

  const letter = (ch: string, x: number, z: number) => {
    const map = canvasTexture(128, 128, (g) => {
      g.fillStyle = "#6e1b2d";
      g.fillRect(0, 0, 128, 128);
      g.strokeStyle = "#d29b6a";
      g.lineWidth = 6;
      g.strokeRect(10, 10, 108, 108);
      g.fillStyle = "#f4ece0";
      g.font = "600 82px Fraunces, Georgia, serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(ch, 64, 70);
    });
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map, roughness: 0.7 }));
    mesh.castShadow = mesh.receiveShadow = true;
    addLoose(mesh, boxShape(1, 1, 1), 0.8, x, 0.5, z, "wood");
  };
  const [first, second] = lang === "tr" ? ["AYŞE", "ASENA"] : ["AYSE", "ASENA"];
  [...first].forEach((ch, i) => letter(ch, -1.8 + i * 1.2, -3.4));
  [...second].forEach((ch, i) => letter(ch, -2.4 + i * 1.2, -1.8));

  // ---- cat -----------------------------------------------------------------
  const cat = new THREE.Group();
  scene.add(cat);
  let head: THREE.Object3D | undefined;
  let robotHead: THREE.Object3D | undefined;
  let fish: THREE.Object3D | undefined;
  let crown: THREE.Group | undefined;
  let football: Loose | undefined;
  let yarn: Loose | undefined;
  const legs: THREE.Object3D[] = [];
  const tail: THREE.Object3D[] = [];

  const build = (assets: THREE.Group) => {
    assets.traverse((o) => { if (o instanceof THREE.Mesh) o.castShadow = o.receiveShadow = true; });
    const take = (name: string) => {
      const node = assets.getObjectByName(name);
      if (!node) throw new Error(`Missing model: ${name}`);
      const copy = node.clone(true);
      copy.position.set(0, 0, 0);
      return copy;
    };
    const place = (name: string, x: number, y: number, z: number, turn = 0, scale = 1) => {
      const node = take(name);
      node.position.set(x, y, z);
      node.rotation.y = turn;
      node.scale.setScalar(scale);
      scene.add(node);
      return node;
    };

    catTemplate = take("Cat");
    const catModel = take("Cat");
    cat.add(catModel);
    head = catModel.getObjectByName("Head");
    for (const n of ["LegFL", "LegFR", "LegBL", "LegBR"]) legs.push(catModel.getObjectByName(n)!);
    for (let i = 0; i < 4; i++) tail.push(catModel.getObjectByName(`Tail${i}`)!);

    // office
    place("Desk", -12, 0, -6);
    fixed(-12, 1.0, -6, 3, 0.14, 1.4);
    fixed(-12, 1.75, -6.32, 1.45, 0.9, 0.1);
    place("Chair", -9.6, 0, -5.4, -0.7);
    fixed(-9.6, 0.65, -5.4, 0.8, 1.3, 0.8);
    [-13.3, -12.7, -11.0].forEach((x, i) => addLoose(take("Mug"), boxShape(0.42, 0.46, 0.42), 0.25, x, 1.31, -5.6 + (i % 2) * 0.1, "ceramic"));
    sign("ASELSAN", -12, 3.7, -6);
    // school
    place("School", 12, 0, -9);
    fixed(12, 1.5, -9, 4.2, 3, 2.4);
    for (let i = 0; i < 9; i++) addLoose(take(`Book${i % 3}`), boxShape(1.08, 0.27, 0.78), 0.3, 10.8 + Math.floor(i / 3) * 1.2, 0.14 + (i % 3) * 0.27, -4.4, "soft");
    sign(lang === "tr" ? "Okul" : "School", 12, 4.6, -8);
    // match app
    place("Goal", 11, 0, 13);
    for (const x of [9, 13]) fixed(x, 1, 13, 0.22, 2, 0.22);
    fixed(11, 2, 13, 4.2, 0.2, 0.2);
    fixed(11, 1, 14, 4.2, 2, 0.1);
    football = addLoose(take("Ball"), new CANNON.Sphere(0.6), 0.35, 11, 0.6, 8.5, "ball", 0.3);
    sign("Maç Kaçta", 11, 3.3, 13);
    // lumia
    place("Lamp", -11, 0, 11);
    fixed(-11, 1.6, 11, 0.4, 3.2, 0.4);
    const glow = new THREE.PointLight("#ffb648", 30, 14);
    glow.position.set(-11, 3.2, 11);
    scene.add(glow);
    for (let i = 0; i < 6; i++) addLoose(take("Pot"), boxShape(0.55, 0.5, 0.55), 0.45, -13 + i * 0.85, 0.26, 7.3, "ceramic");
    sign("LumiaApp", -11, 4.7, 11);
    // assistant and mailbox
    const robot = place("Robot", 0, 0, -15.2, 0, 1.15);
    robotHead = robot.getObjectByName("RobotHead");
    fixed(0, 1.6, -15.2, 1.9, 3.2, 1.2);
    sign(lang === "tr" ? "Bana sorun" : "Ask me", 0, 4.7, -15.2);
    place("Mailbox", 0, 0, 17);
    fixed(0, 1.1, 17, 1.4, 2.2, 0.9);
    sign(lang === "tr" ? "İletişim" : "Contact", 0, 3.2, 17);
    // skyline and nature
    place("Tower", -15, 0, -13);
    fixed(-15, 2, -13, 2.2, 4, 2.2);
    for (let i = 0; i < 22; i++) {
      const a = (i / 22) * Math.PI * 2 + 0.14;
      const x = Math.cos(a) * 20.6, z = Math.sin(a) * 20.6;
      if (Math.hypot(x, z - 17) < 4 || Math.hypot(x + 15, z + 13) < 4) continue;
      place(i % 3 === 0 ? "Olive" : "Poplar", x, 0, z, i * 2.1, 0.85 + (i % 4) * 0.1);
      fixed(x, 1, z, 0.6, 2, 0.6);
    }
    for (const [x, z, s] of [[7, -14, 1.2], [-7, -15, 0.9], [17, 2, 1.4], [-18, 1, 1.1], [5, 18, 0.8]]) {
      place("Rock", x, 0, z, x, s);
      fixed(x, 0.3 * s, z, 1.3 * s, 0.6 * s, s);
    }
    // surprises
    place("Kilim", 6, 0.01, 3, 0.25);
    fish = place("Fish", -17.4, 1, -14.2);
    yarn = addLoose(take("Yarn"), new CANNON.Sphere(0.46), 0.25, -6, 0.47, 2, "soft", 0.45);
    crown = new THREE.Group();
    const gold = new THREE.MeshStandardMaterial({ color: "#e0a63a", metalness: 0.7, roughness: 0.3 });
    crown.add(new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.18, 0.1, 16, 1, true), gold));
    for (let i = 0; i < 5; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.14, 8), gold);
      spike.position.set(Math.cos((i / 5) * Math.PI * 2) * 0.19, 0.11, Math.sin((i / 5) * Math.PI * 2) * 0.19);
      crown.add(spike);
    }
    gold.side = THREE.DoubleSide;
    crown.position.set(0, 0.42, 0);
    crown.visible = false;
    head!.add(crown);
  };

  // ---- other visitors ------------------------------------------------------
  interface Guest { view: THREE.Group; legs: THREE.Object3D[]; coats: THREE.Material[]; pose: Pose; walk: number }
  const guests = new Map<string, Guest>();
  let presence: ReturnType<typeof joinPresence> | null = null;
  let catTemplate: THREE.Object3D | undefined;
  let lastSent = 0;

  const addGuest = (id: string, pose: Pose) => {
    const view = catTemplate!.clone(true) as THREE.Group;
    // The same visitor gets the same coat for everyone.
    const coat = new THREE.Color(COATS[[...id].reduce((sum, c) => sum + c.charCodeAt(0), 0) % COATS.length]);
    const painted = new Map<THREE.Material, THREE.Material>();
    view.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      const original = o.material as THREE.MeshStandardMaterial;
      const hsl = original.color.getHSL({ h: 0, s: 0, l: 0 }, THREE.SRGBColorSpace);
      if (hsl.l < 0.8) return; // eyes, nose and ears keep their colours
      if (!painted.has(original)) {
        const copy = original.clone();
        copy.color.copy(coat);
        painted.set(original, copy);
      }
      o.material = painted.get(original)!;
    });
    view.position.set(pose[0], pose[1], pose[2]);
    scene.add(view);
    const guest = { view, legs: ["LegFL", "LegFR", "LegBL", "LegBR"].map((n) => view.getObjectByName(n)!), coats: [...painted.values()], pose, walk: 0 };
    guests.set(id, guest);
    events.onGuests(guests.size);
    return guest;
  };
  const removeGuest = (id: string) => {
    const guest = guests.get(id);
    if (!guest) return;
    scene.remove(guest.view);
    guest.coats.forEach((m) => m.dispose());
    guests.delete(id);
    events.onGuests(guests.size);
  };
  const connect = () => {
    try {
      presence = joinPresence({
        onPose: (id, pose) => {
          const guest = guests.get(id);
          if (guest) guest.pose = pose;
          else if (guests.size < MAX_GUESTS) addGuest(id, pose);
        },
        onMeow: (id) => { if (guests.has(id)) sound.meow(); },
        onLeave: removeGuest,
      });
    } catch (err) {
      console.warn("Multiplayer unavailable", err);
    }
  };

  // ---- secrets & score -----------------------------------------------------
  const found = new Set<string>();
  let score = 0;
  let meows = 0;
  let spin = 0;
  const discover = (key: string) => {
    if (found.has(key)) return;
    found.add(key);
    sound.chime();
    if (found.size === SECRET_COUNT && crown) crown.visible = true;
    events.onSecret(key, found.size);
  };

  // ---- input ---------------------------------------------------------------
  const keys = new Set<string>();
  let target: THREE.Vector3 | null = null;
  let pointerDown = false;
  let wantsJump = false;
  const raycaster = new THREE.Raycaster();
  const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const typing = (e: Event) => e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|BUTTON|A)$/.test(e.target.tagName);
  const onKeyDown = (e: KeyboardEvent) => {
    if (typing(e) && (e.target as HTMLElement).tagName === "INPUT") return;
    if (e.code === "Space" && typing(e)) return;
    sound.unlock();
    keys.add(e.code);
    target = null;
    if (e.code === "Space") { wantsJump = true; e.preventDefault(); }
    if (e.code === "KeyE") meow();
    if (e.code.startsWith("Arrow")) e.preventDefault();
  };
  const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
  const onBlur = () => keys.clear();
  const aim = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    raycaster.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(plane, hit)) target = hit;
  };
  const onPointerDown = (e: PointerEvent) => { sound.unlock(); pointerDown = true; aim(e); };
  const onPointerMove = (e: PointerEvent) => { if (pointerDown) aim(e); };
  const onPointerUp = () => { pointerDown = false; };
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("blur", onBlur);
  window.addEventListener("resize", resize);
  renderer.domElement.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  function meow() {
    sound.unlock();
    sound.meow();
    presence?.sendMeow();
    if (Math.hypot(catBody.position.x, catBody.position.z + 13) < 4.5 && ++meows >= 3) {
      spin = Math.PI * 4;
      discover("robot");
    }
  }

  // ---- loop ----------------------------------------------------------------
  let station: StationId | null = null;
  let walk = 0;
  let previous = performance.now();
  const direction = new THREE.Vector3();
  const goal = new THREE.Vector3();
  const look = new THREE.Vector3();

  const frame = (now: number) => {
    const dt = Math.min((now - previous) / 1000, 0.05);
    previous = now;
    const p = catBody.position;

    const pressed = (...codes: string[]) => (codes.some((c) => keys.has(c)) ? 1 : 0);
    direction.set(pressed("KeyD", "ArrowRight") - pressed("KeyA", "ArrowLeft"), 0, pressed("KeyS", "ArrowDown") - pressed("KeyW", "ArrowUp"));
    if (!direction.lengthSq() && target) {
      direction.set(target.x - p.x, 0, target.z - p.z);
      if (direction.length() < 0.5) { direction.set(0, 0, 0); target = null; }
    }
    const moving = direction.lengthSq() > 0;
    const speed = keys.has("ShiftLeft") || keys.has("ShiftRight") ? 10 : 6.5;
    if (moving) {
      direction.normalize();
      const turn = Math.atan2(direction.x, direction.z) - cat.rotation.y;
      cat.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * Math.min(1, 12 * dt);
      walk += dt * speed * 2;
    }
    const blend = Math.min(1, 14 * dt);
    catBody.velocity.x += (direction.x * speed - catBody.velocity.x) * blend;
    catBody.velocity.z += (direction.z * speed - catBody.velocity.z) * blend;
    const grounded = Math.abs(catBody.velocity.y) < 0.6;
    if (wantsJump && grounded) { catBody.velocity.y = 9; sound.jump(); }
    wantsJump = false;

    // Beyond the rim there is no ground to stand on.
    for (const body of [catBody, ...loose.map((l) => l.body)]) {
      const off = Math.hypot(body.position.x, body.position.z) > ISLAND;
      body.collisionResponse = !off;
      if (off) body.wakeUp();
    }
    // A sleeping body behaves like a wall, so wake whatever the cat is about to touch.
    for (const item of loose) if (item.body.position.distanceTo(p) < 1.8) item.body.wakeUp();
    // Balls get a proper paw kick, otherwise the cat would just roll over them.
    for (const ball of [football, yarn]) {
      if (!ball || !moving) continue;
      const dx = ball.body.position.x - p.x, dz = ball.body.position.z - p.z, gap = Math.hypot(dx, dz);
      if (gap < 1.35 && Math.abs(ball.body.position.y - p.y) < 0.8 && dx * direction.x + dz * direction.z > 0) {
        const power = speed * (ball === football ? 1.6 : 1.1);
        sound.hit("ball", ball.body.velocity.length() < power / 2 ? power : 0);
        ball.body.velocity.set((dx / gap) * power, ball === football ? 2.5 : 1, (dz / gap) * power);
      }
    }
    world.step(1 / 60, dt, 3);
    if (p.y < -14) { catBody.position.copy(SPAWN); catBody.velocity.setZero(); target = null; }

    cat.position.set(p.x, p.y - CAT_R, p.z);
    legs.forEach((leg, i) => { leg.rotation.x = moving ? Math.sin(walk + (i === 1 || i === 2 ? Math.PI : 0)) * 0.65 : leg.rotation.x * 0.8; });
    tail.forEach((joint, i) => { joint.rotation.z = Math.sin(now / 420 - i * 0.7) * 0.14; });
    if (head) head.rotation.z = moving ? 0 : Math.sin(now / 1500) * 0.13;

    // About ten updates a second is enough; guests are smoothed in between.
    if (now - lastSent > 100) {
      lastSent = now;
      presence?.sendPose([cat.position.x, cat.position.y, cat.position.z, cat.rotation.y, moving ? 1 : 0]);
    }
    const ease = Math.min(1, 12 * dt);
    for (const guest of guests.values()) {
      const [x, y, z, heading, walking] = guest.pose;
      guest.view.position.lerp(goal.set(x, y, z), ease);
      const turn = heading - guest.view.rotation.y;
      guest.view.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * ease;
      guest.walk += dt * 13;
      guest.legs.forEach((leg, i) => { leg.rotation.x = walking ? Math.sin(guest.walk + (i === 1 || i === 2 ? Math.PI : 0)) * 0.65 : leg.rotation.x * 0.8; });
    }

    for (const item of loose) {
      item.view.position.copy(item.body.position as unknown as THREE.Vector3);
      item.view.quaternion.copy(item.body.quaternion as unknown as THREE.Quaternion);
      if (!item.moved && item.body.position.distanceTo(item.home) > 0.45) { item.moved = true; events.onScore(++score); }
      if (item.body.position.y < -16) {
        item.body.position.copy(item.home);
        item.body.velocity.setZero();
        item.body.angularVelocity.setZero();
        item.body.quaternion.set(0, 0, 0, 1);
        item.body.sleep();
      }
    }

    if (fish?.visible) {
      fish.rotation.y += dt * 2;
      fish.position.y = 1 + Math.sin(now / 400) * 0.2;
      if (Math.hypot(p.x - fish.position.x, p.z - fish.position.z) < 1.3) { fish.visible = false; discover("fish"); }
    }
    if (football && football.body.position.z > 13 && Math.abs(football.body.position.x - 11) < 2 && football.body.position.y < 2) discover("goal");
    if (yarn && Math.hypot(yarn.body.position.x - 6, yarn.body.position.z - 3) < 1.4) discover("yarn");
    if (p.y > 1.4 && Math.abs(p.x + 12) < 1.6 && Math.abs(p.z + 6) < 0.9 && grounded) discover("desk");
    if (robotHead) {
      if (spin > 0) { const step = Math.min(spin, dt * 9); robotHead.rotation.y += step; spin -= step; }
      else if (spin === 0 && meows < 3) robotHead.rotation.y = Math.max(-0.7, Math.min(0.7, Math.atan2(p.x, p.z + 15.2)));
    }

    const near = stations.find((s) => Math.hypot(p.x - s.x, p.z - s.z) < s.radius)?.id ?? null;
    if (near !== station) { station = near; events.onStation(near); }

    const zoom = camera.aspect < 0.8 ? 1.5 : 1;
    goal.set(p.x, Math.max(p.y - CAT_R, 0) + 12 * zoom, p.z + 13.5 * zoom);
    camera.position.lerp(goal, 1 - Math.pow(0.004, dt));
    look.set(camera.position.x, camera.position.y - 12 * zoom + 0.8, camera.position.z - 13.5 * zoom);
    camera.lookAt(look);
    sun.position.set(p.x - 10, 16, p.z + 9);
    sun.target.position.set(p.x, 0, p.z);
    renderer.render(scene, camera);
  };

  new GLTFLoader().load("/models/world.glb", (gltf) => {
    if (disposed) return;
    try {
      build(gltf.scene);
    } catch (err) {
      console.error(err);
      events.onError();
      return;
    }
    previous = performance.now();
    renderer.setAnimationLoop(frame);
    connect();
    events.onReady();
    if (import.meta.env.DEV) Object.assign(window, { __world: { catBody, loose, found, guests } });
  }, undefined, (err) => {
    console.error(err);
    if (!disposed) events.onError();
  });

  return {
    meow,
    jump() { sound.unlock(); wantsJump = true; },
    toggleSound: () => sound.toggle(),
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      presence?.leave();
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerUp);
      sound.dispose();
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        for (const m of [o.material].flat()) m.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    },
  };
}
