export function dot(a, b) {
  return a.x * b.x + a.y * b.y;
}

export function normalize(v) {
  const len = Math.hypot(v.x, v.y);
  if (len === 0) return { x: 0, y: 0 };
  return { x: v.x / len, y: v.y / len };
}

export function project(vertices, axis) {
  let min = dot(vertices[0], axis);
  let max = min;
  for (let i = 1; i < vertices.length; i++) {
    const p = dot(vertices[i], axis);
    if (p < min) min = p;
    if (p > max) max = p;
  }
  return { min, max };
}

export function overlap(p1, p2) {
  return p1.max >= p2.min && p2.max >= p1.min;
}

export function polygonCollision(a, b) {
  const vertsA = a.getVertices();
  const vertsB = b.getVertices();
  const axes = [];

  for (let i = 0; i < vertsA.length; i++) {
    const p1 = vertsA[i];
    const p2 = vertsA[(i + 1) % vertsA.length];
    const edge = { x: p2.x - p1.x, y: p2.y - p1.y };
    axes.push(normalize({ x: -edge.y, y: edge.x }));
  }

  for (let i = 0; i < vertsB.length; i++) {
    const p1 = vertsB[i];
    const p2 = vertsB[(i + 1) % vertsB.length];
    const edge = { x: p2.x - p1.x, y: p2.y - p1.y };
    axes.push(normalize({ x: -edge.y, y: edge.x }));
  }

  for (const axis of axes) {
    const projA = project(vertsA, axis);
    const projB = project(vertsB, axis);
    if (!overlap(projA, projB)) return false;
  }
  return true;
}

export function circleCircle(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.hypot(dx, dy) <= a.getRadius() + b.getRadius();
}

export function circlePolygon(circle, poly) {
  const verts = poly.getVertices();
  let minDist = Infinity;

  for (let i = 0; i < verts.length; i++) {
    const v1 = verts[i];
    const v2 = verts[(i + 1) % verts.length];

    const edge = { x: v2.x - v1.x, y: v2.y - v1.y };
    const lenSq = edge.x * edge.x + edge.y * edge.y;

    const t = Math.max(
      0,
      Math.min(
        1,
        ((circle.x - v1.x) * edge.x + (circle.y - v1.y) * edge.y) / lenSq
      )
    );

    const closest = { x: v1.x + edge.x * t, y: v1.y + edge.y * t };
    const dist = Math.hypot(circle.x - closest.x, circle.y - closest.y);
    minDist = Math.min(minDist, dist);
  }

  return minDist <= circle.getRadius();
}

export function checkCollision(a, b) {
  if (a.type === "circle" && b.type === "circle") return circleCircle(a, b);
  if (a.type === "circle") return circlePolygon(a, b);
  if (b.type === "circle") return circlePolygon(b, a);
  return polygonCollision(a, b);
}