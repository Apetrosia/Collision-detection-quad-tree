export class QuadTree {
  constructor(boundary, capacity = 4) {
    this.boundary = boundary;
    this.capacity = capacity;
    this.points = [];
    this.divided = false;
  }

  subdivide() {
    const { x, y, w, h } = this.boundary;

    const hw = w / 2;
    const hh = h / 2;

    this.northeast = new QuadTree({ x: x + hw, y: y, w: hw, h: hh }, this.capacity);
    this.northwest = new QuadTree({ x: x, y: y, w: hw, h: hh }, this.capacity);
    this.southeast = new QuadTree({ x: x + hw, y: y + hh, w: hw, h: hh }, this.capacity);
    this.southwest = new QuadTree({ x: x, y: y + hh, w: hw, h: hh }, this.capacity);

    this.divided = true;
  }

  contains(boundary, point) {
    return (
      point.x >= boundary.x &&
      point.x < boundary.x + boundary.w &&
      point.y >= boundary.y &&
      point.y < boundary.y + boundary.h
    );
  }

  insert(point) {
    if (!this.contains(this.boundary, point)) return false;

    if (this.points.length < this.capacity) {
      this.points.push(point);
      return true;
    }

    if (!this.divided) this.subdivide();

    return (
      this.northeast.insert(point) ||
      this.northwest.insert(point) ||
      this.southeast.insert(point) ||
      this.southwest.insert(point)
    );
  }

  intersects(range, boundary) {
    return !(
      range.x > boundary.x + boundary.w ||
      range.x + range.w < boundary.x ||
      range.y > boundary.y + boundary.h ||
      range.y + range.h < boundary.y
    );
  }

  query(range, found = []) {
    if (!this.intersects(range, this.boundary)) return found;

    for (const p of this.points) {
      if (this.contains(range, p)) {
        found.push(p);
      }
    }

    if (this.divided) {
      this.northwest.query(range, found);
      this.northeast.query(range, found);
      this.southwest.query(range, found);
      this.southeast.query(range, found);
    }

    return found;
  }
}