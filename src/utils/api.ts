import type { AcousticsRequest, AcousticsResponse } from '../../shared/types';

export async function calculateAcoustics(
  data: AcousticsRequest
): Promise<AcousticsResponse | null> {
  try {
    const res = await fetch('/api/acoustics/calculate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) return null;

    const json = await res.json();
    if (json.success && json.data) {
      return json.data as AcousticsResponse;
    }
    return null;
  } catch {
    return null;
  }
}
