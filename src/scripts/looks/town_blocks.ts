import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

export type BlockKey =
  | "niterra"
  | "crisalida"
  | "writequit"
  | "pondera"
  | "flora"
  | "homeoptions"
  | "liftup"
  | "games"
  | "hall";

export type Block = {
  key: BlockKey;
  group: THREE.Group;
  height: number;
  animate?: (time: number) => void;
};

export const BLOCK_GAP = 9;

const C = {
  grass: "#7cb552",
  grass_dark: "#5f9c43",
  walk: "#d9d3c2",
  white: "#f4f1e6",
  teal: "#13a392",
  teal_dark: "#0b6e69",
  glass: "#7fd0dd",
  navy: "#1d2747",
  brick: "#c8553d",
  roof: "#e0533a",
  yellow: "#ffcf33",
  sage: "#8fb996",
  wood: "#9a6236",
  soil: "#8a5a34",
  grey: "#9aa5ad",
  dark: "#333a45",
  purple: "#5b3a78",
  orange: "#f58a2c",
  sky: "#5aa9e6",
  pink: "#ef7a9a",
};

export const lamp_material = new THREE.MeshStandardMaterial({
  vertexColors: true,
  emissive: "#ffd98a",
  emissiveIntensity: 0,
  roughness: 0.6,
});
const flat_material = new THREE.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.95,
  flatShading: true,
});

/* Collects coloured primitives and merges them, so a whole block is two meshes. */
class Kit {
  private solid: THREE.BufferGeometry[] = [];
  private lit: THREE.BufferGeometry[] = [];

  private push(
    geometry: THREE.BufferGeometry,
    color: string,
    lit: boolean,
    x: number,
    y: number,
    z: number,
  ) {
    const plain = geometry.index ? geometry.toNonIndexed() : geometry;
    plain.deleteAttribute("uv");
    plain.translate(x, y, z);
    const tint = new THREE.Color(color);
    const count = plain.getAttribute("position").count;
    const colors = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) tint.toArray(colors, i * 3);
    plain.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    (lit ? this.lit : this.solid).push(plain);
    return this;
  }

  /* y is where the box stands, not its centre. */
  box(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0) {
    const shape = new THREE.BoxGeometry(w, h, d);
    return this.push(shape, color, false, x, y + h / 2, z);
  }
  light(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0) {
    const shape = new THREE.BoxGeometry(w, h, d);
    return this.push(shape, color, true, x, y + h / 2, z);
  }
  tube(
    top: number,
    bottom: number,
    h: number,
    color: string,
    x = 0,
    y = 0,
    z = 0,
    sides = 8,
  ) {
    const shape = new THREE.CylinderGeometry(top, bottom, h, sides);
    return this.push(shape, color, false, x, y + h / 2, z);
  }
  ball(r: number, color: string, x = 0, y = 0, z = 0) {
    return this.push(
      new THREE.IcosahedronGeometry(r, 1),
      color,
      false,
      x,
      y,
      z,
    );
  }
  gable(w: number, h: number, d: number, color: string, x = 0, y = 0, z = 0) {
    const outline = new THREE.Shape();
    outline.moveTo(-w / 2, 0);
    outline.lineTo(w / 2, 0);
    outline.lineTo(0, h);
    outline.closePath();
    const shape = new THREE.ExtrudeGeometry(outline, {
      depth: d,
      bevelEnabled: false,
    });
    return this.push(shape, color, false, x, y, z - d / 2);
  }
  windows(
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    columns: number,
    rows: number,
    color = C.glass,
  ) {
    for (let r = 0; r < rows; r++)
      for (let c = 0; c < columns; c++) {
        const across = ((c + 0.5) / columns - 0.5) * 0.9;
        const up = y + ((r + 0.3) / rows) * h;
        const tall = (h / rows) * 0.5;
        const wide = 0.52 / columns;
        this.light(w * wide, tall, d + 0.06, color, x + across * w, up, z);
        this.light(w + 0.06, tall, d * wide, color, x, up, z + across * d);
      }
    return this;
  }
  tree(x: number, z: number, size = 1, pine = false) {
    this.tube(0.09, 0.12, 0.5 * size, C.wood, x, 0, z, 5);
    if (pine) {
      this.tube(0, 0.62 * size, 0.9 * size, C.grass_dark, x, 0.35 * size, z, 6);
      this.tube(0, 0.46 * size, 0.8 * size, C.grass_dark, x, 0.9 * size, z, 6);
    } else this.ball(0.55 * size, C.grass_dark, x, 0.95 * size, z);
    return this;
  }
  build() {
    const group = new THREE.Group();
    const add = (parts: THREE.BufferGeometry[], material: THREE.Material) => {
      if (!parts.length) return;
      const mesh = new THREE.Mesh(mergeGeometries(parts), material);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      group.add(mesh);
    };
    add(this.solid, flat_material);
    add(this.lit, lamp_material);
    return group;
  }
}

