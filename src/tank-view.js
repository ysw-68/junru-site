import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const panelTexture = (cols, rows) => {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#c5ced4";
  ctx.fillRect(0, 0, 1024, 1024);
  const cellW = 1024 / cols;
  const cellH = 1024 / rows;
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const cx = x * cellW + cellW / 2;
      const cy = y * cellH + cellH / 2;
      const radius = Math.min(cellW, cellH) * 0.32;
      const shade = ctx.createRadialGradient(cx - radius * 0.2, cy - radius * 0.26, radius * 0.08, cx, cy, radius);
      shade.addColorStop(0, "#f7fafb");
      shade.addColorStop(0.68, "#d5dee4");
      shade.addColorStop(1, "#8d9aa3");
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(62, 76, 86, 0.5)";
      ctx.lineWidth = 10;
      ctx.strokeRect(x * cellW + cellW * 0.07, y * cellH + cellH * 0.1, cellW * 0.86, cellH * 0.8);
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
};

const steel = (map) =>
  new THREE.MeshStandardMaterial({
    color: map ? 0xffffff : 0xb7c2c8,
    map,
    metalness: 0.88,
    roughness: 0.3,
  });

export const buildTank = () => {
  const tank = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.35, 1.22, 1.42), [
    steel(panelTexture(3, 3)),
    steel(panelTexture(3, 3)),
    steel(panelTexture(4, 2)),
    steel(),
    steel(panelTexture(4, 3)),
    steel(panelTexture(4, 3)),
  ]);
  body.position.y = 0.86;
  body.castShadow = true;
  body.receiveShadow = true;
  tank.add(body);

  const frame = new THREE.MeshStandardMaterial({ color: 0x8e9aa2, metalness: 0.72, roughness: 0.38 });
  const pipe = new THREE.MeshStandardMaterial({ color: 0xd7e0e5, metalness: 0.92, roughness: 0.2 });

  [-0.55, 0.55].forEach((z) => {
    const runner = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.08, 0.12), frame);
    runner.position.set(0, 0.08, z);
    runner.castShadow = true;
    runner.receiveShadow = true;
    tank.add(runner);
  });
  [-0.9, 0, 0.9].forEach((x) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.08, 1.22), frame);
    beam.position.set(x, 0.16, 0);
    beam.castShadow = true;
    tank.add(beam);
  });

  const manhole = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 28), pipe);
  manhole.position.set(-0.38, 1.51, 0.08);
  manhole.castShadow = true;
  tank.add(manhole);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.26, 18), pipe);
  neck.position.set(0.58, 1.6, -0.18);
  neck.castShadow = true;
  tank.add(neck);

  const outlet = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.26, 16), pipe);
  outlet.rotation.z = Math.PI / 2;
  outlet.position.set(1.28, 0.5, 0.22);
  outlet.castShadow = true;
  tank.add(outlet);

  [-0.16, 0.16].forEach((x) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.035, 1.12, 0.035), frame);
    rail.position.set(0.74 + x, 0.78, 0.78);
    rail.castShadow = true;
    tank.add(rail);
  });
  for (let step = 0; step < 6; step += 1) {
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.028, 0.028), frame);
    rung.position.set(0.74, 0.34 + step * 0.17, 0.78);
    tank.add(rung);
  }

  return tank;
};

const jacket = new THREE.MeshStandardMaterial({ color: 0xf3f0ea, metalness: 0.06, roughness: 0.62 });
const foam = new THREE.MeshStandardMaterial({ color: 0xc4a574, metalness: 0.04, roughness: 0.82 });

export const buildPipe = () => {
  const pipes = new THREE.Group();
  const makePipe = (y, z, length) => {
    const piece = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, length, 36), jacket);
    shell.rotation.z = Math.PI / 2;
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, length + 0.42, 24), steel());
    core.rotation.z = Math.PI / 2;
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.1, 24), foam);
    ring.rotation.z = Math.PI / 2;
    ring.position.x = length / 2 - 0.04;
    piece.add(shell, core, ring);
    piece.position.set(0, y, z);
    return piece;
  };
  pipes.add(makePipe(0.46, 0.22, 2.35));
  pipes.add(makePipe(1.02, -0.18, 2.05));
  pipes.rotation.y = 0.35;
  return pipes;
};

