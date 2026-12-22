import * as THREE from "three";
import { make_pixel_pipeline } from "./pixel_pipeline";
import {
  lamp_material,
  make_blocks,
  make_boat,
  make_ground,
  make_traffic,
} from "./town_blocks";
import type { Block } from "./town_blocks";

const DAY = {
  sea: "#2f9fc4",
  sun: "#fff0d2",
  sky: "#d6ecff",
  ground: "#8d9b6a",
};
const NIGHT = {
  sea: "#1d2f63",
  sun: "#a9bcff",
  sky: "#7f92dc",
  ground: "#3a3f74",
};
const PIXEL = matchMedia("(max-width: 899px)").matches ? 3 : 4;
const QUARTER = Math.PI / 2;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const settle = (rate: number, delta: number) => 1 - Math.exp(-rate * delta);

export function start_town() {
  const canvas = document.querySelector<HTMLCanvasElement>("#town");
  const tag = document.querySelector<HTMLElement>("#town-tag");
  if (!canvas || !tag) return;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false });
  } catch {
    /* No WebGL: the page stays the plain readable list it starts as. */
    return;
  }
  const still = matchMedia("(prefers-reduced-motion: reduce)");
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const background = new THREE.Color(DAY.sea);
  scene.background = background;
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 220);
  const ambient = new THREE.HemisphereLight(DAY.sky, DAY.ground, 2.3);
  const sun = new THREE.DirectionalLight(DAY.sun, 3.4);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -24,
    right: 24,
    top: 24,
    bottom: -24,
    near: 1,
    far: 120,
  });
  sun.shadow.normalBias = 0.05;
  sun.position.set(-14, 34, 20);
  scene.add(ambient, sun);

  const blocks = make_blocks();
  const traffic = make_traffic();
  const boat = make_boat();
  const surroundings = [make_ground(), traffic.group, boat];
  scene.add(...surroundings);
  for (const block of blocks) {
    block.group.traverse((child) => (child.userData["block"] = block));
    scene.add(block.group);
  }

  const { composer, set_pixel_size } = make_pixel_pipeline(
    renderer,
    scene,
    camera,
    PIXEL,
  );

  let yaw = Math.PI / 4;
  let yaw_aim = yaw;
  let night = 0;
  let night_aim = 0;
  let span = 40;
  let open: Block | null = null;
  let hovered: Block | null = null;
  const look_at = new THREE.Vector3();
  const shift = new THREE.Vector2();
  let width = 1;
  let height = 1;

  const is_wide = () => width >= 900;
  const aim = () => {
    const aspect = width / height;
    if (open)
      return {
        x: open.group.position.x,
        y: open.height * 0.36,
        z: open.group.position.z,
        span: is_wide() ? 17 : 15 / Math.min(1, aspect * 0.8),
        shift_x: is_wide() ? -0.17 : 0,
        shift_y: is_wide() ? 0.05 : 0.2,
      };
    return {
      x: 0,
      y: 0,
      z: 0,
      span: is_wide() ? Math.max(34, 60 / aspect) : 46 / aspect,
      shift_x: is_wide() ? 0.09 : 0,
      shift_y: is_wide() ? 0.012 : -0.09,
    };
  };

  const place_camera = () => {
    const aspect = width / height;
    const half = span / 2;
    camera.left = -half * aspect;
    camera.right = half * aspect;
    camera.top = half;
    camera.bottom = -half;
    camera.position.set(
      look_at.x + Math.sin(yaw) * 60,
      look_at.y + 46,
      look_at.z + Math.cos(yaw) * 60,
    );
    camera.lookAt(look_at);
    /* Shift the frame, not the target, so turning still pivots on the town. */
    const dx = shift.x * span * aspect;
    const dy = shift.y * span;
    camera.left -= dx;
    camera.right -= dx;
    camera.top -= dy;
    camera.bottom -= dy;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
  };

  /* The build bar shows each building, photographed by the same camera. */
  const take_portraits = () => {
    const size = 132;
    renderer.setSize(size, size, false);
    composer.setSize(size, size);
    set_pixel_size(2);
    scene.background = new THREE.Color("#8fd0e6");
    for (const thing of surroundings) thing.visible = false;
    for (const block of blocks) {
      const frame = document.querySelector<HTMLCanvasElement>(
        `[data-portrait="${block.key}"]`,
      );
      if (!frame) continue;
      for (const other of blocks) other.group.visible = other === block;
      const half = Math.max(5.2, block.height * 0.74);
      camera.left = camera.bottom = -half;
      camera.right = camera.top = half;
      const { x, z } = block.group.position;
      camera.position.set(x + 42, 46, z + 42);
      camera.lookAt(x, block.height * 0.4, z);
      camera.updateProjectionMatrix();
      block.animate?.(1);
      composer.render();
      frame.width = frame.height = size;
      frame.getContext("2d")?.drawImage(canvas, 0, 0);
    }
    for (const block of blocks) block.group.visible = true;
    for (const thing of surroundings) thing.visible = true;
    scene.background = background;
    set_pixel_size(PIXEL);
  };

  const resize = () => {
    width = Math.max(1, canvas.clientWidth);
    height = Math.max(1, canvas.clientHeight);
    renderer.setSize(width, height, false);
    composer.setSize(width, height);
  };

  const panels = [...document.querySelectorAll<HTMLElement>("[data-panel]")];
  const buttons = [...document.querySelectorAll<HTMLElement>("[data-visit]")];
  const root = document.documentElement;
  const visit = (key: string | null, focus = false) => {
    open = blocks.find((block) => block.key === key) ?? null;
    root.toggleAttribute("data-visiting", !!open);
    for (const panel of panels) {
      const active = panel.dataset["panel"] === open?.key;
      panel.toggleAttribute("data-open", active);
      if (active) {
        panel.scrollTop = 0;
        if (focus) panel.focus({ preventScroll: true });
      }
    }
    for (const button of buttons)
      button.setAttribute(
        "aria-pressed",
        String(button.dataset["visit"] === open?.key),
      );
    history.replaceState(null, "", open ? `#${open.key}` : location.pathname);
  };

  for (const button of buttons)
    button.addEventListener("click", () => {
      const key = button.dataset["visit"] ?? null;
      visit(open?.key === key ? null : key, true);
    });
  /* Focus inside a closing panel goes back to the button that opened it. */
  const leave = () => {
    const key = open?.key;
    const inside = document.activeElement?.closest("[data-panel]");
    visit(null);
    if (inside)
      buttons.find((button) => button.dataset["visit"] === key)?.focus();
  };
  for (const button of document.querySelectorAll("[data-leave]"))
    button.addEventListener("click", leave);
  const turn = (steps: number) => {
    yaw_aim =
      Math.PI / 4 +
      (Math.round((yaw_aim - Math.PI / 4) / QUARTER) + steps) * QUARTER;
  };
  document
    .querySelector("#turn-left")
    ?.addEventListener("click", () => turn(-1));
  document
    .querySelector("#turn-right")
    ?.addEventListener("click", () => turn(1));
  const night_button = document.querySelector("#night");
  night_button?.addEventListener("click", () => {
    night_aim = night_aim ? 0 : 1;
    night_button.setAttribute("aria-pressed", String(!!night_aim));
    root.toggleAttribute("data-night", !!night_aim);
  });
  addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Escape") leave();
    if (event.key === "q") turn(-1);
    if (event.key === "e") turn(1);
  });

  const ray = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const block_under = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    pointer.set(
      ((event.clientX - box.left) / box.width) * 2 - 1,
      1 - ((event.clientY - box.top) / box.height) * 2,
    );
    ray.setFromCamera(pointer, camera);
    const hit = ray.intersectObjects(
      blocks.map((block) => block.group),
      true,
    )[0];
    return (hit?.object.userData["block"] as Block | undefined) ?? null;
  };

  let drag: { x: number; yaw: number; moved: boolean } | null = null;
  canvas.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) return;
    drag = { x: event.clientX, yaw: yaw_aim, moved: false };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener("pointermove", (event) => {
    if (drag) {
      const distance = event.clientX - drag.x;
      if (Math.abs(distance) > 6) drag.moved = true;
      if (drag.moved) yaw_aim = drag.yaw - distance * 0.007;
      return;
    }
    hovered = event.pointerType === "mouse" ? block_under(event) : null;
    canvas.style.cursor = hovered ? "pointer" : "grab";
  });
  canvas.addEventListener("pointerleave", () => (hovered = null));
  canvas.addEventListener("pointercancel", () => (drag = null));
  canvas.addEventListener("pointerup", (event) => {
    if (!drag) return;
    if (drag.moved) turn(0);
    else {
      const block = block_under(event);
      visit(block && block !== open ? block.key : null);
    }
    drag = null;
  });
  for (const button of buttons) {
    const find = () =>
      (hovered =
        blocks.find((block) => block.key === button.dataset["visit"]) ?? null);
    button.addEventListener("pointerenter", find);
    button.addEventListener("pointerleave", () => (hovered = null));
  }

  const tones = {
    sea: [new THREE.Color(DAY.sea), new THREE.Color(NIGHT.sea)],
    sun: [new THREE.Color(DAY.sun), new THREE.Color(NIGHT.sun)],
    sky: [new THREE.Color(DAY.sky), new THREE.Color(NIGHT.sky)],
    ground: [new THREE.Color(DAY.ground), new THREE.Color(NIGHT.ground)],
  };
  const blend = (target: THREE.Color, tone: THREE.Color[]) => {
    if (tone[0] && tone[1]) target.lerpColors(tone[0], tone[1], night);
  };

  const names = new Map(
    buttons.map((button) => [
      button.dataset["visit"],
      button.dataset["name"] ?? "",
    ]),
  );
  const place_tag = () => {
    tag.hidden = !hovered || hovered === open;
    if (!hovered || tag.hidden) return;
    const at = hovered.group.position.clone();
    at.y = hovered.height + 0.6;
    at.project(camera);
    tag.textContent = names.get(hovered.key) ?? "";
    tag.style.translate = `calc(${((at.x + 1) / 2) * width}px - 50%) calc(${((1 - at.y) / 2) * height}px - 100%)`;
  };

  take_portraits();
  /* The canvas has no size until this class shows it. */
  root.classList.add("town-ready");
  resize();
  addEventListener("resize", resize);
  visit(location.hash.slice(1) || null);

  const first = aim();
  look_at.set(first.x, first.y, first.z);
  span = first.span;
  shift.set(first.shift_x, first.shift_y);

  /* Buildings go up one after another, overshooting a little as they land. */
  const rise = (time: number, order: number) => {
    if (still.matches) return 1;
    const t = Math.min(1, Math.max(0.001, (time - 0.25 - order * 0.13) / 0.7));
    const back = t - 1;
    return Math.max(0.001, 1 + 2.4 * back ** 3 + 1.4 * back ** 2);
  };

  let previous = performance.now();
  let time = 0;
  const frame = (now: number) => {
    const delta = Math.min(0.1, (now - previous) / 1000);
    previous = now;
    time += delta;
    const town_time = still.matches ? 1 : time;
    const goal = aim();
    const pace = still.matches ? 1 : settle(5.5, delta);
    look_at.x = mix(look_at.x, goal.x, pace);
    look_at.y = mix(look_at.y, goal.y, pace);
    look_at.z = mix(look_at.z, goal.z, pace);
    span = mix(span, goal.span, pace);
    shift.x = mix(shift.x, goal.shift_x, pace);
    shift.y = mix(shift.y, goal.shift_y, pace);
    yaw = mix(yaw, yaw_aim, still.matches ? 1 : settle(8, delta));
    night = mix(night, night_aim, still.matches ? 1 : settle(3, delta));

    blend(background, tones.sea);
    blend(sun.color, tones.sun);
    blend(ambient.color, tones.sky);
    blend(ambient.groundColor, tones.ground);
    sun.intensity = mix(3.4, 1.3, night);
    ambient.intensity = mix(2.3, 1.7, night);
    lamp_material.emissiveIntensity = night * 1.5;

    blocks.forEach((block, i) => {
      block.group.scale.y = rise(time, i);
      block.animate?.(town_time);
    });
    traffic.animate(town_time);
    const sail = town_time * 0.06 + 0.6;
    boat.position.set(
      Math.sin(sail) * 22,
      -1.05 + Math.sin(town_time * 1.6) * 0.08,
      Math.cos(sail) * 22,
    );
    boat.rotation.y = sail;

    place_camera();
    composer.render();
    place_tag();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
