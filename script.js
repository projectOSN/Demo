import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

// ===== DOM =====
const loaderEl = document.getElementById("loader");
const progressEl = document.querySelector(".loader-progress");
const statusEl = document.querySelector(".loader-status");
const canvasContainer = document.getElementById("canvas-container");
const coordX = document.getElementById("coord-x");
const coordY = document.getElementById("coord-y");
const coordZ = document.getElementById("coord-z");
const fpsEl = document.getElementById("fps-counter");

// ===== SCENE SETUP =====
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x0a0a12, 0.012);
scene.background = new THREE.Color(0x05050a);

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  500
);
camera.position.set(25, 18, 35);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
canvasContainer.appendChild(renderer.domElement);

// Controls
const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.05;
controls.minDistance = 10;
controls.maxDistance = 120;
controls.maxPolarAngle = Math.PI * 0.48;
controls.target.set(0, 5, 0);

// Post-processing (Bloom for neon glow)
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloomPass = new UnrealBloomPass(
  new THREE.Vector2(window.innerWidth, window.innerHeight),
  1.2,  // strength
  0.4,  // radius
  0.85  // threshold
);
composer.addPass(bloomPass);

// ===== LIGHTS =====
const ambient = new THREE.AmbientLight(0x1a1a2e, 0.4);
scene.add(ambient);

const dirLight = new THREE.DirectionalLight(0x6688ff, 0.6);
dirLight.position.set(30, 50, 20);
scene.add(dirLight);

// Neon point lights
const neonColors = [0xff2a6d, 0x05d9e8, 0xd300c5, 0xf9f002];
const pointLights = [];
neonColors.forEach((color, i) => {
  const light = new THREE.PointLight(color, 2.5, 40);
  const angle = (i / neonColors.length) * Math.PI * 2;
  light.position.set(Math.cos(angle) * 20, 8 + Math.random() * 6, Math.sin(angle) * 20);
  scene.add(light);
  pointLights.push(light);
});

// ===== GROUND =====
const groundGeo = new THREE.PlaneGeometry(200, 200, 50, 50);
const groundMat = new THREE.MeshStandardMaterial({
  color: 0x0a0a15,
  metalness: 0.8,
  roughness: 0.4,
  wireframe: false,
});
const ground = new THREE.Mesh(groundGeo, groundMat);
ground.rotation.x = -Math.PI / 2;
ground.position.y = 0;
scene.add(ground);

// Grid helper (subtle)
const grid = new THREE.GridHelper(200, 80, 0x05d9e8, 0x1a1a2e);
grid.material.opacity = 0.15;
grid.material.transparent = true;
grid.position.y = 0.01;
scene.add(grid);

// ===== BUILDINGS =====
const buildings = new THREE.Group();
scene.add(buildings);

function createBuilding(x, z, w, d, h) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({
    color: 0x0d0d1a,
    metalness: 0.7,
    roughness: 0.3,
    emissive: 0x050510,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(x, h / 2, z);

  // Neon edges (wireframe overlay)
  const edges = new THREE.EdgesGeometry(geo);
  const edgeColor = neonColors[Math.floor(Math.random() * neonColors.length)];
  const edgeMat = new THREE.LineBasicMaterial({
    color: edgeColor,
    transparent: true,
    opacity: 0.7,
  });
  const edgeLines = new THREE.LineSegments(edges, edgeMat);
  edgeLines.position.copy(mesh.position);
  buildings.add(mesh);
  buildings.add(edgeLines);

  // Windows (emissive planes)
  const winCount = Math.floor(h / 3);
  for (let i = 0; i < winCount; i++) {
    if (Math.random() > 0.4) {
      const winGeo = new THREE.PlaneGeometry(w * 0.6, 0.8);
      const winColor = Math.random() > 0.5 ? 0x05d9e8 : 0xff2a6d;
      const winMat = new THREE.MeshBasicMaterial({
        color: winColor,
        transparent: true,
        opacity: 0.6 + Math.random() * 0.3,
        side: THREE.DoubleSide,
      });
      const win = new THREE.Mesh(winGeo, winMat);
      win.position.set(x, 1.5 + i * 2.5, z + d / 2 + 0.01);
      buildings.add(win);

      // Back face
      const win2 = win.clone();
      win2.position.z = z - d / 2 - 0.01;
      win2.rotation.y = Math.PI;
      buildings.add(win2);
    }
  }

  return mesh;
}

// Generate city
const buildingPositions = [];
for (let i = 0; i < 60; i++) {
  const x = (Math.random() - 0.5) * 90;
  const z = (Math.random() - 0.5) * 90;
  // Keep center clear
  if (Math.abs(x) < 8 && Math.abs(z) < 8) continue;
  const w = 2 + Math.random() * 5;
  const d = 2 + Math.random() * 5;
  const h = 4 + Math.random() * 25;
  createBuilding(x, z, w, d, h);
  buildingPositions.push({ x, z, h });
}

// Central tall tower
createBuilding(0, 0, 4, 4, 35);

// ===== HOLOGRAM RINGS =====
const holoGroup = new THREE.Group();
scene.add(holoGroup);

function createHoloRing(radius, y, color) {
  const geo = new THREE.TorusGeometry(radius, 0.08, 8, 64);
  const mat = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.6,
  });
  const ring = new THREE.Mesh(geo, mat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = y;
  holoGroup.add(ring);
  return ring;
}

const rings = [
  createHoloRing(6, 2, 0x05d9e8),
  createHoloRing(8, 4, 0xff2a6d),
  createHoloRing(10, 6, 0xd300c5),
];

