import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  NgZone,
  OnDestroy,
  signal,
  ViewChild,
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { clamp, getPinchDistance } from '../../../utils/image-zoom.utils';
import { MAX_ZOOM, MIN_ZOOM } from '../../../consts/visual-report.consts';
import { ImageZoom, ViewState } from '../../../models/visual-report.models';
import {
  ImageDetectionImageSizes,
  ImageDetectionResult,
} from '../../../models/visual-report-response.models';
import { VisualReportDefaultMaskComponent } from '../visual-report-default-mask/visual-report-default-mask.component';
import { VisualReportGradualMaskComponent } from '../visual-report-gradual-mask/visual-report-gradual-mask.component';
import { SbIconComponent } from '@copyleaks/ui';
import { VisualReportLegendComponent } from '../visual-report-legend/visual-report-legend.component';

@Component({
  selector: 'cls-visual-report-main-content',
  imports: [
    VisualReportDefaultMaskComponent,
    VisualReportGradualMaskComponent,
    VisualReportLegendComponent,
    SbIconComponent,
  ],
  templateUrl: './visual-report-main-content.component.html',
  styleUrl: './visual-report-main-content.component.scss',
})
export class VisualReportMainContentComponent implements OnDestroy {
  isLoading = input(false);
  isAIDetected = input(false);
  image = input<string | null>(null);
  imageBase64 = input<string | null>(null);
  zoom = input.required<ImageZoom>();
  viewState = input.required<ViewState>();
  result = input<ImageDetectionResult | null>(null);
  imageShape = input<ImageDetectionImageSizes | null>(null);

  protected readonly loadingLabel = $localize`Loading image...`;
  protected readonly zoomLabel = $localize`Zoom`;
  protected readonly imageAlt = $localize`Report image`;

  protected isDragging = signal(false);
  protected showZoomChip = signal(false);
  protected showLegendHover = signal(false);
  protected imageLoaded = signal(false);
  protected imageError = signal(false);
  protected imageAspectRatio = signal<number | null>(null);
  protected readonly zoomPercent = computed(() =>
    Math.round(this.zoom().level() * 100),
  );
  protected readonly transform = computed(() => {
    const z = this.zoom();
    return `translate(${z.translateX()}px, ${z.translateY()}px) scale(${z.level()})`;
  });
  protected readonly resolvedImageSrc = computed(
    () => this.imageBase64() ?? this.image(),
  );

  private dragStart = { x: 0, y: 0, tx: 0, ty: 0 };
  private lastTap = 0;
  private pinchStart = { distance: 0, level: 1 };
  private chipTimer: ReturnType<typeof setTimeout> | null = null;
  private legendTimer: ReturnType<typeof setTimeout> | null = null;
  private firstZoomRun = true;
  private dragDimCache: { baseW: number; baseH: number } | null = null;
  private contentContainer: HTMLElement | null = null;
  private imageWrapperEl: HTMLElement | null = null;
  private imageGroupEl: HTMLElement | null = null;
  private readonly ngZone = inject(NgZone);
  private readonly document = inject(DOCUMENT);

  @ViewChild('contentContainer') set contentContainerFn(
    el: ElementRef<HTMLElement>,
  ) {
    if (el) {
      this.contentContainer = el.nativeElement;
      this.attachListeners();
    } else {
      this.contentContainer?.removeEventListener('wheel', this.handleWheel);
      this.contentContainer = null;
      this.listenersAttached.wheel = false;
    }
  }

  @ViewChild('imageWrapper') set imageWrapperFn(el: ElementRef<HTMLElement>) {
    if (el) {
      this.imageWrapperEl = el.nativeElement;
      this.attachListeners();
    } else {
      this.imageWrapperEl?.removeEventListener(
        'touchmove',
        this.handleTouchMove,
      );
      this.imageWrapperEl = null;
      this.listenersAttached.touch = false;
    }
  }

  @ViewChild('imageGroup') set imageGroupFn(
    el: ElementRef<HTMLElement> | null,
  ) {
    if (el) {
      this.imageGroupEl = el.nativeElement;
    }
  }

