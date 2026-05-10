import { ImageDetectionResponseResult } from './visual-report-response.models';

const W = 3024;
const H = 1964;

function createCircleMask(
  cx: number,
  cy: number,
  r: number,
  canvasWidth: number,
) {
  const starts: number[] = [];
  const lengths: number[] = [];
  for (let y = cy - r; y <= cy + r; y++) {
    const dy = cy - y;
    const dx = Math.round(Math.sqrt(r * r - dy * dy));
    starts.push(y * canvasWidth + (cx - dx));
    lengths.push(dx * 2);
  }
  return { starts, lengths };
}

function createRealisticOrganicMask(
  cx: number,
  cy: number,
  r: number,
  count: number,
  canvasWidth: number,
) {
  const circles = [];
  for (let i = 0; i < count; i++) {
    // Clustered organic distribution
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.pow(Math.random(), 0.8) * r;
    const x = cx + Math.cos(angle) * dist + (Math.random() - 0.5) * (r * 0.2);
    const y = cy + Math.sin(angle) * dist + (Math.random() - 0.5) * (r * 0.2);
    const radius = Math.random() * 4 + 1; // Tiny grains
    circles.push(
      createCircleMask(
        Math.round(x),
        Math.round(y),
        Math.round(radius),
        canvasWidth,
      ),
    );
  }
  // Add some larger solid "islands"
  for (let i = 0; i < 5; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = Math.random() * r * 0.5;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist;
    const radius = Math.random() * 15 + 10;
    circles.push(
      createCircleMask(
        Math.round(x),
        Math.round(y),
        Math.round(radius),
        canvasWidth,
      ),
    );
  }
  return combineMasks(...circles);
}

function createOrganicBlobMask(
  cx: number,
  cy: number,
  r: number,
  count: number,
  canvasWidth: number,
) {
  const circles = [];
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2;
    // Use a distribution that creates more fragments
    const dist = Math.pow(Math.random(), 0.6) * r;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist;
    // Smaller, grainier circles
    const radius = Math.random() * 12 + 3;
    circles.push(
      createCircleMask(
        Math.round(x),
        Math.round(y),
        Math.round(radius),
        canvasWidth,
      ),
    );
  }
  // Add some tiny fragments further out
  for (let i = 0; i < count / 2; i++) {
    const angle = Math.random() * Math.PI * 2;
    const dist = r + Math.random() * r * 0.5;
    const x = cx + Math.cos(angle) * dist;
    const y = cy + Math.sin(angle) * dist;
    const radius = Math.random() * 5 + 1;
    circles.push(
      createCircleMask(
        Math.round(x),
        Math.round(y),
        Math.round(radius),
        canvasWidth,
      ),
    );
  }
  return combineMasks(...circles);
}

function createBrushStrokeMask(
  points: [number, number][],
  radius: number,
  canvasWidth: number,
) {
  const circles = points.map(([x, y]) =>
    createCircleMask(x, y, radius, canvasWidth),
  );
  return combineMasks(...circles);
}

function combineMasks(...masks: { starts: number[]; lengths: number[] }[]): {
  starts: number[];
  lengths: number[];
} {
  return {
    starts: masks.flatMap((m) => m.starts),
    lengths: masks.flatMap((m) => m.lengths),
  };
}

function createCircleMaskLabeled(
  cx: number,
  cy: number,
  r: number,
  label: number,
  canvasWidth: number,
): { starts: number[]; lengths: number[]; labels: number[] } {
  const starts: number[] = [];
  const lengths: number[] = [];
  const labels: number[] = [];
  for (let y = cy - r; y <= cy + r; y++) {
    const dy = cy - y;
    const dx = Math.round(Math.sqrt(r * r - dy * dy));
    starts.push(y * canvasWidth + (cx - dx));
    lengths.push(dx * 2);
    labels.push(label);
  }
  return { starts, lengths, labels };
}

function combineLabeledMasks(
  ...masks: { starts: number[]; lengths: number[]; labels: number[] }[]
): { starts: number[]; lengths: number[]; labels: number[] } {
  return {
    starts: masks.flatMap((m) => m.starts),
    lengths: masks.flatMap((m) => m.lengths),
    labels: masks.flatMap((m) => m.labels),
  };
}

function createGradualOrganicMask(
  cx: number,
  cy: number,
  outerR: number,
  count: number,
  canvasWidth: number,
): { starts: number[]; lengths: number[]; labels: number[] } {
  const midR = Math.round(outerR * 0.65);
  const innerR = Math.round(outerR * 0.35);

  function scatterCircles(
    r: number,
    n: number,
    label: number,
  ): { starts: number[]; lengths: number[]; labels: number[] }[] {
    const result = [];
    for (let i = 0; i < n; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.8) * r;
      const x = cx + Math.cos(angle) * dist + (Math.random() - 0.5) * (r * 0.2);
      const y = cy + Math.sin(angle) * dist + (Math.random() - 0.5) * (r * 0.2);
      const radius = Math.random() * 4 + 1;
      result.push(
        createCircleMaskLabeled(
          Math.round(x),
          Math.round(y),
          Math.round(radius),
          label,
          canvasWidth,
        ),
      );
    }
    for (let i = 0; i < 4; i++) {
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.random() * r * 0.5;
      const x = cx + Math.cos(angle) * dist;
      const y = cy + Math.sin(angle) * dist;
      const radius = Math.random() * 15 + 10;
      result.push(
        createCircleMaskLabeled(
          Math.round(x),
          Math.round(y),
          Math.round(radius),
          label,
          canvasWidth,
        ),
      );
    }
    return result;
  }

  return combineLabeledMasks(
    ...scatterCircles(outerR, count, 2),
    ...scatterCircles(midR, Math.round(count * 0.6), 3),
    ...scatterCircles(innerR, Math.round(count * 0.35), 4),
  );
}