const lot = (color = C.grass) => new Kit().box(7.2, 0.16, 7.2, color, 0, -0.12);

function niterra(): Block {
  const kit = lot(C.walk);
  /* Four towers stepping up like the bar chart the fund lives in. */
  [2.4, 3.8, 5.4, 7.6].forEach((h, i) => {
    const x = -2.5 + i * 1.62;
    kit.box(1.4, h, 2.6, i % 2 ? C.white : C.teal, x, 0, -0.9);
    kit.windows(1.4, h - 0.3, 2.6, x, 0.2, -0.9, 2, Math.round(h * 1.3));
    kit.box(1.5, 0.18, 2.7, C.teal_dark, x, h, -0.9);
  });
  kit.box(6.4, 0.7, 1.3, C.white, 0, 0, 1.4);
  kit.windows(6.4, 0.6, 1.3, 0, 0.05, 1.4, 8, 1);
  kit.box(6.7, 0.14, 1.6, C.teal_dark, 0, 0.7, 1.4);
  kit.tube(0.05, 0.05, 1.6, C.dark, 2.36, 7.7, -0.9, 4);
  [-2.6, -0.9, 0.9, 2.6].forEach((x) => kit.tree(x, 2.9, 0.75));
  return { key: "niterra", group: kit.build(), height: 9 };
}

function crisalida(): Block {
  const kit = lot();
  kit.box(5.6, 0.06, 5.6, C.walk, 0, 0.02);
  kit.box(3.4, 1.7, 2.4, C.white, -1.1, 0, -1.5);
  kit.windows(3.4, 1.4, 2.4, -1.1, 0.2, -1.5, 4, 2, "#ffe9b0");
  kit.box(3.6, 0.2, 2.6, C.sage, -1.1, 1.7, -1.5);
  kit.box(2, 1.2, 1.6, C.white, 1.7, 0, -1.7);
  kit.box(2.2, 0.2, 1.8, C.sage, 1.7, 1.2, -1.7);
  /* The chrysalis: a glasshouse the clinic grows around. */
  [
    [0.9, 1.15, 0.6, 0],
    [1.15, 1.25, 0.9, 0.6],
    [0.85, 1.25, 0.9, 1.5],
    [0.3, 0.85, 0.9, 2.4],
  ].forEach(([top = 0, low = 0, h = 0, y = 0], i) => {
    kit.tube(top, low, h, i % 2 ? "#cdeed8" : "#a5d8b6", 0.9, y, 1.1, 8);
    kit.tube(low + 0.07, low + 0.07, 0.1, C.teal_dark, 0.9, y, 1.1, 8);
  });
  for (let i = 0; i < 5; i++)
    kit.ball(0.22, i % 2 ? C.pink : C.yellow, -2.5 + i * 0.55, 0.22, 1.9);
  kit.tree(-2.7, 0.7, 0.9).tree(2.9, -0.2, 0.9).tree(2.8, 2.8, 1.1);
  kit.tree(-2.8, 2.9, 0.8);
  return { key: "crisalida", group: kit.build(), height: 4.2 };
}

