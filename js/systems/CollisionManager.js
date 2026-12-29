export class CollisionManager {
  /**
   * Axis-Aligned Bounding Box (AABB) overlap check.
   * Expects objects with { x, y, width, height }.
   */
  aabb(a, b) {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  /**
   * Circle-to-circle overlap check.
   * Expects objects with { x, y, radius }.
   */
  circle(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    const minDist = a.radius + b.radius;
    return dx * dx + dy * dy <= minDist * minDist;
  }

  /**
   * Point inside rectangle check.
   */
  pointInRect(px, py, rect) {
    return (
      px >= rect.x &&
      px <= rect.x + rect.width &&
      py >= rect.y &&
      py <= rect.y + rect.height
    );
  }

  /**
   * Point inside circle check.
   */
  pointInCircle(px, py, circle) {
    const dx = px - circle.x;
    const dy = py - circle.y;
    return dx * dx + dy * dy <= circle.radius * circle.radius;
  }

  /**
   * Returns the minimum translation vector { x, y } to push `a` out of `b`,
   * or null if the two AABBs do not overlap.
   */
  resolveAABBOverlap(a, b) {
    const overlapX =
      Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
    const overlapY =
      Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);

    if (overlapX <= 0 || overlapY <= 0) {
      return null;
    }

    if (overlapX < overlapY) {
      const centerA = a.x + a.width / 2;
      const centerB = b.x + b.width / 2;
      return { x: centerA < centerB ? -overlapX : overlapX, y: 0 };
    }

    const centerA = a.y + a.height / 2;
    const centerB = b.y + b.height / 2;
    return { x: 0, y: centerA < centerB ? -overlapY : overlapY };
  }

  /**
   * Checks active pairs across two entity arrays using the provided comparator
   * (defaults to AABB) and invokes `onCollision(a, b)` for each hit.
   */
  checkPairs(groupA, groupB, onCollision, testFn = this.aabb) {
    const sameGroup = groupA === groupB;

    for (let i = 0; i < groupA.length; i++) {
      const a = groupA[i];
      if (!a || a.active === false) continue;

      const startJ = sameGroup ? i + 1 : 0;
      for (let j = startJ; j < groupB.length; j++) {
        const b = groupB[j];
        if (!b || b.active === false) continue;

        if (testFn(a, b)) {
          onCollision(a, b);
        }
      }
    }
  }
}