  constructor() {
    effect(() => {
      this.zoom().level();
      if (this.firstZoomRun) {
        this.firstZoomRun = false;
        return;
      }
      this.showZoomChip.set(true);
      if (this.chipTimer) clearTimeout(this.chipTimer);
      this.chipTimer = setTimeout(() => this.showZoomChip.set(false), 4000);
    });

    effect(() => {
      this.resolvedImageSrc();
      this.imageLoaded.set(false);
      this.imageError.set(false);
      this.imageAspectRatio.set(null);
    });
  }

  private listenersAttached = { wheel: false, touch: false };

  private attachListeners() {
    this.ngZone.runOutsideAngular(() => {
      if (this.contentContainer && !this.listenersAttached.wheel) {
        this.contentContainer.addEventListener('wheel', this.handleWheel, {
          passive: false,
        });
        this.listenersAttached.wheel = true;
      }
      if (this.imageWrapperEl && !this.listenersAttached.touch) {
        this.imageWrapperEl.addEventListener(
          'touchmove',
          this.handleTouchMove,
          {
            passive: false,
          },
        );
        this.listenersAttached.touch = true;
      }
    });
  }

  ngOnDestroy() {
    this.document.removeEventListener('mousemove', this.handleMouseMove);
    this.document.removeEventListener('mouseup', this.handleMouseUp);
    this.contentContainer?.removeEventListener('wheel', this.handleWheel);
    this.imageWrapperEl?.removeEventListener('touchmove', this.handleTouchMove);
    if (this.chipTimer) clearTimeout(this.chipTimer);
    if (this.legendTimer) clearTimeout(this.legendTimer);
  }

  protected onImageLoad(event: Event): void {
    const img = event.target as HTMLImageElement;
    if (img.naturalWidth && img.naturalHeight) {
      this.imageAspectRatio.set(img.naturalWidth / img.naturalHeight);
    }
    this.imageLoaded.set(true);
  }

  protected onMouseEnter() {
    this.resetLegendTimer();
  }

  protected onMouseMove() {
    this.resetLegendTimer();
  }

  protected onMouseLeave() {
    if (this.legendTimer) {
      clearTimeout(this.legendTimer);
      this.legendTimer = null;
    }
    this.showLegendHover.set(false);
  }

  private resetLegendTimer() {
    if (this.legendTimer) clearTimeout(this.legendTimer);
    this.showLegendHover.set(true);

    this.legendTimer = setTimeout(() => {
      this.showLegendHover.set(false);
      this.legendTimer = null;
    }, 4000);
  }

  protected onImageError(): void {
    this.imageError.set(true);
  }

  protected onMouseDown(event: MouseEvent) {
    if (this.zoom().isAtMin()) return;

    event.preventDefault();
    this.isDragging.set(true);
    this.updateDragDimCache();
    this.dragStart = {
      x: event.clientX,
      y: event.clientY,
      tx: this.zoom().translateX(),
      ty: this.zoom().translateY(),
    };
    this.ngZone.runOutsideAngular(() => {
      this.document.addEventListener('mousemove', this.handleMouseMove);
      this.document.addEventListener('mouseup', this.handleMouseUp);
    });
  }

  protected onTouchStart(event: TouchEvent) {
    if (event.touches.length === 2) {
      this.pinchStart = {
        distance: getPinchDistance(event.touches),
        level: this.zoom().level(),
      };
    } else if (event.touches.length === 1) {
      const now = Date.now();
      if (now - this.lastTap < 300) this.zoom().reset();
      this.lastTap = now;
      if (!this.zoom().isAtMin()) {
        this.updateDragDimCache();
        this.dragStart = {
          x: event.touches[0].clientX,
          y: event.touches[0].clientY,
          tx: this.zoom().translateX(),
          ty: this.zoom().translateY(),
        };
      }
    }
  }

  private updateDragDimCache(): void {
    if (!this.imageGroupEl) return;

    let baseW = this.imageGroupEl.offsetWidth;
    let baseH = this.imageGroupEl.offsetHeight;

    if (!baseW || !baseH) {
      const rect = this.imageGroupEl.getBoundingClientRect();
      if (this.zoom().level() === MIN_ZOOM) {
        baseW = rect.width;
        baseH = rect.height;
      } else if (this.dragDimCache) {
        baseW = this.dragDimCache.baseW;
        baseH = this.dragDimCache.baseH;
      }
    }

    this.dragDimCache = { baseW, baseH };
  }

