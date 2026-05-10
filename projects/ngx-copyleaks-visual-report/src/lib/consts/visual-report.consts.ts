import { ViewTypeOption } from '../models/visual-report.models';

export const MIN_ZOOM = 1;
export const MAX_ZOOM = 4;
export const ZOOM_STEP = 0.5;

export const AI_DETECTION_THRESHOLD = 0.01;

export const VISUAL_SCAN_RESULTS_TEXTS = {
  AIDetectedTitle: $localize`AI Detected`,
  NoAIDetectedTitle: $localize`No AI Detected`,
  Overview: $localize`Overview`,
  File: $localize`File`,
  Model: $localize`Model used`,
  Size: $localize`Size`,
  Resolution: $localize`Resolution`,
  CR: $localize`Content credentials`,
  NoInfoFound: $localize`Not found`,
  IssuedBy: $localize`Issued by`,
  IssuedTime: $localize`Issued time`,
  AppOrDevice: $localize`App or device used`,
  ContentSummary: $localize`Content summary`,
  Scanned: $localize`Scanned`,
};

export const DEFAULT_MASK_OPACITY = 0.5;
export const MOBILE_PANEL_SWIPE_THRESHOLD = 50;

export const VIEW_TYPE_OPTIONS: ViewTypeOption[] = [
  {
    value: 'standard',
    label: $localize`Standard AI View`,
    subLabel: $localize`Clear highlight of AI pixels`,
    icon: 'adjust',
  },
  {
    value: 'gradual',
    label: $localize`AI Intensity Map`,
    subLabel: $localize`Shows where AI is heavily concentrated`,
    icon: 'target',
  },
  {
    value: 'hidden',
    label: $localize`Hide Mask`,
    subLabel: $localize`Shows original image`,
    icon: 'visibility_off',
  },
];

export const LEGEND_KEYS = {
  aiDetected: $localize`AI Detected`,
  noAiDetected: $localize`No AI Detected`,
  low: $localize`Low`,
  high: $localize`High`,
};
