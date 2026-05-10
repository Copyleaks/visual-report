const GRADUAL_LABEL_COLORS: Record<
  number,
  { r: number; g: number; b: number }
> = {
  1: { r: 255, g: 209, b: 139 },
  2: { r: 255, g: 209, b: 139 },
  3: { r: 255, g: 174, b: 53 },
  4: { r: 244, g: 67, b: 54 },
  5: { r: 244, g: 67, b: 54 },
};

export function decodeMaskRle(
  starts: number[],
  lengths: number[],
  totalPixels: number,
): Uint8Array {
  const mask = new Uint8Array(totalPixels);
  for (let i = 0; i < starts.length; i++) {
    const end = Math.min(starts[i] + lengths[i], totalPixels);
    for (let j = starts[i]; j < end; j++) {
      mask[j] = 1;
    }
  }
  return mask;
}

const HUMAN_COLOR = { r: 28, g: 154, b: 56 } as const;
const AI_COLOR = { r: 244, g: 67, b: 54 } as const;

export function renderMaskToCanvas(
  canvas: HTMLCanvasElement,
  starts: number[],
  lengths: number[],
  serverWidth: number,
  serverHeight: number,
  opacity: number,
): void {
  const displayW = canvas.offsetWidth;
  const displayH = canvas.offsetHeight;
  if (
    displayW === 0 ||
    displayH === 0 ||
    serverWidth === 0 ||
    serverHeight === 0
  )
    return;

  canvas.width = displayW;
  canvas.height = displayH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const mask = decodeMaskRle(starts, lengths, serverWidth * serverHeight);
  const imageData = ctx.createImageData(displayW, displayH);
  const data = imageData.data;
  const alpha = Math.round(opacity * 255);

  for (let cy = 0; cy < displayH; cy++) {
    const sy = Math.min(
      Math.floor((cy * serverHeight) / displayH),
      serverHeight - 1,
    );
    const serverRowOffset = sy * serverWidth;

    for (let cx = 0; cx < displayW; cx++) {
      const sx = Math.min(
        Math.floor((cx * serverWidth) / displayW),
        serverWidth - 1,
      );
      const color = mask[serverRowOffset + sx] === 1 ? AI_COLOR : HUMAN_COLOR;

      const i = (cy * displayW + cx) * 4;
      data[i] = color.r;
      data[i + 1] = color.g;
      data[i + 2] = color.b;
      data[i + 3] = alpha;
    }
  }

  ctx.putImageData(imageData, 0, 0);
}

function decodeLabelMask(
  starts: number[],
  lengths: number[],
  labels: number[],
  totalPixels: number,
): Uint8Array {
  const mask = new Uint8Array(totalPixels);
  for (let i = 0; i < starts.length; i++) {
    const end = Math.min(starts[i] + lengths[i], totalPixels);
    for (let j = starts[i]; j < end; j++) {
      mask[j] = labels[i] ?? 0;
    }
  }
  return mask;
}

export function renderGradualMaskToCanvas(
  canvas: HTMLCanvasElement,
  starts: number[],
  lengths: number[],
  labels: number[],
  serverWidth: number,
  serverHeight: number,
  opacity: number,
): void {
  const displayW = canvas.offsetWidth;
  const displayH = canvas.offsetHeight;
  if (
    displayW === 0 ||
    displayH === 0 ||
    serverWidth === 0 ||
    serverHeight === 0
  )
    return;

  canvas.width = displayW;
  canvas.height = displayH;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const mask = decodeLabelMask(
    starts,
    lengths,
    labels,
    serverWidth * serverHeight,
  );
  const imageData = ctx.createImageData(displayW, displayH);
  const data = imageData.data;
  const alpha = Math.round(opacity * 255);

  for (let cy = 0; cy < displayH; cy++) {
    const sy = Math.min(
      Math.floor((cy * serverHeight) / displayH),
      serverHeight - 1,
    );
    const serverRowOffset = sy * serverWidth;

    for (let cx = 0; cx < displayW; cx++) {
      const sx = Math.min(
        Math.floor((cx * serverWidth) / displayW),
        serverWidth - 1,
      );
      const label = mask[serverRowOffset + sx];
      const color = GRADUAL_LABEL_COLORS[label];

      const i = (cy * displayW + cx) * 4;
      if (color) {
        data[i] = color.r;
        data[i + 1] = color.g;
        data[i + 2] = color.b;
        data[i + 3] = alpha;
      }
    }
  }

  ctx.putImageData(imageData, 0, 0);
}
