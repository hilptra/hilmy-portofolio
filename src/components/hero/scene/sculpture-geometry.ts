import {
  BufferAttribute,
  BufferGeometry,
  Vector3,
} from "three";

export interface SculptureDetail {
  /** Samples along the main loop. */
  loopSegments: number;
  /** Samples around the cross-section. */
  sectionSegments: number;
}

/**
 * Builds a closed, twisting ribbon-loop: a ring whose cross-section is an
 * ellipse that rotates, swells and thins as it travels around the loop,
 * while the loop itself lifts out of plane. Every periodic term uses an
 * integer frequency, so the surface closes seamlessly (vertices wrap rather
 * than duplicate, which keeps the computed normals smooth across the seam).
 */
export function createSculptureGeometry({
  loopSegments,
  sectionSegments,
}: SculptureDetail): BufferGeometry {
  const positions = new Float32Array(loopSegments * sectionSegments * 3);
  const point = new Vector3();

  for (let i = 0; i < loopSegments; i++) {
    const u = (i / loopSegments) * Math.PI * 2;
    const cosU = Math.cos(u);
    const sinU = Math.sin(u);

    const loopRadius = 1 + 0.14 * Math.sin(3 * u + 0.4);
    const lift = 0.34 * Math.sin(2 * u) + 0.1 * Math.cos(3 * u);
    const major = 0.5 + 0.22 * Math.sin(2 * u + 0.6);
    const minor = 0.17 + 0.09 * Math.cos(3 * u + 1.2);
    const twist = u + 0.55 * Math.sin(2 * u);
    const cosT = Math.cos(twist);
    const sinT = Math.sin(twist);

    for (let j = 0; j < sectionSegments; j++) {
      const v = (j / sectionSegments) * Math.PI * 2;
      const sx = major * Math.cos(v);
      const sy = minor * Math.sin(v);
      const radial = loopRadius + sx * cosT - sy * sinT;
      const height = lift + sx * sinT + sy * cosT;

      point.set(radial * cosU, radial * sinU, height);
      point.toArray(positions, (i * sectionSegments + j) * 3);
    }
  }

  const indices = new Uint32Array(loopSegments * sectionSegments * 6);
  let cursor = 0;
  for (let i = 0; i < loopSegments; i++) {
    const nextI = (i + 1) % loopSegments;
    for (let j = 0; j < sectionSegments; j++) {
      const nextJ = (j + 1) % sectionSegments;
      const a = i * sectionSegments + j;
      const b = nextI * sectionSegments + j;
      const c = nextI * sectionSegments + nextJ;
      const d = i * sectionSegments + nextJ;
      indices.set([a, b, d, b, c, d], cursor);
      cursor += 6;
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setIndex(new BufferAttribute(indices, 1));
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}
