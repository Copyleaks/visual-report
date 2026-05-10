const VISUAL_REPORT_FONT_LINKS: readonly string[] = [
  'https://fonts.googleapis.com/css2?family=Lato:wght@300;400;700;900&display=swap',
  'https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=block',
];

export function injectVisualReportFonts(): void {
  if (typeof document === 'undefined') return;
  for (const href of VISUAL_REPORT_FONT_LINKS) {
    if (document.querySelector(`link[href="${href}"]`)) continue;
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    document.head.appendChild(link);
  }
}
