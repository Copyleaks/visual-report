import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  NgZone,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { VisualReportHeaderComponent } from '../layouts-components/visual-report-header/visual-report-header.component';
import { VisualReportMainContentComponent } from '../layouts-components/visual-report-main-content/visual-report-main-content.component';
import { VisualReportResultsPanelComponent } from '../layouts-components/visual-report-results-panel/visual-report-results-panel.component';
import { ImageDetectionResponseResult } from '../../models/visual-report-response.models';
import { ViewState } from '../../models/visual-report.models';
import {
  AI_DETECTION_THRESHOLD,
  MOBILE_PANEL_SWIPE_THRESHOLD,
} from '../../consts/visual-report.consts';
import { createImageZoom } from '../../utils/image-zoom.utils';

@Component({
  selector: 'cls-visual-report-layout',
  imports: [
    VisualReportHeaderComponent,
    VisualReportMainContentComponent,
    VisualReportResultsPanelComponent,
  ],
  templateUrl: './visual-report-layout.component.html',
  styleUrl: './visual-report-layout.component.scss',
})
export class VisualReportLayoutComponent implements OnDestroy {
  isLoading = input(false);
  reportData = input<ImageDetectionResponseResult | null>(null);
  imageUrl = input<string | null>(null);
  imageBase64 = input<string | null>(null);
  viewState = input.required<ViewState>();
  displayName = input<string | null>(null);

  protected readonly isAIDetected = computed(() => {
    const data = this.reportData();
    return data != null && (data.summary?.ai ?? 0) > AI_DETECTION_THRESHOLD;
  });
  protected readonly zoom = createImageZoom();
  protected readonly mobileCollapsed = signal(false);

  private resultsPanelEl: HTMLElement | null = null;
  private gestureStartY = 0;
  private gestureStartScrollTop = 0;
  private gestureHandled = false;
  private panelListenersAttached = false;
  private readonly ngZone = inject(NgZone);
  private readonly document = inject(DOCUMENT);

  @ViewChild('resultsPanelEl', { read: ElementRef })
  set resultsPanelFn(el: ElementRef<HTMLElement> | undefined) {
    if (el) {
      this.resultsPanelEl = el.nativeElement;
      this.attachPanelListeners();
    } else {
      this.detachPanelListeners();
      this.resultsPanelEl = null;
    }
  }

  ngOnDestroy(): void {
    this.detachPanelListeners();
    this.document.removeEventListener('mousemove', this.onMouseMove);
    this.document.removeEventListener('mouseup', this.onMouseUp);
  }

  private attachPanelListeners(): void {
    if (this.panelListenersAttached || !this.resultsPanelEl) return;
    this.ngZone.runOutsideAngular(() => {
      this.resultsPanelEl!.addEventListener('touchstart', this.onGestureStart, {
        passive: true,
      });
      this.resultsPanelEl!.addEventListener('touchmove', this.onTouchMove, {
        passive: false,
      });
      this.resultsPanelEl!.addEventListener('mousedown', this.onMouseDown);
      this.resultsPanelEl!.addEventListener('wheel', this.onPanelWheel, {
        passive: false,
      });
    });
    this.panelListenersAttached = true;
  }

  private detachPanelListeners(): void {
    if (!this.resultsPanelEl) return;
    this.resultsPanelEl.removeEventListener('touchstart', this.onGestureStart);
    this.resultsPanelEl.removeEventListener('touchmove', this.onTouchMove);
    this.resultsPanelEl.removeEventListener('mousedown', this.onMouseDown);
    this.resultsPanelEl.removeEventListener('wheel', this.onPanelWheel);
    this.panelListenersAttached = false;
  }

  private get scrollContainer(): HTMLElement | null {
    return (
      this.resultsPanelEl?.querySelector<HTMLElement>(
        '.side-panel-container',
      ) ?? null
    );
  }

  private recordGestureStart(clientY: number): void {
    this.gestureStartY = clientY;
    this.gestureStartScrollTop = this.scrollContainer?.scrollTop ?? 0;
    this.gestureHandled = false;
  }

  private applyGestureDelta(deltaY: number, preventDefault: () => void): void {
    if (this.gestureHandled) return;

    if (
      !this.mobileCollapsed() &&
      this.gestureStartScrollTop === 0 &&
      deltaY < -MOBILE_PANEL_SWIPE_THRESHOLD
    ) {
      preventDefault();
      this.mobileCollapsed.set(true);
      this.gestureHandled = true;
    } else if (
      this.mobileCollapsed() &&
      this.gestureStartScrollTop === 0 &&
      deltaY > MOBILE_PANEL_SWIPE_THRESHOLD
    ) {
      preventDefault();
      this.mobileCollapsed.set(false);
      this.gestureHandled = true;
    }
  }

  private onGestureStart = (event: TouchEvent): void => {
    this.recordGestureStart(event.touches[0].clientY);
  };

  private onTouchMove = (event: TouchEvent): void => {
    if (event.touches.length !== 1) return;
    const deltaY = event.touches[0].clientY - this.gestureStartY;
    this.applyGestureDelta(deltaY, () => event.preventDefault());
  };

  private onMouseDown = (event: MouseEvent): void => {
    this.recordGestureStart(event.clientY);
    this.ngZone.runOutsideAngular(() => {
      this.document.addEventListener('mousemove', this.onMouseMove);
      this.document.addEventListener('mouseup', this.onMouseUp);
    });
  };

  private onMouseMove = (event: MouseEvent): void => {
    const deltaY = event.clientY - this.gestureStartY;
    this.applyGestureDelta(deltaY, () => {});
  };

  private onMouseUp = (): void => {
    this.document.removeEventListener('mousemove', this.onMouseMove);
    this.document.removeEventListener('mouseup', this.onMouseUp);
  };

  private onPanelWheel = (event: WheelEvent): void => {
    const scrollTop = this.scrollContainer?.scrollTop ?? 0;

    if (!this.mobileCollapsed() && scrollTop === 0 && event.deltaY > 0) {
      event.preventDefault();
      this.mobileCollapsed.set(true);
    } else if (this.mobileCollapsed() && scrollTop === 0 && event.deltaY < 0) {
      event.preventDefault();
      this.mobileCollapsed.set(false);
    }
  };
}
