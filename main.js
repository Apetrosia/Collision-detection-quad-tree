import { QuadTree } from "./quadtree.js";
import { checkCollision } from "./collision.js";

const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const sizeInput = document.getElementById("sizeInput");
const countInput = document.getElementById("countInput");
const speedInput = document.getElementById("speedInput");
const applyBtn = document.getElementById("applyBtn");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let FIGURE_COUNT = 100;
let SIZE = 10;
let SPEED_RANGE = 2;
const ANGULAR_SPEED_RANGE = 0.05;

const fpdLabel = document.getElementById("fpsLabel");
let lastTime = performance.now();
let fps = 0;

function rand(min, max) {
  return Math.random() * (max - min) + min;
}

function randomColor() {
  return `hsl(${Math.random() * 360}, 70%, 60%)`;
}

class Shape {
  constructor(type) {
    this.type = type;
    this.size = SIZE;
    this.x = rand(this.size, canvas.width - this.size);
    this.y = rand(this.size, canvas.height - this.size);
    this.vx = rand(-SPEED_RANGE, SPEED_RANGE);
    this.vy = rand(-SPEED_RANGE, SPEED_RANGE);
    this.angle = rand(0, Math.PI * 2);
    this.angularVelocity = rand(-ANGULAR_SPEED_RANGE, ANGULAR_SPEED_RANGE);
    this.color = randomColor();
  }

  getVertices() {
    const half = this.size / 2;

    if (this.type === "square") {
      const verts = [
        { x: -half, y: -half },
        { x: half, y: -half },
        { x: half, y: half },
        { x: -half, y: half }
      ];
      return this.rotateVertices(verts);
    }

    if (this.type === "triangle") {
      const h = Math.sqrt(3) / 2 * this.size;
      const verts = [
        { x: 0, y: -h / 2 },
        { x: -this.size / 2, y: h / 2 },
        { x: this.size / 2, y: h / 2 }
      ];
      return this.rotateVertices(verts);
    }

    return [];
  }

  rotateVertices(localVerts) {
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);

    return localVerts.map(v => ({
      x: this.x + v.x * cos - v.y * sin,
      y: this.y + v.x * sin + v.y * cos
    }));
  }

  getRadius() {
    return this.size / 2;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.angle += this.angularVelocity;

    const r = this.size / 2;

    if (this.x - r < 0 || this.x + r > canvas.width) {
      this.vx *= -1;
      this.color = randomColor();
    }
    if (this.y - r < 0 || this.y + r > canvas.height) {
      this.vy *= -1;
      this.color = randomColor();
    }
  }

  draw() {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);
    ctx.fillStyle = this.color;

    if (this.type === "circle") {
      ctx.beginPath();
      ctx.arc(0, 0, this.size / 2, 0, Math.PI * 2);
      ctx.fill();
    }

    if (this.type === "square") {
      ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
    }

    if (this.type === "triangle") {
      const h = Math.sqrt(3) / 2 * this.size;
      ctx.beginPath();
      ctx.moveTo(0, -h / 2);
      ctx.lineTo(-this.size / 2, h / 2);
      ctx.lineTo(this.size / 2, h / 2);
      ctx.closePath();
      ctx.fill();
    }

    ctx.restore();
  }
}

const types = ["circle", "square", "triangle"];
let shapes = [];

function spawnShapes() {
  shapes = [];
  for (let i = 0; i < FIGURE_COUNT; i++) {
    const type = types[Math.floor(Math.random() * types.length)];
    shapes.push(new Shape(type));
  }
}

spawnShapes();

applyBtn.onclick = () => {
  SIZE = parseFloat(sizeInput.value) * 2;
  FIGURE_COUNT = parseInt(countInput.value);
  SPEED_RANGE = parseFloat(speedInput.value);
  spawnShapes();
};

function resolveCollision(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dist = Math.hypot(dx, dy) || 0.01;
  const nx = dx / dist;
  const ny = dy / dist;

  const rvx = b.vx - a.vx;
  const rvy = b.vy - a.vy;
  const velAlongNormal = rvx * nx + rvy * ny;
  if (velAlongNormal > 0) return;

  const impulse = -2 * velAlongNormal / 2;
  const ix = impulse * nx;
  const iy = impulse * ny;

  a.vx -= ix;
  a.vy -= iy;
  b.vx += ix;
  b.vy += iy;

  a.color = randomColor();
  b.color = randomColor();
}

function loop(now) {
  const delta = now - lastTime;
  lastTime = now;

  fps = 1000 / delta;
  fpdLabel.textContent = `FPS: ${fps.toFixed(1)}`;

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const boundary = { x: 0, y: 0, w: canvas.width, h: canvas.height };
  const qt = new QuadTree(boundary, 4);
  shapes.forEach(s => qt.insert(s));

  shapes.forEach(s => s.update());
  
  for (const shape of shapes) {
    const range = {
      x: shape.x - shape.size,
      y: shape.y - shape.size,
      w: shape.size * 2,
      h: shape.size * 2,
    }

    const candidates = qt.query(range);
    for (const other of candidates) {
      if (shape === other) continue;

      if (checkCollision(shape, other)) {
        resolveCollision(shape, other);
      }
    }
  }

  shapes.forEach(s => s.draw());
  requestAnimationFrame(loop);
}

loop();