function writequit(): Block {
  const kit = lot("#6a7f5e");
  kit.box(5.2, 2.5, 3.6, C.navy, 0, 0, -0.7);
  kit.box(5.5, 0.25, 3.9, "#121a33", 0, 2.5, -0.7);
  /* A terminal the size of a wall: prompt, three lines of work, a cursor. */
  kit.box(3.7, 1.9, 0.16, "#0c1226", -0.4, 0.42, 1.16);
  [
    [1.6, "#8ab4ff"],
    [2.5, "#7be0b0"],
    [1.9, "#7be0b0"],
    [0.9, "#ffcf6b"],
  ].forEach(([w, color], i) => {
    const wide = Number(w);
    const y = 1.88 - i * 0.4;
    kit.light(wide, 0.17, 0.1, String(color), -2 + wide / 2, y, 1.26);
  });
  kit.light(0.24, 0.3, 0.1, "#ffffff", -0.75, 0.62, 1.26);
  kit.box(0.8, 1.4, 0.1, "#0c1226", 2.05, 0, 1.14);
  kit.windows(5.2, 1.3, 3.6, 0, 0.8, -0.7, 5, 1, "#ffcf6b");
  kit.tube(0.5, 0.5, 0.9, C.grey, 1.5, 2.7, -1.4, 8);
  kit.box(1.3, 0.5, 0.9, C.grey, -1.3, 2.7, -1.2);
  kit.tree(-2.9, 2.7, 1, true).tree(-1.9, 3, 0.8, true).tree(3, 2.8, 1, true);
  return { key: "writequit", group: kit.build(), height: 3.6 };
}

function pondera(): Block {
  const kit = lot();
  const house = (x: number, z: number, wall: string, roof: string, h = 1) => {
    kit.box(1.6, h, 1.5, wall, x, 0, z);
    kit.windows(1.6, h, 1.5, x, 0.1, z, 2, 1, "#ffe9b0");
    kit.gable(1.95, 0.95, 1.8, roof, x, h, z);
    kit.box(0.25, 0.7, 0.25, C.brick, x + 0.45, h + 0.3, z - 0.35);
  };
  house(-2.3, -2.2, C.white, C.sky);
  house(0, -2.3, "#f7dca0", C.roof, 1.4);
  house(2.3, -2.2, C.white, C.sage);
  house(-2.3, 1.2, "#f3b7a0", C.navy, 1.3);
  house(2.3, 1.3, "#bcd9ee", C.roof);
  kit.box(6.6, 0.05, 0.7, C.walk, 0, 0.03, -0.55);
  kit.box(0.7, 0.05, 3.6, C.walk, 0, 0.03, 1.5);
  /* The one. */
  house(0, 1.3, C.yellow, C.roof, 1.1);
  kit.tree(-1.1, 2.9, 0.7).tree(1.1, 3, 0.7).tree(-3.1, 3, 0.8);
  const group = kit.build();
  const pin = new Kit()
    .tube(0.42, 0, 0.8, C.roof, 0, 0, 0, 6)
    .ball(0.52, C.roof, 0, 1.05, 0)
    .build();
  pin.position.set(0, 2.5, 1.3);
  group.add(pin);
  return {
    key: "pondera",
    group,
    height: 3.6,
    animate: (time) => {
      pin.position.y = 2.6 + Math.sin(time * 3) * 0.18;
      pin.rotation.y = time;
    },
  };
}

