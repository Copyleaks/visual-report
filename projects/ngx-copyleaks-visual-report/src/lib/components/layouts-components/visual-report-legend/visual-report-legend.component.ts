import { Component, input, computed } from '@angular/core';
import { LEGEND_KEYS } from '../../../consts/visual-report.consts';
import { LegendBarConfig } from '../../../models/visual-report.models';
@Component({
  selector: 'cls-visual-report-legend',
  imports: [],
  templateUrl: './visual-report-legend.component.html',
  styleUrl: './visual-report-legend.component.scss',
})
export class VisualReportLegendComponent {
  shouldShowDefaultMask = input<boolean>(false);

  legendKeys = LEGEND_KEYS;

  legendConfig = computed<LegendBarConfig>(() => {
    if (this.shouldShowDefaultMask()) {
      return {
        leftLabel: this.legendKeys.noAiDetected,
        rightLabel: this.legendKeys.aiDetected,
        segments: ['no-ai', 'ai'],
      };
    } else {
      return {
        leftLabel: this.legendKeys.low,
        rightLabel: this.legendKeys.high,
        segments: ['low', 'medium', 'high'],
      };
    }
  });
}
