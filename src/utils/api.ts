import type { AcousticsRequest, AcousticsResponse } from '../../shared/types';

let abortController: AbortController | null = null;

export function calculateAcoustics(
  data: AcousticsRequest
): Promise<AcousticsResponse | null> {
  if (abortController) {
    abortController.abort();
  }

  abortController = new AbortController();
  const signal = abortController.signal;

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