function flora(): Block {
  const kit = lot(C.soil);
  const crops = ["#9ccc3c", "#5f9c43", "#e8c33a", "#7cb552"];
  for (let i = 0; i < 9; i++) {
    const color = crops[Math.floor(i / 2.3)] ?? C.grass;
    kit.box(0.46, 0.24, 4.3, color, -3.2 + i * 0.62, 0.02, 1.2);
  }
  kit.box(1.4, 0.2, 4.3, "#e8c33a", 2.8, 0.02, 1.2);
  kit.box(2.2, 1.3, 1.6, C.brick, -1.9, 0, -2.4);
  kit.gable(2.5, 1, 1.9, C.white, -1.9, 1.3, -2.4);
  kit.box(0.8, 0.9, 0.1, C.white, -1.9, 0, -1.56);
  kit.tube(0.55, 0.55, 2.3, C.grey, 0.1, 0, -2.5, 10);
  kit.tube(0, 0.62, 0.5, C.dark, 0.1, 2.3, -2.5, 10);
  kit.tree(2, -2.6, 1.2).tree(3, -2.1, 1);
  const group = kit.build();
  const drone = new Kit()
    .box(0.7, 0.2, 0.5, C.white)
    .box(1.7, 0.08, 0.12, C.dark, 0, 0.12)
    .box(0.12, 0.08, 1.7, C.dark, 0, 0.12)
    .box(0.55, 0.05, 0.12, C.sky, 0.8, 0.24)
    .box(0.55, 0.05, 0.12, C.sky, -0.8, 0.24)
    .box(0.12, 0.05, 0.55, C.sky, 0, 0.24, 0.8)
    .box(0.12, 0.05, 0.55, C.sky, 0, 0.24, -0.8)
    .build();
  group.add(drone);
  return {
    key: "flora",
    group,
    height: 4,
    animate: (time) => {
      /* Flies the field in passes, the way a survey flight does. */
      const lap = (time * 0.35) % 6;
      const row = Math.floor(lap);
      const part = lap - row;
      const along = row % 2 ? 1 - part : part;
      drone.position.set(-2.8 + row * 1.1, 2.5, -0.6 + along * 3.6);
    },
  };
}

function homeoptions(): Block {
  const kit = lot(C.walk);
  kit.box(5.4, 2.6, 3.4, "#e8a33d", 0, 0, -0.9);
  kit.windows(5.4, 2.4, 3.4, 0, 0.15, -0.9, 7, 3);
  kit.box(5.7, 0.25, 3.7, C.white, 0, 2.6, -0.9);
  kit.box(1.5, 1, 0.8, C.white, 0, 0, 1);
  /* The phone never stops, so it is on the roof. */
  kit.box(3, 0.4, 0.7, C.roof, 0, 3.7, -0.9);
  kit.box(0.8, 0.8, 0.9, C.roof, -1.4, 3.1, -0.9);
  kit.box(0.8, 0.8, 0.9, C.roof, 1.4, 3.1, -0.9);
  kit.tube(0.05, 0.08, 1.6, C.dark, 2.4, 2.8, -2.2, 4);
  const cars = [C.sky, C.white, C.roof, C.yellow];
  cars.forEach((color, i) => {
    kit.box(0.7, 0.3, 1.2, color, -2.4 + i * 1.5, 0.08, 2.6);
    kit.box(0.58, 0.26, 0.6, C.dark, -2.4 + i * 1.5, 0.38, 2.55);
  });
  return { key: "homeoptions", group: kit.build(), height: 4.6 };
}

function liftup(): Block {
  const kit = lot("#c9a26b");
  /* A frame still going up. */
  for (let floor = 0; floor < 3; floor++) {
    const y = floor * 1.15;
    for (const x of [-2, 0, 2])
      for (const z of [-1.4, 1.4])
        kit.box(0.2, 1.05, 0.2, C.grey, x - 0.6, y, z - 0.6);
    const wide = floor === 2 ? 2.2 : 4.4;
    kit.box(wide, 0.14, 3.2, C.white, -0.6 - (4.4 - wide) / 2, y + 1.02, -0.6);
  }
  kit.box(4.1, 0.8, 0.1, C.sky, -0.6, 0.15, 0.9);
  kit
    .box(1, 0.5, 0.7, C.wood, 2.6, 0, 2.6)
    .box(0.8, 0.4, 0.6, C.wood, 1.5, 0, 2.8);
  for (let i = 0; i < 6; i++)
    kit.box(0.5, 0.4, 0.12, i % 2 ? C.white : C.orange, -3.1 + i * 0.7, 0, 3.2);
  kit.box(0.34, 6.2, 0.34, C.yellow, 2.7, 0, -2.4);
  const group = kit.build();
  const jib = new Kit()
    .box(5.6, 0.26, 0.26, C.yellow, -1.7, 0)
    .box(0.7, 0.6, 0.6, C.dark, 1.2, -0.2)
    .box(0.5, 0.6, 0.5, C.white, 0, -0.55)
    .box(0.05, 1.9, 0.05, C.dark, -3.7, -1.9)
    .box(0.8, 0.25, 0.8, C.roof, -3.7, -2.1)
    .build();
  jib.position.set(2.7, 6.2, -2.4);
  group.add(jib);
  return {
    key: "liftup",
    group,
    height: 6.6,
    animate: (time) => {
      jib.rotation.y = 0.5 + Math.sin(time * 0.35) * 0.55;
    },
  };
}

