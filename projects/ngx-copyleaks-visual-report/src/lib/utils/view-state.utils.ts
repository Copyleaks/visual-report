import { signal } from '@angular/core';
import { DEFAULT_MASK_OPACITY } from '../consts/visual-report.consts';
import { ViewState } from '../models/visual-report.models';

export function createViewState(): ViewState {
  return {
    viewType: signal('standard'),
    opacity: signal(DEFAULT_MASK_OPACITY),
  };
}
