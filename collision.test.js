import { describe, it, expect } from "vitest";
import { checkCollision } from "./collision.js";

class TestShape {
  constructor(type, x, y, size) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.size = size;
  }

  getRadius() {
    return this.size / 2;
  }

  getVertices() {
    const half = this.size / 2;

    if (this.type === "square") {
      return [
        { x: this.x - half, y: this.y - half },
        { x: this.x + half, y: this.y - half },
        { x: this.x + half, y: this.y + half },
        { x: this.x - half, y: this.y + half }
      ];
    }

    if (this.type === "triangle") {
      const h = Math.sqrt(3) / 2 * this.size;
      return [
        { x: this.x, y: this.y - h / 2 },
        { x: this.x - this.size / 2, y: this.y + h / 2 },
        { x: this.x + this.size / 2, y: this.y + h / 2 }
      ];
    }

    return [];
  }
}

const SIZE = 40;

function circle(x, y, size=SIZE) {
  return new TestShape("circle", x, y, size);
}
function square(x, y, size=SIZE) {
  return new TestShape("square", x, y, size);
}
function triangle(x, y, size=SIZE) {
  return new TestShape("triangle", x, y, size);
}

describe("Collision detection tests", () => {

  // Круг-круг
  it("circle-circle: no collision", () => {
    expect(checkCollision(circle(0, 0), circle(200, 0))).toBe(false);
  });

  it("circle-circle: touching", () => {
    expect(checkCollision(circle(0, 0), circle(SIZE, 0))).toBe(true);
  });

  it("circle-circle: penetration", () => {
    expect(checkCollision(circle(0, 0), circle(10, 0))).toBe(true);
  });

  it("circle-circle: inside", () => {
    expect(checkCollision(circle(0, 0), circle(0, 0, 20))).toBe(true);
  });

  // Круг-квадрат
  it("circle-square: no collision", () => {
    expect(checkCollision(circle(0, 0), square(200, 0))).toBe(false);
  });

  it("circle-square: touching", () => {
    expect(checkCollision(circle(0, 0), square(SIZE / 2, 0))).toBe(true);
  });

  it("circle-square: penetration", () => {
    expect(checkCollision(circle(0, 0), square(10, 0))).toBe(true);
  });

  it("circle-square: inside", () => {
    expect(checkCollision(circle(0, 0), square(0, 0, 20))).toBe(true);
  });

  // Круг-треугольник
  it("circle-triangle: no collision", () => {
    expect(checkCollision(circle(0, 0), triangle(200, 0))).toBe(false);
  });

  it("circle-triangle: touching", () => {
    expect(checkCollision(circle(0, 0), triangle(SIZE / 2, 0))).toBe(true);
  });

  it("circle-triangle: penetration", () => {
    expect(checkCollision(circle(0, 0), triangle(10, 0))).toBe(true);
  });

  it("circle-triangle: inside", () => {
    expect(checkCollision(circle(0, 0), triangle(0, 0, 20))).toBe(true);
  });

  // Квадрат-квадрат
  it("square-square: no collision", () => {
    expect(checkCollision(square(0, 0), square(200, 0))).toBe(false);
  });

  it("square-square: touching", () => {
    expect(checkCollision(square(0, 0), square(SIZE, 0))).toBe(true);
  });

  it("square-square: penetration", () => {
    expect(checkCollision(square(0, 0), square(10, 0))).toBe(true);
  });

  it("square-square: inside", () => {
    expect(checkCollision(square(0, 0), square(0, 0, 20))).toBe(true);
  });

  // Квадрат-треугольник
  it("square-triangle: no collision", () => {
    expect(checkCollision(square(0, 0), triangle(200, 0))).toBe(false);
  });

  it("square-triangle: touching", () => {
    expect(checkCollision(square(0, 0), triangle(SIZE / 2, 0))).toBe(true);
  });

  it("square-triangle: penetration", () => {
    expect(checkCollision(square(0, 0), triangle(10, 0))).toBe(true);
  });

  it("square-triangle: inside", () => {
    expect(checkCollision(square(0, 0), triangle(0, 0, 20))).toBe(true);
  });

  // Треугольник-треугольник
  it("triangle-triangle: no collision", () => {
    expect(checkCollision(triangle(0, 0), triangle(200, 0))).toBe(false);
  });

  it("triangle-triangle: touching", () => {
    expect(checkCollision(triangle(0, 0), triangle(SIZE, 0))).toBe(true);
  });

  it("triangle-triangle: penetration", () => {
    expect(checkCollision(triangle(0, 0), triangle(10, 0))).toBe(true);
  });

  it("triangle-triangle: inside", () => {
    expect(checkCollision(triangle(0, 0), triangle(0, 0, 20))).toBe(true);
  });

});