import { DecimalPipe, DOCUMENT } from '@angular/common';
import {
  Component,
  computed,
  ElementRef,
  inject,
  input,
  OnDestroy,
  signal,
  viewChild,
  effect,
} from '@angular/core';
import {
  SbIconButtonComponent,
  SbMenuItemOption,
  SbMenuV2Component,
  SbPopoverComponent,
  SbSkeletonComponent,
  SbSliderComponent,
  SbTooltipModule,
} from '@copyleaks/ui';
import {
  ImageZoom,
  ViewState,
  ViewType,
} from '../../../models/visual-report.models';
import { VIEW_TYPE_OPTIONS } from '../../../consts/visual-report.consts';
import { VisualReportDataService } from '../../../services/visual-report-data.service';

interface ViewTypeMenuItem extends SbMenuItemOption {
  value: ViewType;
}

@Component({
  selector: 'cls-visual-report-header',
  imports: [
    SbIconButtonComponent,
    SbMenuV2Component,
    SbPopoverComponent,
    SbSkeletonComponent,
    SbTooltipModule,
    SbSliderComponent,
    DecimalPipe,
  ],
  templateUrl: './visual-report-header.component.html',
  styleUrl: './visual-report-header.component.scss',
})
export class VisualReportHeaderComponent implements OnDestroy {
  protected readonly _dataService = inject(VisualReportDataService);
  image = input<string | null>(null);
  zoom = input.required<ImageZoom>();
  viewState = input.required<ViewState>();
  isAIDetected = input(false);
  isLoading = input(false);

  protected readonly isOpacityOpen = signal(false);
  protected readonly isViewTypeOpen = signal(false);

  protected readonly viewTypeMenuItems = computed<ViewTypeMenuItem[]>(() =>
    VIEW_TYPE_OPTIONS.map((opt) => ({
      label: opt.label,
      description: opt.subLabel,
      icon: opt.icon,
      value: opt.value,
      ...(opt.value === 'gradual'
        ? { badge: { type: 'info' as const, content: $localize`beta` } }
        : {}),
    })),
  );

  protected readonly selectedMenuValue = computed<ViewTypeMenuItem | null>(
    () =>
      this.viewTypeMenuItems().find(
        (item) => item.value === this.viewState().viewType(),
      ) ?? null,
  );

  protected readonly opacityPopover =
    viewChild<SbPopoverComponent>('opacityPopover');
  protected readonly opacityTarget =
    viewChild<ElementRef<HTMLElement>>('opacityTarget');
  protected readonly viewTypeMenu =
    viewChild<SbMenuV2Component>('viewTypeMenu');
  protected readonly viewTypeTarget =
    viewChild<ElementRef<HTMLElement>>('viewTypeTarget');
  protected readonly zoomInButton = viewChild('zoomInButton', {
    read: ElementRef,
  });

  protected readonly selectedViewOption = computed(
    () =>
      VIEW_TYPE_OPTIONS.find((o) => o.value === this.viewState().viewType()) ??
      VIEW_TYPE_OPTIONS[0],
  );

  private readonly document = inject(DOCUMENT);
  private readonly timeoutIds: ReturnType<typeof setTimeout>[] = [];
  private menuTabCleanup: (() => void) | null = null;

  protected readonly headerContainer =
    viewChild<ElementRef<HTMLElement>>('headerContainer');

  ngOnDestroy(): void {
    this.timeoutIds.forEach(clearTimeout);
    this.menuTabCleanup?.();
  }

  constructor() {
    effect(() => {
      const menu = this.viewTypeMenu()?.menu;
      const target = this._dataService.overlayContainer();
      if (menu && target) {
        menu.appendTo = target;
      }
    });
  }

  protected onViewTypeChange(item: SbMenuItemOption): void {
    this.viewState().viewType.set((item as ViewTypeMenuItem).value);
    this.timeoutIds.push(
      setTimeout(() => {
        this.viewTypeTarget()?.nativeElement.querySelector('button')?.focus();
      }),
    );
  }

  protected toggleOpacityPopover(event: MouseEvent): void {
    if (this.viewState().viewType() === 'hidden') return;
    this.viewTypeMenu()?.hide();
    this.opacityPopover()?.toggle(event, this.opacityTarget()?.nativeElement);
  }

  protected onOpacityChange(value: number | number[]): void {
    this.viewState().opacity.set(typeof value === 'number' ? value : value[0]);
  }

  protected onSliderTabOut(event: Event): void {
    const kbEvent = event as KeyboardEvent;
    kbEvent.preventDefault();
    this.opacityPopover()?.hide();

    this.timeoutIds.push(
      setTimeout(() => {
        if (kbEvent.shiftKey) {
          this.opacityTarget()?.nativeElement.querySelector('button')?.focus();
        } else {
          this.viewTypeTarget()?.nativeElement.querySelector('button')?.focus();
        }
      }),
    );
  }

  protected onOpacityPopoverShow(): void {
    this.isOpacityOpen.set(true);
    this.timeoutIds.push(
      setTimeout(() => {
        (
          this.document.querySelector(
            '.cls-vr-opacity-popup .sb-slider-wrapper',
          ) as HTMLElement
        )?.focus();
      }, 50),
    );
  }

  protected onViewTypeMenuShow(): void {
    this.isViewTypeOpen.set(true);

    const handler = (event: KeyboardEvent) => {
      if (event.key !== 'Tab') return;
      const menuOverlay = this.document.querySelector('.sb-menu-v2-container');
      if (!menuOverlay?.contains(this.document.activeElement)) return;

      event.preventDefault();
      this.viewTypeMenu()?.hide();
      this.timeoutIds.push(
        setTimeout(() => {
          if (event.shiftKey) {
            this.viewTypeTarget()
              ?.nativeElement.querySelector('button')
              ?.focus();
          } else {
            this.zoomInButton()?.nativeElement.querySelector('button')?.focus();
          }
        }),
      );
    };

    this.document.addEventListener('keydown', handler, true);
    this.menuTabCleanup = () =>
      this.document.removeEventListener('keydown', handler, true);
  }

  protected onViewTypeMenuHide(): void {
    this.isViewTypeOpen.set(false);
    this.menuTabCleanup?.();
    this.menuTabCleanup = null;
  }
}
