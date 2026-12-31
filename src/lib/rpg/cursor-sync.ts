const listeners = new Set<(source?: HTMLElement) => void>();

/**
 * Subscribes to post-transform DOM write notifications from animated containers
 * (e.g. horizontal runway track, 3D card tilt) so `RpgInteractiveCursor`
 * reads `getBoundingClientRect()` in the same frame after transforms are written.
 */
export function subscribeRpgTargetTransform(
  listener: (source?: HTMLElement) => void,
): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Notifies active cursor frame listeners synchronously after a target or ancestor
 * transform has been written in the current animation frame.
 */
export function notifyRpgTargetTransform(source?: HTMLElement): void {
  if (listeners.size === 0) return;
  listeners.forEach((listener) => listener(source));
}
