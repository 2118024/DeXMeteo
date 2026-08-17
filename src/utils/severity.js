export const SEVERITY = {
  MINOR: 'minor',
  MODERATE: 'moderate',
  SEVERE: 'severe',
  CRITICAL: 'critical'
};

export const SEVERITY_COLOR = {
  [SEVERITY.MINOR]: '#3ba7ff',
  [SEVERITY.MODERATE]: '#ffb020',
  [SEVERITY.SEVERE]: '#ff6b35',
  [SEVERITY.CRITICAL]: '#ff3b3b'
};

export const SEVERITY_LABEL = {
  [SEVERITY.MINOR]: 'Minor',
  [SEVERITY.MODERATE]: 'Moderate',
  [SEVERITY.SEVERE]: 'Severe',
  [SEVERITY.CRITICAL]: 'Critical'
};

export const SEVERITY_RADIUS = {
  [SEVERITY.MINOR]: 6,
  [SEVERITY.MODERATE]: 8,
  [SEVERITY.SEVERE]: 11,
  [SEVERITY.CRITICAL]: 14
};

export function magnitudeToSeverity(mag) {
  const num = parseFloat(mag);
  if (isNaN(num)) return SEVERITY.MINOR;
  if (num >= 6.0) return SEVERITY.CRITICAL;
  if (num >= 5.0) return SEVERITY.SEVERE;
  if (num >= 4.0) return SEVERITY.MODERATE;
  return SEVERITY.MINOR;
}

export function temperatureToSeverity(tempC) {
  const num = parseFloat(tempC);
  if (isNaN(num)) return SEVERITY.MINOR;
  if (num >= 45 || num <= -25) return SEVERITY.CRITICAL;
  if (num >= 40 || num <= -15) return SEVERITY.SEVERE;
  if (num >= 35 || num <= -5) return SEVERITY.MODERATE;
  return SEVERITY.MINOR;
}