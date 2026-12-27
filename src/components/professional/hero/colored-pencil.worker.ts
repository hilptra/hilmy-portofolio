import { bakeColoredPencilPixels } from "./colored-pencil-bake";

export type PencilWorkerRequest =
  | {
      jobId: number;
      kind: "bitmap";
      bitmap: ImageBitmap;
      width: number;
      height: number;
    }
  | {
      jobId: number;
      kind: "buffer";
      buffer: ArrayBuffer;
      width: number;
      height: number;
    };

export type PencilWorkerResponse =
  | {
      jobId: number;
      ok: true;
      buffer: ArrayBuffer;
      width: number;
      height: number;
    }
  | {
      jobId: number;
      ok: false;
    };

interface DedicatedWorkerScopeLike {
  onmessage: ((event: MessageEvent<PencilWorkerRequest>) => void) | null;
  postMessage: (
    message: PencilWorkerResponse,
    transfer?: Transferable[],
  ) => void;
}

const workerScope = globalThis as unknown as DedicatedWorkerScopeLike;

function extractPixelsFromBitmap(
  bitmap: ImageBitmap,
  width: number,
  height: number,
): Uint8ClampedArray | null {
  if (typeof OffscreenCanvas === "undefined") {
    bitmap.close();
    return null;
  }

  const canvas = new OffscreenCanvas(width, height);
  try {
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) {
      return null;
    }
    ctx.drawImage(bitmap, 0, 0, width, height);
    const imageData = ctx.getImageData(0, 0, width, height);
    return imageData.data;
  } catch {
    return null;
  } finally {
    bitmap.close();
    canvas.width = 0;
    canvas.height = 0;
  }
}

workerScope.onmessage = (event) => {
  const payload = event.data;
  const { jobId, width, height } = payload;

  try {
    const inputPixels =
      payload.kind === "bitmap"
        ? extractPixelsFromBitmap(payload.bitmap, width, height)
        : new Uint8ClampedArray(payload.buffer);

    if (!inputPixels) {
      workerScope.postMessage({ jobId, ok: false });
      return;
    }

    const bakedPixels = bakeColoredPencilPixels(inputPixels, width, height);
    const outBuffer = bakedPixels.buffer as ArrayBuffer;

    workerScope.postMessage(
      {
        jobId,
        ok: true,
        buffer: outBuffer,
        width,
        height,
      },
      [outBuffer],
    );
  } catch {
    workerScope.postMessage({ jobId, ok: false });
  }
};