// ===== PARTICLES (Rain / Digital dust) =====
const particleCount = 3000;
const particleGeo = new THREE.BufferGeometry();
const positions = new Float32Array(particleCount * 3);
const velocities = new Float32Array(particleCount);

for (let i = 0; i < particleCount; i++) {
  positions[i * 3] = (Math.random() - 0.5) * 120;
  positions[i * 3 + 1] = Math.random() * 60;
  positions[i * 3 + 2] = (Math.random() - 0.5) * 120;
  velocities[i] = 0.05 + Math.random() * 0.15;
}

particleGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));

const particleMat = new THREE.PointsMaterial({
  color: 0x05d9e8,
  size: 0.12,
  transparent: true,
  opacity: 0.5,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

const particles = new THREE.Points(particleGeo, particleMat);
scene.add(particles);

// ===== FLOATING CUBES (data nodes) =====
const floatingCubes = [];
for (let i = 0; i < 15; i++) {
  const size = 0.3 + Math.random() * 0.6;
  const geo = new THREE.BoxGeometry(size, size, size);
  const color = neonColors[Math.floor(Math.random() * neonColors.length)];
  const mat = new THREE.MeshBasicMaterial({
    color,
    wireframe: true,
    transparent: true,
    opacity: 0.7,
  });
  const cube = new THREE.Mesh(geo, mat);
  cube.position.set(
    (Math.random() - 0.5) * 50,
    5 + Math.random() * 20,
    (Math.random() - 0.5) * 50
  );
  cube.userData = {
    speed: 0.3 + Math.random() * 0.8,
    offset: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.02,
  };
  scene.add(cube);
  floatingCubes.push(cube);
}

// ===== RESIZE =====
window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  composer.setSize(window.innerWidth, window.innerHeight);
});

// ===== UI NAVIGATION =====
const panels = {
  home: document.getElementById("panel-home"),
  about: document.getElementById("panel-about"),
  features: document.getElementById("panel-features"),
  contact: document.getElementById("panel-contact"),
};

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    const section = btn.dataset.section;
    Object.values(panels).forEach((p) => p.classList.add("hidden"));
    if (panels[section]) {
      panels[section].classList.remove("hidden");
    }
  });
});

document.getElementById("btn-explore")?.addEventListener("click", () => {
  // Smooth camera dive
  const targetPos = new THREE.Vector3(12, 8, 18);
  const startPos = camera.position.clone();
  let t = 0;
  const dive = () => {
    t += 0.02;
    if (t > 1) return;
    camera.position.lerpVectors(startPos, targetPos, easeInOut(t));
    controls.target.lerp(new THREE.Vector3(0, 4, 0), 0.05);
    requestAnimationFrame(dive);
  };
  dive();
});

document.getElementById("btn-info")?.addEventListener("click", () => {
  document.querySelector('[data-section="about"]').click();
});

function easeInOut(t) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

// ===== ANIMATION LOOP =====
let lastTime = performance.now();
let frames = 0;
let fps = 60;

function animate() {
  requestAnimationFrame(animate);

  const now = performance.now();
  const delta = (now - lastTime) / 1000;
  frames++;

  if (now >= lastTime + 1000) {
    fps = Math.round((frames * 1000) / (now - lastTime));
    fpsEl.textContent = fps;
    frames = 0;
    lastTime = now;
  }

  // Update coords
  coordX.textContent = camera.position.x.toFixed(1);
  coordY.textContent = camera.position.y.toFixed(1);
  coordZ.textContent = camera.position.z.toFixed(1);

  // Rotate hologram rings
  rings.forEach((ring, i) => {
    ring.rotation.z += 0.003 * (i % 2 === 0 ? 1 : -1);
    ring.material.opacity = 0.4 + Math.sin(now * 0.002 + i) * 0.2;
  });

  // Animate particles (rain)
  const pos = particles.geometry.attributes.position.array;
  for (let i = 0; i < particleCount; i++) {
    pos[i * 3 + 1] -= velocities[i];
    if (pos[i * 3 + 1] < 0) {
      pos[i * 3 + 1] = 50 + Math.random() * 10;
      pos[i * 3] = (Math.random() - 0.5) * 120;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 120;
    }
  }
  particles.geometry.attributes.position.needsUpdate = true;

  // Floating cubes
  floatingCubes.forEach((cube) => {
    const { speed, offset, rotSpeed } = cube.userData;
    cube.position.y += Math.sin(now * 0.001 * speed + offset) * 0.01;
    cube.rotation.x += rotSpeed;
    cube.rotation.y += rotSpeed * 1.3;
  });

  // Pulse point lights
  pointLights.forEach((light, i) => {
    light.intensity = 2 + Math.sin(now * 0.002 + i * 1.5) * 0.8;
  });

  controls.update();
  composer.render();
}

// ===== LOADER SIMULATION =====
let loadProgress = 0;
const loadInterval = setInterval(() => {
  loadProgress += Math.random() * 18;
  if (loadProgress >= 100) {
    loadProgress = 100;
    clearInterval(loadInterval);
    progressEl.style.width = "100%";
    statusEl.textContent = "SYSTEM READY";
    setTimeout(() => {
      loaderEl.classList.add("hidden");
      animate();
    }, 400);
  } else {
    progressEl.style.width = `${loadProgress}%`;
    const messages = [
      "LOADING NEON ASSETS...",
      "INITIALIZING CITY GRID...",
      "SYNCING HOLOGRAMS...",
      "CALIBRATING SENSORS...",
      "ALMOST THERE...",
    ];
    statusEl.textContent = messages[Math.floor(loadProgress / 20)] || "LOADING...";
  }
}, 120);
