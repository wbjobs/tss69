import type {
  AcousticsRequest,
  AcousticsResponse,
  HeatmapRequest,
  HeatmapResponse,
} from '../../shared/types';

let abortController: AbortController | null = null;
let heatmapAbortController: AbortController | null = null;

function makeSignal(): { signal: AbortSignal; isNew: boolean } {
  if (abortController) {
    abortController.abort();
  }
  abortController = new AbortController();
  return { signal: abortController.signal, isNew: true };
}

export function calculateAcoustics(
  data: AcousticsRequest
): Promise<AcousticsResponse | null> {
  const { signal } = makeSignal();

  return new Promise((resolve) => {
    fetch('/api/acoustics/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal,
    })
      .then((res) => {
        if (!res.ok) {
          resolve(null);
          return;
        }
        return res.json();
      })
      .then((json) => {
        if (json && json.success && json.data) {
          resolve(json.data as AcousticsResponse);
        } else {
          resolve(null);
        }
      })
      .catch((err) => {
        if (err.name === 'AbortError') {
          return;
        }
        resolve(null);
      })
      .finally(() => {
        if (abortController && abortController.signal === signal) {
          abortController = null;
        }
      });
  });
}

export function calculateHeatmap(
  data: HeatmapRequest
): Promise<HeatmapResponse | null> {
  if (heatmapAbortController) {
    heatmapAbortController.abort();
  }
  heatmapAbortController = new AbortController();
  const signal = heatmapAbortController.signal;

  return new Promise((resolve) => {
    fetch('/api/acoustics/heatmap', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal,
    })
      .then((res) => {
        if (!res.ok) {
          resolve(null);
          return;
        }
        return res.json();
      })
      .then((json) => {
        if (json && json.success && json.data) {
          resolve(json.data as HeatmapResponse);
        } else {
          resolve(null);
        }
      })
      .catch((err) => {
        if (err.name === 'AbortError') {
          return;
        }
        resolve(null);
      })
      .finally(() => {
        if (heatmapAbortController && heatmapAbortController.signal === signal) {
          heatmapAbortController = null;
        }
      });
  });
}