export const buildPump = () => {
  const set = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.92, 1.05), [
    steel(panelTexture(2, 2)),
    steel(panelTexture(2, 2)),
    steel(panelTexture(4, 2)),
    steel(),
    steel(panelTexture(5, 2)),
    steel(panelTexture(5, 2)),
  ]);
  body.position.set(0.28, 0.72, 0);
  set.add(body);
  const blue = new THREE.MeshStandardMaterial({ color: 0x2c6f98, metalness: 0.4, roughness: 0.42 });
  const cabinet = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.72, 0.52), blue);
  cabinet.position.set(-1.18, 0.5, 0.12);
  set.add(cabinet);
  const pump = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.42, 22), steel());
  pump.rotation.z = Math.PI / 2;
  pump.position.set(-1.18, 0.28, -0.22);
  set.add(pump);
  const link = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 12), steel());
  link.rotation.z = Math.PI / 2;
  link.position.set(-0.72, 0.42, 0.05);
  set.add(link);
  [-0.9, 0.2, 1.15].forEach((x) => {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.9), steel());
    foot.position.set(x, 0.12, 0);
    set.add(foot);
  });
  return set;
};

export const mountProductViewer = ({ canvas, stage, backdrop, closeButton, hint, createModel }) => {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, premultipliedAlpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(640, 512, false);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  scene.environment = pmrem.fromScene(room).texture;
  room.dispose();
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 40);
  camera.position.set(3.35, 1.9, 3.55);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 0.78, 0);
  controls.enableDamping = true;
  controls.autoRotate = !reducedMotion;
  controls.autoRotateSpeed = 0.65;
  controls.minDistance = 2.5;
  controls.maxDistance = 7.2;
  controls.minPolarAngle = 0.4;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.enablePan = false;
  controls.update();

  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const sun = new THREE.DirectionalLight(0xffffff, 2.4);
  sun.position.set(4.2, 7.2, 3.1);
  sun.castShadow = false;
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xd5e6ee, 0.85);
  fill.position.set(-3.5, 2.2, -2.4);
  scene.add(fill);

  const shadowCanvas = document.createElement("canvas");
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const shadowCtx = shadowCanvas.getContext("2d");
  const shade = shadowCtx.createRadialGradient(128, 128, 18, 128, 128, 122);
  shade.addColorStop(0, "rgba(8, 19, 28, 0.5)");
  shade.addColorStop(0.42, "rgba(8, 19, 28, 0.22)");
  shade.addColorStop(1, "rgba(8, 19, 28, 0)");
  shadowCtx.fillStyle = shade;
  shadowCtx.fillRect(0, 0, 256, 256);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(4.4, 2.6),
    new THREE.MeshBasicMaterial({
      map: new THREE.CanvasTexture(shadowCanvas),
      transparent: true,
      depthWrite: false,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  scene.add(shadow);
  const tank = createModel();
  scene.add(tank);
  const restYaw = tank.rotation.y;

  const restCam = new THREE.Vector3(3.35, 1.9, 3.55);
  const arriveCam = new THREE.Vector3(2.45, 1.28, 3.05);
  const restLight = 2.4;
  const arriveLight = 3.35;
  let glide = null;

  const easeOut = (amount) => 1 - (1 - amount) ** 3;

  const beginGlide = (opening) => {
    controls.enabled = false;
    glide = {
      start: performance.now(),
      dur: 800,
      camFrom: camera.position.clone(),
      camTo: opening ? arriveCam : restCam,
      yawFrom: tank.rotation.y,
      yawTo: opening ? restYaw - 0.72 : restYaw,
      lightFrom: sun.intensity,
      lightTo: opening ? arriveLight : restLight,
    };
  };

  const finishGlide = () => {
    glide = null;
    controls.enabled = true;
    controls.autoRotate = stage.classList.contains("is-open") ? false : !reducedMotion;
    controls.update();
  };

  const home = stage.parentElement;
  let alive = false;
  let pointer = null;
  let pressedWhileOpen = false;
  let motion = 0;
  let flight = 0;
  let lockSize = false;

  const pose = (from, laid) => {
    const dx = from.left + from.width / 2 - (laid.left + laid.width / 2);
    const dy = from.top + from.height / 2 - (laid.top + laid.height / 2);
    const scale = Math.min(from.width / laid.width, from.height / laid.height);
    return `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(${scale})`;
  };

  const afterMotion = (fn) => {
    const id = ++motion;
    window.setTimeout(() => {
      if (id === motion) fn();
    }, reducedMotion ? 0 : 860);
  };

  const resize = () => {
    if (lockSize) return;
    const width = stage.clientWidth;
    const height = stage.clientHeight;
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
  };

  const frame = () => {
    if (!alive) return;
    if (glide) {
      const progress = Math.min(1, (performance.now() - glide.start) / glide.dur);
      const eased = easeOut(progress);
      camera.position.lerpVectors(glide.camFrom, glide.camTo, eased);
      tank.rotation.y = glide.yawFrom + (glide.yawTo - glide.yawFrom) * eased;
      sun.intensity = glide.lightFrom + (glide.lightTo - glide.lightFrom) * eased;
      camera.lookAt(controls.target);
      if (progress >= 1) finishGlide();
    } else {
      controls.update();
    }
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  };

  const setOpen = (open) => {
    hint.textContent = open ? "拖动旋转 · 滚轮拉近" : "样稿模型 · 移入投射 · 点击放大后拖动查看";
    closeButton.hidden = !open;
    stage.setAttribute("aria-expanded", open ? "true" : "false");
  };

  const restore = () => {
    flight += 1;
    glide = null;
    camera.position.copy(restCam);
    tank.rotation.y = restYaw;
    sun.intensity = restLight;
    controls.enabled = true;
    controls.update();
    lockSize = false;
    stage.classList.remove("is-open", "is-projecting", "is-landed", "is-closing");
    stage.style.transform = "";
    home.appendChild(stage);
    backdrop.hidden = true;
    backdrop.classList.remove("is-in", "is-closing");
    document.body.classList.remove("tank-open");
    controls.autoRotate = !reducedMotion;
    setOpen(false);
    requestAnimationFrame(resize);
  };

  const open = () => {
    if (stage.classList.contains("is-open")) return;
    const from = stage.getBoundingClientRect();
    backdrop.hidden = false;
    backdrop.appendChild(stage);
    stage.classList.add("is-open");
    document.body.classList.add("tank-open");
    controls.autoRotate = false;
    setOpen(true);
    resize();
    if (reducedMotion) {
      backdrop.classList.add("is-in");
      return;
    }
    const laid = stage.getBoundingClientRect();
    stage.style.transition = "none";
    stage.style.transform = pose(from, laid);
    stage.getBoundingClientRect();
    stage.classList.add("is-projecting");
    stage.style.transition = "";
    lockSize = true;
    beginGlide(true);
    requestAnimationFrame(() => {
      stage.style.transform = "translate(-50%, -50%) scale(1)";
      backdrop.classList.add("is-in");
    });
    afterMotion(() => {
      stage.classList.remove("is-projecting");
      stage.style.transform = "";
      lockSize = false;
    });
  };

  const close = () => {
    if (!stage.classList.contains("is-open") || stage.classList.contains("is-closing")) return;
    if (reducedMotion) {
      restore();
      return;
    }
    const ticket = ++flight;
    const back = home.getBoundingClientRect();
    const laid = stage.getBoundingClientRect();
    beginGlide(false);
    lockSize = true;
    stage.classList.add("is-closing");
    backdrop.classList.add("is-closing");
    stage.style.transition = "none";
    stage.style.transform = "translate(-50%, -50%) scale(1)";
    stage.classList.remove("is-projecting");
    stage.getBoundingClientRect();
    stage.classList.add("is-projecting");
    stage.style.transition = "";
    backdrop.classList.remove("is-in");
    requestAnimationFrame(() => {
      if (ticket !== flight) return;
      stage.style.transform = pose(back, laid);
    });
    afterMotion(() => {
      if (ticket !== flight) return;
      restore();
    });
  };

  stage.addEventListener("pointerdown", (event) => {
    if (event.target.closest(".tank-close")) return;
    pointer = { x: event.clientX, y: event.clientY };
    pressedWhileOpen = stage.classList.contains("is-open") || stage.classList.contains("is-closing");
    controls.autoRotate = false;
  });

  stage.addEventListener("pointerup", (event) => {
    if (!pointer || event.target.closest(".tank-close")) {
      pointer = null;
      return;
    }
    const movedX = event.clientX - pointer.x;
    const movedY = event.clientY - pointer.y;
    const blocked = pressedWhileOpen;
    pointer = null;
    pressedWhileOpen = false;
    if (blocked || movedX * movedX + movedY * movedY > 25) return;
    if (!stage.classList.contains("is-open") && !stage.classList.contains("is-closing")) open();
  });

  stage.addEventListener("click", (event) => {
    event.stopPropagation();
  });

  stage.addEventListener("pointerleave", () => {
    if (!stage.classList.contains("is-open") && !stage.classList.contains("is-closing") && !reducedMotion) {
      controls.autoRotate = true;
    }
  });

  stage.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    open();
  });

  closeButton.addEventListener("click", (event) => {
    event.stopPropagation();
    close();
  });
  backdrop.addEventListener("click", (event) => {
    if (event.target !== backdrop) return;
    close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") close();
  });

  new ResizeObserver(resize).observe(stage);
  resize();
  setOpen(false);

  return {
    setActive(active) {
      if (active && !alive) {
        alive = true;
        requestAnimationFrame(frame);
        resize();
        return;
      }
      if (!active) {
        alive = false;
        if (stage.classList.contains("is-open")) restore();
      }
    },
    close,
  };
};
