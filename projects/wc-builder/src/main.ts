/// <reference types="@angular/localize" />
import { createApplication } from '@angular/platform-browser';
import { createCustomElement } from '@angular/elements';
import { provideExperimentalZonelessChangeDetection } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideSbDialog } from '@copyleaks/ui';
import { NgxCopyleaksVisualReportComponent } from 'ngx-copyleaks-visual-report';

(async () => {
  if (customElements.get('copyleaks-visual-report')) return;

  const app = await createApplication({
    providers: [
      provideExperimentalZonelessChangeDetection(),
      provideHttpClient(),
      provideAnimations(),
      provideSbDialog(),
    ],
  });

  const VisualReportElement = createCustomElement(
    NgxCopyleaksVisualReportComponent,
    {
      injector: app.injector,
    },
  );

  if (!customElements.get('copyleaks-visual-report')) {
    customElements.define('copyleaks-visual-report', VisualReportElement);
  }
})();
