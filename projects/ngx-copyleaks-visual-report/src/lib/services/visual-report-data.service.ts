import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import {
  Observable,
  catchError,
  filter,
  forkJoin,
  map,
  of,
  repeat,
  switchMap,
  take,
  takeWhile,
  tap,
  throwError,
} from 'rxjs';
import {
  IVisualReportEndpointConfig,
  IVisualReportProgressResponse,
  IVisualReportRequestError,
} from '../models/visual-report-config.models';
import { ImageDetectionResponseResult } from '../models/visual-report-response.models';

@Injectable()
export class VisualReportDataService {
  private _http = inject(HttpClient);

  isLoading = signal(true);
  reportData = signal<ImageDetectionResponseResult | null>(null);
  imageUrl = signal<string>('');
  error = signal<IVisualReportRequestError | null>(null);
  overlayContainer = signal<HTMLElement | null>(null);

  initReportData(config: IVisualReportEndpointConfig) {
    this.isLoading.set(true);
    this.error.set(null);

    if (config.imageUrl) {
      this.imageUrl.set(config.imageUrl);
    }

    const reqOptions = config.headers ? { headers: config.headers } : {};

    const progress$ = config.progressUrl
      ? this.pollProgress(config.progressUrl, reqOptions)
      : of(true);

    const imageUrl$ = config.imageUrlEndpoint
      ? this._http
          .get<{ url: string }>(config.imageUrlEndpoint, reqOptions)
          .pipe(map(r => r.url), catchError(() => of(null)))
      : of(config.imageUrl ?? null);

    progress$
      .pipe(
        switchMap(() =>
          forkJoin({
            data: this._http.get<ImageDetectionResponseResult>(config.resultsUrl, reqOptions),
            imageUrl: imageUrl$,
          }),
        ),
        switchMap(({ data, imageUrl }) => {
          if (!data?.model && !data?.imageInfo) {
            return throwError(
              () =>
                new HttpErrorResponse({
                  status: 200,
                  error: {
                    code: data?.error?.code,
                    message: data?.error?.message ?? 'Scan failed',
                  },
                }),
            );
          }
          return of({ data, imageUrl });
        }),
        tap(({ data, imageUrl }) => {
          this.reportData.set(data);
          if (imageUrl) this.imageUrl.set(imageUrl);
          this.isLoading.set(false);
        }),
      )
      .subscribe({
        error: (err: HttpErrorResponse) => {
          console.error('VisualReportDataService error:', err);
          this.error.set({
            statusCode: err?.status ?? 0,
            error: err?.error ?? {
              message: 'Failed to load visual report data',
            },
          });
          this.isLoading.set(false);
        },
      });
  }

  private pollProgress(url: string, options: object = {}): Observable<boolean> {
    return this._http.get<IVisualReportProgressResponse>(url, options).pipe(
      repeat({ delay: 2000 }),
      takeWhile((res) => res.percents < 100, true),
      filter((res) => res.percents >= 100),
      map(() => true),
      take(1),
    );
  }
}
