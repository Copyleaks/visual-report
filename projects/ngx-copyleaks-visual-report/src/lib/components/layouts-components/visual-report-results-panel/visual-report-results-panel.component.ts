import { Component, input, computed } from '@angular/core';
import {
  SbIconComponent,
  SbDividerComponent,
  SbSkeletonComponent,
} from '@copyleaks/ui';
import {
  AI_DETECTION_THRESHOLD,
  VISUAL_SCAN_RESULTS_TEXTS,
} from '../../../consts/visual-report.consts';
import { ImageDetectionResponseResult } from '../../../models/visual-report-response.models';
import { CR_ICON_DATA_URL } from '../../../consts/visual-report-assets.consts';

@Component({
  selector: 'cls-visual-report-results-panel',
  imports: [SbIconComponent, SbDividerComponent, SbSkeletonComponent],
  templateUrl: './visual-report-results-panel.component.html',
  styleUrl: './visual-report-results-panel.component.scss',
})
export class VisualReportResultsPanelComponent {
  reportData = input<ImageDetectionResponseResult | null>(null);
  isLoading = input(false);
  displayName = input<string | null>('');

  protected readonly resultTexts = VISUAL_SCAN_RESULTS_TEXTS;
  protected readonly crIconUrl = CR_ICON_DATA_URL;

  protected readonly isAIDetected = computed(() => {
    const data = this.reportData();
    return data != null && (data.summary?.ai ?? 0) > AI_DETECTION_THRESHOLD;
  });

  protected readonly overviewData = computed(() => {
    const data = this.reportData();
    if (!data) return null;

    return {
      file: data.scannedDocument.documentName,
      modelUsed: data.model,
      size: data.imageInfo.shape.size,
      resolution: `${data.imageInfo.shape.width} x ${data.imageInfo.shape.height}`,
    };
  });

  protected readonly credentialsData = computed(() => {
    const data = this.reportData();
    if (!data || !data.imageInfo.metadata) return null;

    const meta = data.imageInfo.metadata;
    if (
      !meta.issuedBy &&
      !meta.issuedTime &&
      !meta.appOrDeviceUsed &&
      !meta.contentSummary
    ) {
      return null;
    }

    return {
      issuedBy: meta.issuedBy,
      issuedTime: meta.issuedTime,
      appOrDevice: meta.appOrDeviceUsed,
      contentSummary: meta.contentSummary,
    };
  });

  protected readonly scannedTime = computed(() => {
    const data = this.reportData();
    return data ? data.scannedDocument.scannedTime : null;
  });
}