  private getMaxTranslate(): { maxX: number; maxY: number } {
    if (!this.dragDimCache) return { maxX: 0, maxY: 0 };
    const level = this.zoom().level();
    return {
      maxX: Math.max(0, (this.dragDimCache.baseW * (level - 1)) / 2),
      maxY: Math.max(0, (this.dragDimCache.baseH * (level - 1)) / 2),
    };
  }

  private clampTranslate(tx: number, ty: number): { tx: number; ty: number } {
    const { maxX, maxY } = this.getMaxTranslate();
    return {
      tx: clamp(tx, -maxX, maxX),
      ty: clamp(ty, -maxY, maxY),
    };
  }

  private handleMouseMove = (event: MouseEvent) => {
    const rawTx = this.dragStart.tx + event.clientX - this.dragStart.x;
    const rawTy = this.dragStart.ty + event.clientY - this.dragStart.y;
    const { tx, ty } = this.clampTranslate(rawTx, rawTy);
    this.zoom().translateX.set(tx);
    this.zoom().translateY.set(ty);
  };

  private handleMouseUp = () => {
    this.isDragging.set(false);
    this.document.removeEventListener('mousemove', this.handleMouseMove);
    this.document.removeEventListener('mouseup', this.handleMouseUp);
  };

  private handleWheel = (event: WheelEvent) => {
    event.preventDefault();
    if (!this.imageGroupEl || !this.imageWrapperEl) return;

    const oldLevel = this.zoom().level();

    const maxDelta = 25;
    const normalizedDeltaY =
      Math.sign(event.deltaY) * Math.min(Math.abs(event.deltaY), maxDelta);
    const zoomSensitivity = 0.008;
    const zoomMultiplier = Math.exp(-normalizedDeltaY * zoomSensitivity);

    const newLevel = clamp(oldLevel * zoomMultiplier, MIN_ZOOM, MAX_ZOOM);
    this.zoom().level.set(newLevel);

    this.updateDragDimCache();

    if (newLevel !== oldLevel) {
      const wrapperRect = this.imageWrapperEl.getBoundingClientRect();
      const groupCenterX =
        wrapperRect.left + wrapperRect.width / 2 + this.zoom().translateX();
      const groupCenterY =
        wrapperRect.top + wrapperRect.height / 2 + this.zoom().translateY();

      const cursorOffsetX = event.clientX - groupCenterX;
      const cursorOffsetY = event.clientY - groupCenterY;

      const rawTx =
        this.zoom().translateX() + cursorOffsetX * (1 - newLevel / oldLevel);
      const rawTy =
        this.zoom().translateY() + cursorOffsetY * (1 - newLevel / oldLevel);

      const { tx, ty } = this.clampTranslate(rawTx, rawTy);
      this.zoom().translateX.set(tx);
      this.zoom().translateY.set(ty);
    } else if (newLevel === MIN_ZOOM) {
      this.zoom().reset();
    } else {
      const { tx, ty } = this.clampTranslate(
        this.zoom().translateX(),
        this.zoom().translateY(),
      );
      this.zoom().translateX.set(tx);
      this.zoom().translateY.set(ty);
    }
  };

  private handleTouchMove = (event: TouchEvent) => {
    event.preventDefault();
    if (event.touches.length === 2) {
      const rawScale =
        getPinchDistance(event.touches) / this.pinchStart.distance;

      const pinchSensitivity = 0.6;
      const dampedScale = 1 + (rawScale - 1) * pinchSensitivity;

      this.zoom().level.set(
        clamp(this.pinchStart.level * dampedScale, MIN_ZOOM, MAX_ZOOM),
      );

      this.updateDragDimCache();
      const { tx, ty } = this.clampTranslate(
        this.zoom().translateX(),
        this.zoom().translateY(),
      );
      this.zoom().translateX.set(tx);
      this.zoom().translateY.set(ty);
    } else if (event.touches.length === 1 && !this.zoom().isAtMin()) {
      const rawTx =
        this.dragStart.tx + event.touches[0].clientX - this.dragStart.x;
      const rawTy =
        this.dragStart.ty + event.touches[0].clientY - this.dragStart.y;
      const { tx, ty } = this.clampTranslate(rawTx, rawTy);
      this.zoom().translateX.set(tx);
      this.zoom().translateY.set(ty);
    }
  };
}
