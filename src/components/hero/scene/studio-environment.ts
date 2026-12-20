import {
  BackSide,
  BoxGeometry,
  Color,
  Mesh,
  MeshBasicMaterial,
  PMREMGenerator,
  Scene,
  SphereGeometry,
  type Texture,
  type WebGLRenderer,
} from "three";

/** A rectangular emissive "softbox" placed on the inside of the studio sphere. */
interface Softbox {
  color: string;
  intensity: number;
  position: [number, number, number];
  size: [number, number];
}

// Palette accents (Lime, Electric Blue, Soft Coral) appear only as light
// sources, so the chrome picks them up as reflections instead of being
// painted with gradients.
const SOFTBOXES: readonly Softbox[] = [
  { color: "#f1f0ea", intensity: 5, position: [0, 6, 1], size: [9, 1.4] },
  { color: "#c5f169", intensity: 4, position: [-6, 0.5, 1.5], size: [1.2, 8] },
  { color: "#6678ff", intensity: 5, position: [6, -0.5, 0.5], size: [1.2, 7] },
  { color: "#e77c55", intensity: 3, position: [0, -6, 2], size: [8, 1.2] },
  { color: "#f1f0ea", intensity: 1.6, position: [2, 1, -6], size: [6, 2] },
];

/**
 * Generates a prefiltered studio environment map. Built procedurally so no
 * HDR file has to be downloaded. The caller owns the returned texture.
 */
export function createStudioEnvironment(renderer: WebGLRenderer): Texture {
  const studio = new Scene();
  const disposables: { dispose(): void }[] = [];

  const room = new Mesh(
    new SphereGeometry(20, 24, 16),
    new MeshBasicMaterial({ color: "#04050a", side: BackSide }),
  );
  studio.add(room);
  disposables.push(room.geometry, room.material);

  for (const box of SOFTBOXES) {
    const geometry = new BoxGeometry(box.size[0], box.size[1], 0.1);
    const material = new MeshBasicMaterial({
      color: new Color(box.color).multiplyScalar(box.intensity),
      toneMapped: false,
    });
    const mesh = new Mesh(geometry, material);
    mesh.position.set(...box.position);
    mesh.lookAt(0, 0, 0);
    studio.add(mesh);
    disposables.push(geometry, material);
  }

  const generator = new PMREMGenerator(renderer);
  const texture = generator.fromScene(studio, 0.03).texture;
  generator.dispose();
  disposables.forEach((item) => item.dispose());
  return texture;
}
