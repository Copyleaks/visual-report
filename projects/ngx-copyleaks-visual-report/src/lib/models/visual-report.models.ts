import { Signal, WritableSignal } from '@angular/core';

export interface ImageZoom {
  level: WritableSignal<number>;
  translateX: WritableSignal<number>;
  translateY: WritableSignal<number>;
  isAtMin: Signal<boolean>;
  isAtMax: Signal<boolean>;
  zoomIn(): void;
  zoomOut(): void;
  reset(): void;
}

export type ViewType = 'standard' | 'gradual' | 'hidden';

export interface ViewTypeOption {
  value: ViewType;
  label: string;
  subLabel: string;
  icon: string;
}

export interface ViewState {
  viewType: WritableSignal<ViewType>;
  opacity: WritableSignal<number>;
}

export interface LegendBarConfig {
  leftLabel: string;
  rightLabel: string;
  segments: string[];
}
