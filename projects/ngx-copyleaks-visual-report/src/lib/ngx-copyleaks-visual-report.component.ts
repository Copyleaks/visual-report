import {
  Component,
  computed,
  effect,
  inject,
  input,
  output,
  ViewEncapsulation,
  ViewChild,
  ElementRef,
  AfterViewInit,
} from '@angular/core';
import { VisualReportLayoutComponent } from './components/visual-report-layout/visual-report-layout.component';
import { ImageDetectionResponseResult } from './models/visual-report-response.models';
import {
  IVisualReportEndpointConfig,
  IVisualReportRequestError,
} from './models/visual-report-config.models';
import { VisualReportDataService } from './services/visual-report-data.service';
import { ViewType } from './models/visual-report.models';
import { createViewState } from './utils/view-state.utils';
import { injectVisualReportFonts } from './utils/font-injection.utils';

@Component({
  selector: 'cls-visual-report',
  imports: [VisualReportLayoutComponent],
  providers: [VisualReportDataService],
  templateUrl: './ngx-copyleaks-visual-report.component.html',
  styleUrl: './ngx-copyleaks-visual-report.component.scss',
  encapsulation: ViewEncapsulation.None,
})
export class NgxCopyleaksVisualReportComponent implements AfterViewInit {
  private _dataService = inject(VisualReportDataService);

  @ViewChild('overlayContainer') overlayContainerRef!: ElementRef<HTMLElement>;

  isLoading = input(true);
  reportData = input<ImageDetectionResponseResult | null>(null);
  imageUrl = input<string | null>(null);
  imageBase64 = input<string | null>(null);
  displayName = input<string | null>(null);
  reportEndpointConfig = input<IVisualReportEndpointConfig>();
  injectFonts = input(true);

  onReportRequestError = output<IVisualReportRequestError>();
  viewTypeChange = output<ViewType>();
  loadingChange = output<boolean>();

  readonly viewState = createViewState();

  private fontsInjected = false;

  protected resolvedIsLoading = computed(() => {
    if (this.reportEndpointConfig()) {
      return this._dataService.isLoading();
    }
    return this.isLoading();
  });

  protected resolvedReportData = computed(() => {
    if (this.reportEndpointConfig()) {
      return this._dataService.reportData();
    }
    return this.reportData();
  });

  protected resolvedImageUrl = computed(() => {
    if (this.reportEndpointConfig()) {
      return this._dataService.imageUrl() || this.imageUrl();
    }
    return this.imageUrl();
  });

  constructor() {
    effect(() => {
      if (this.injectFonts() && !this.fontsInjected) {
        this.fontsInjected = true;
        injectVisualReportFonts();
      }
    });

    effect(() => {
      const config = this.reportEndpointConfig();
      if (config) {
        this._dataService.initReportData(config);
      }
    });

    effect(() => {
      const err = this._dataService.error();
      if (err) {
        this.onReportRequestError.emit(err);
      }
    });

    effect(() => {
      this.viewTypeChange.emit(this.viewState.viewType());
    });

    effect(() => {
      this.loadingChange.emit(this.resolvedIsLoading());
    });
  }

  ngAfterViewInit(): void {
    if (this.overlayContainerRef) {
      this._dataService.overlayContainer.set(
        this.overlayContainerRef.nativeElement,
      );
    }
  }
}
