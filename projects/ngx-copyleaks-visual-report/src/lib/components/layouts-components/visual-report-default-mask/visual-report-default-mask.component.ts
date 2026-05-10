import {
  AfterViewInit,
  Component,
  ElementRef,
  NgZone,
  OnDestroy,
  ViewChild,
  effect,
  inject,
  input,
  untracked,
} from '@angular/core';
import {
  ImageDetectionImageSizes,
  ImageDetectionResult,
} from '../../../models/visual-report-response.models';
import { renderMaskToCanvas } from '../../../utils/mask-rle.utils';

@Component({
  selector: 'cls-visual-report-default-mask',
  imports: [],
  templateUrl: './visual-report-default-mask.component.html',
  styleUrl: './visual-report-default-mask.component.scss',
})
export class VisualReportDefaultMaskComponent
  implements AfterViewInit, OnDestroy
{
  opacity = input(0.5);
  result = input<ImageDetectionResult | null>(null);
  imageShape = input<ImageDetectionImageSizes | null>(null);

  @ViewChild('maskCanvas') private canvasRef!: ElementRef<HTMLCanvasElement>;

  private readonly ngZone = inject(NgZone);
  private resizeObserver: ResizeObserver | null = null;

  constructor() {
    effect(() => {
      this.result();
      this.imageShape();
      this.opacity();
      untracked(() => this._drawMask());
    });
  }

  ngAfterViewInit(): void {
    this.ngZone.runOutsideAngular(() => {
      this.resizeObserver = new ResizeObserver(() => this._drawMask());
      this.resizeObserver.observe(this.canvasRef.nativeElement);
    });
  }

  ngOnDestroy(): void {
    this.resizeObserver?.disconnect();
  }

  private _drawMask(): void {
    const canvas = this.canvasRef?.nativeElement;
    const result = this.result();
    const shape = this.imageShape();
    if (!canvas || !result || !shape) return;
    renderMaskToCanvas(
      canvas,
      result.starts,
      result.lengths,
      shape.width,
      shape.height,
      this.opacity(),
    );
  }
}
