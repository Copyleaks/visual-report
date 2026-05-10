import { Component, computed, OnInit, signal } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { NgxCopyleaksVisualReportComponent } from 'ngx-copyleaks-visual-report';
import {
  MOCK_NO_AI_DETECTED,
  MOCK_AI_DETECTED,
  MOCK_LESS_DATA,
  MOCK_MORE_DATA,
  MOCK_GRADUAL_SINGLE,
  MOCK_GRADUAL_MULTI,
} from '../../../ngx-copyleaks-visual-report/src/lib/models/visual-report.mocks';

export type ReportState = 'no-ai' | 'ai' | 'less-data' | 'more-data' | 'gradual-single' | 'gradual-multi';
export type ViewMode = 'desktop' | 'mobile';

@Component({
  selector: 'app-root',
  imports: [NgxCopyleaksVisualReportComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent implements OnInit {
  isLoading = signal(false);
  readonly demoImageUrl = '/assets/example.png';

  reportState = signal<ReportState>('no-ai');
  viewMode = signal<ViewMode>('desktop');

  isEmbeddedMobile = signal(false);

  embeddedMobileState = signal<ReportState>('no-ai');

  demoReportData = computed(() => {
    const state = this.isEmbeddedMobile()
      ? this.embeddedMobileState()
      : this.reportState();
    switch (state) {
      case 'ai':
        return MOCK_AI_DETECTED;
      case 'less-data':
        return MOCK_LESS_DATA;
      case 'more-data':
        return MOCK_MORE_DATA;
      case 'gradual-single':
        return MOCK_GRADUAL_SINGLE;
      case 'gradual-multi':
        return MOCK_GRADUAL_MULTI;
      case 'no-ai':
      default:
        return MOCK_NO_AI_DETECTED;
    }
  });

  mobileNoAiUrl: SafeResourceUrl;
  mobileAiUrl: SafeResourceUrl;

  constructor(private sanitizer: DomSanitizer) {
    const base = window.location.href.split('?')[0];
    this.mobileNoAiUrl = sanitizer.bypassSecurityTrustResourceUrl(
      `${base}?mobile=true&state=no-ai`,
    );
    this.mobileAiUrl = sanitizer.bypassSecurityTrustResourceUrl(
      `${base}?mobile=true&state=ai`,
    );
  }

  ngOnInit(): void {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mobile') === 'true') {
      this.isEmbeddedMobile.set(true);
      const state = (params.get('state') as ReportState) ?? 'no-ai';
      this.embeddedMobileState.set(state);
    }
  }

  setReportState(state: ReportState) {
    this.isLoading.set(true);
    setTimeout(() => {
      this.reportState.set(state);
      this.isLoading.set(false);
    }, 500);
  }

  setViewMode(mode: ViewMode) {
    this.viewMode.set(mode);
  }

  toggleLoading() {
    this.isLoading.update((v) => !v);
  }
}