const AI_COMBINED = combineMasks(
  createRealisticOrganicMask(1400, 950, 150, 400, W), // Head area
  createRealisticOrganicMask(1350, 1100, 100, 200, W), // Neck
  createRealisticOrganicMask(1450, 1350, 250, 600, W), // Body
  createRealisticOrganicMask(1650, 1400, 120, 100, W), // Side fragment
);

export const MOCK_AI_DETECTED: ImageDetectionResponseResult = {
  model: 'Ultra',
  result: AI_COMBINED,
  summary: {
    human: 0.09,
    ai: 0.91,
  },
  imageInfo: {
    shape: {
      height: H,
      width: W,
      size: '2.4 MB',
    },
    metadata: {
      issuedBy: 'OpenAI',
      issuedTime: 'Jul 23, 2025, 12:44 PM',
      appOrDeviceUsed: 'OpenAI-API',
      contentSummary: 'Created using generative AI',
    },
  },
  scannedDocument: {
    documentName: 'IMG_001.jpg',
    scannedTime: 'Jan 7, 2025',
  },
};

export const MOCK_NO_AI_DETECTED: ImageDetectionResponseResult = {
  model: 'Ultra',
  result: {
    starts: [],
    lengths: [],
  },
  summary: {
    human: 1.0,
    ai: 0.0,
  },
  imageInfo: {
    shape: {
      height: H,
      width: W,
      size: '2.4 MB',
    },
  },
  scannedDocument: {
    documentName: 'IMG_001.jpg',
    scannedTime: 'Jan 7, 2025',
  },
};

const LESS_MASK = createRealisticOrganicMask(1500, 1000, 200, 300, W);

export const MOCK_LESS_DATA: ImageDetectionResponseResult = {
  model: 'Light',
  result: LESS_MASK,
  summary: {
    human: 0.95,
    ai: 0.05,
  },
  imageInfo: {
    shape: {
      height: H,
      width: W,
      size: '1.2 MB',
    },
  },
  scannedDocument: {
    documentName: 'MINIMAL.jpg',
    scannedTime: 'Feb 1, 2025',
  },
};

const MORE_MASKS = combineMasks(
  createRealisticOrganicMask(500, 500, 200, 400, W),
  createRealisticOrganicMask(2000, 400, 250, 400, W),
  createRealisticOrganicMask(1500, 1500, 300, 500, W),
  createRealisticOrganicMask(2500, 1000, 150, 200, W),
  createOrganicBlobMask(1000, 200, 80, 20, W),
  createOrganicBlobMask(400, 1200, 120, 30, W),
);

export const MOCK_MORE_DATA: ImageDetectionResponseResult = {
  model: 'Pro',
  result: MORE_MASKS,
  summary: {
    human: 0.2,
    ai: 0.8,
  },
  imageInfo: {
    shape: {
      height: H,
      width: W,
      size: '5.6 MB',
    },
    metadata: {
      issuedBy: 'Advanced AI',
      issuedTime: 'Aug 10, 2025, 10:00 AM',
      appOrDeviceUsed: 'GPU-Cluster',
      contentSummary: 'Heavy AI processing detected with multiple segments.',
    },
  },
  scannedDocument: {
    documentName: 'COMPLEX_REPORT.jpg',
    scannedTime: 'Mar 15, 2025',
  },
};

const GRADUAL_SINGLE = createGradualOrganicMask(1400, 950, 220, 400, W);

export const MOCK_GRADUAL_SINGLE: ImageDetectionResponseResult = {
  model: 'Ultra',
  result: GRADUAL_SINGLE,
  summary: {
    human: 0.85,
    ai: 0.15,
  },
  imageInfo: {
    shape: {
      height: H,
      width: W,
      size: '2.4 MB',
    },
    metadata: {
      issuedBy: 'OpenAI',
      issuedTime: 'Jul 23, 2025, 12:44 PM',
      appOrDeviceUsed: 'OpenAI-API',
      contentSummary: 'Created using generative AI',
    },
  },
  scannedDocument: {
    documentName: 'GRADUAL_SINGLE.jpg',
    scannedTime: 'Apr 1, 2025',
  },
};

const GRADUAL_MULTI = combineLabeledMasks(
  createGradualOrganicMask(500, 500, 200, 350, W),
  createGradualOrganicMask(2000, 400, 250, 350, W),
  createGradualOrganicMask(1500, 1500, 300, 500, W),
  createGradualOrganicMask(2500, 1000, 150, 200, W),
);

export const MOCK_GRADUAL_MULTI: ImageDetectionResponseResult = {
  model: 'Pro',
  result: GRADUAL_MULTI,
  summary: {
    human: 0.25,
    ai: 0.75,
  },
  imageInfo: {
    shape: {
      height: H,
      width: W,
      size: '5.6 MB',
    },
    metadata: {
      issuedBy: 'Advanced AI',
      issuedTime: 'Aug 10, 2025, 10:00 AM',
      appOrDeviceUsed: 'GPU-Cluster',
      contentSummary: 'Multiple gradual detection regions.',
    },
  },
  scannedDocument: {
    documentName: 'GRADUAL_MULTI.jpg',
    scannedTime: 'Apr 15, 2025',
  },
};