function games(): Block {
  const kit = lot("#5e5a78");
  kit.tube(2.05, 2.2, 1.1, C.white, -0.9, 0, -0.7, 10);
  for (let i = 0; i < 10; i += 2) {
    const a = (i / 10) * Math.PI * 2 + 0.31;
    const x = -0.9 + Math.sin(a) * 2.08;
    kit.box(0.5, 1.1, 0.5, C.roof, x, 0, -0.7 + Math.cos(a) * 2.08);
  }
  kit.tube(0.15, 2.5, 1.9, C.roof, -0.9, 1.1, -0.7, 10);
  kit.tube(0.05, 0.05, 0.9, C.dark, -0.9, 3, -0.7, 4);
  kit.box(0.7, 0.35, 0.06, C.yellow, -0.55, 3.5, -0.7);
  /* The sudoku nobody should have opened. */
  kit.box(1.7, 2, 0.35, "#4a1518", 2.3, 0, 1.5);
  for (let r = 0; r < 3; r++)
    for (let c = 0; c < 3; c++)
      kit.light(
        0.38,
        0.38,
        0.1,
        "#efd9a8",
        1.8 + c * 0.5,
        0.3 + r * 0.54,
        1.68,
      );
  for (const x of [-3, -1.6, -0.2, 1.2])
    kit
      .light(0.2, 0.2, 0.2, C.yellow, x, 1.2, 2.9)
      .tube(0.04, 0.04, 1.2, C.dark, x, 0, 2.9, 4);
  kit.tube(0.1, 0.14, 1.9, "#3b2a2a", 2.7, 0, -2.4, 5);
  kit.box(1.2, 0.1, 0.1, "#3b2a2a", 2.4, 1.4, -2.4);
  const group = kit.build();
  const spider = new Kit()
    .ball(0.52, "#2a2233", 0, 0.62, 0)
    .ball(0.3, "#2a2233", 0, 0.55, 0.62);
  for (const side of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const z = -0.35 + i * 0.28;
      spider.box(0.7, 0.09, 0.09, "#2a2233", side * 0.72, 0.72, z);
      spider.box(0.09, 0.75, 0.09, "#2a2233", side * 1.05, 0, z);
    }
  spider.light(0.12, 0.14, 0.05, "#ffffff", -0.12, 0.6, 0.9);
  spider.light(0.12, 0.14, 0.05, "#ffffff", 0.12, 0.6, 0.9);
  const bug = spider.build();
  group.add(bug);
  return {
    key: "games",
    group,
    height: 4.2,
    animate: (time) => {
      const x = Math.sin(time * 0.6) * 1.6 - 1.2;
      bug.position.set(x, Math.abs(Math.sin(time * 9)) * 0.1, 2.05);
      bug.rotation.y = Math.cos(time * 0.6) > 0 ? 1.2 : -1.2;
    },
  };
}

function hall(): Block {
  const kit = lot();
  kit
    .box(7.2, 0.05, 1.3, C.walk, 0, 0.03, 0)
    .box(1.3, 0.05, 7.2, C.walk, 0, 0.03, 0);
  kit.tube(2.5, 2.5, 0.1, C.walk, 0, 0.03, 0, 12);
  kit.box(2.5, 0.35, 2.5, C.grey, 0, 0.1);
  kit.box(1.5, 3.3, 1.5, C.brick, 0, 0.4);
  kit.windows(1.5, 2.2, 1.5, 0, 0.7, 0, 2, 3, "#ffe9b0");
  kit.box(1.8, 0.2, 1.8, C.white, 0, 3.7);
  kit.box(1.4, 1.1, 1.4, C.white, 0, 3.9);
  kit
    .light(0.8, 0.8, 1.48, "#fff6d8", 0, 4.05)
    .light(1.48, 0.8, 0.8, "#fff6d8", 0, 4.05);
  kit
    .box(0.1, 0.36, 1.56, C.dark, 0, 4.43)
    .box(1.56, 0.36, 0.1, C.dark, 0, 4.43);
  kit.tube(0, 1.25, 1.4, C.teal_dark, 0, 5, 0, 4);
  for (const x of [-2.6, 2.6])
    for (const z of [-2.6, 2.6]) {
      kit.tree(x, z, 1.05);
      kit.box(0.9, 0.2, 0.3, C.wood, x * 0.62, 0.14, z * 0.98);
    }
  return { key: "hall", group: kit.build(), height: 6.4 };
}

