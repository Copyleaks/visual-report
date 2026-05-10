import { computed, signal } from '@angular/core';
import { MAX_ZOOM, MIN_ZOOM, ZOOM_STEP } from '../consts/visual-report.consts';
import { ImageZoom } from '../models/visual-report.models';

export function createImageZoom(): ImageZoom {
  const level = signal(MIN_ZOOM);
  const translateX = signal(0);
  const translateY = signal(0);
  const resetTranslate = () => {
    translateX.set(0);
    translateY.set(0);
  };

  return {
    level,
    translateX,
    translateY,
    isAtMin: computed(() => level() <= MIN_ZOOM),
    isAtMax: computed(() => level() >= MAX_ZOOM),
    zoomIn() {
      level.update((z) => Math.min(z + ZOOM_STEP, MAX_ZOOM));
    },
    zoomOut() {
      level.update((z) => Math.max(z - ZOOM_STEP, MIN_ZOOM));
      if (level() <= MIN_ZOOM) resetTranslate();
    },
    reset() {
      level.set(MIN_ZOOM);
      resetTranslate();
    },
  };
}

export function getPinchDistance(touches: TouchList): number {
  const dx = touches[0].clientX - touches[1].clientX;
  const dy = touches[0].clientY - touches[1].clientY;
  return Math.hypot(dx, dy);
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}