/* Tallest at the back for the first view the page opens on. */
export function make_blocks(): Block[] {
  const plan: [() => Block, number, number][] = [
    [hall, 0, 0],
    [niterra, 0, -1],
    [crisalida, 1, -1],
    [writequit, 1, 0],
    [pondera, 0, 1],
    [flora, -1, 1],
    [homeoptions, -1, 0],
    [liftup, -1, -1],
    [games, 1, 1],
  ];
  return plan.map(([make, x, z]) => {
    const block = make();
    block.group.position.set(x * BLOCK_GAP, 0, z * BLOCK_GAP);
    return block;
  });
}

export function make_ground() {
  const half = BLOCK_GAP * 1.5 + 0.6;
  const size = half * 2;
  const kit = new Kit();
  kit.box(size + 1.6, 0.5, size + 1.6, "#ecd9a0", 0, -1);
  kit.box(size, 0.6, size, "#59616b", 0, -0.72);
  /* Verge around the outside, so the ring road reads as a road. */
  for (const side of [-1, 1]) {
    kit.box(size, 0.66, 0.9, C.grass, 0, -0.72, side * (half - 0.45));
    kit.box(0.9, 0.66, size, C.grass, side * (half - 0.45), -0.72, 0);
  }
  for (const road of [-BLOCK_GAP / 2, BLOCK_GAP / 2])
    for (let i = -6; i <= 6; i++) {
      kit.box(0.7, 0.02, 0.1, "#f3e9c8", i * 2, -0.12, road);
      kit.box(0.1, 0.02, 0.7, "#f3e9c8", road, -0.12, i * 2);
    }
  const group = kit.build();
  group.children.forEach((mesh) => (mesh.castShadow = false));
  return group;
}

export function make_traffic() {
  const group = new THREE.Group();
  const lane = BLOCK_GAP / 2;
  const colors = [C.roof, C.white, C.yellow, C.sky, C.teal];
  const cars = colors.map((color) => {
    const car = new Kit()
      .box(1.15, 0.32, 0.62, color, 0, 0.08)
      .box(0.6, 0.28, 0.54, C.dark, -0.06, 0.4)
      .light(0.06, 0.12, 0.42, "#fff2b8", 0.58, 0.18)
      .build();
    group.add(car);
    return car;
  });
  /* Everyone laps the centre block, in two directions. */
  const animate = (time: number) => {
    cars.forEach((car, i) => {
      const forward = i % 2 === 0;
      const r = forward ? lane + 0.36 : lane - 0.36;
      const lap = 8 * r;
      const travelled = (time * (forward ? 2.1 : 1.7) + i * 8.1) % lap;
      const side = Math.floor(travelled / (2 * r));
      const along = (travelled % (2 * r)) - r;
      const turn = (side * Math.PI) / 2;
      const flip = forward ? 1 : -1;
      const x = along;
      const z = r;
      car.position.set(
        (x * Math.cos(turn) + z * Math.sin(turn)) * flip,
        -0.12,
        -x * Math.sin(turn) + z * Math.cos(turn),
      );
      car.rotation.y = forward ? turn : Math.PI - turn;
    });
  };
  return { group, animate };
}

export function make_boat() {
  return new Kit()
    .box(2.4, 0.5, 1, C.roof)
    .box(1.9, 0.12, 0.8, C.white, 0, 0.5)
    .box(0.9, 0.6, 0.6, C.white, -0.4, 0.6)
    .box(0.08, 1.4, 0.08, C.dark, 0.5, 0.6)
    .box(0.6, 0.34, 0.05, C.yellow, 0.84, 1.6)
    .build();
}
