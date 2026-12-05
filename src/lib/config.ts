/**
 * Council name and city can be changed without touching the screens.
 * Set COUNCIL_NAME or CITY_NAME in the environment before starting the app.
 */
export const config = {
  councilName: process.env.COUNCIL_NAME || "Lusaka City Council",
  cityName: process.env.CITY_NAME || "Lusaka",
  country: "Zambia",
};

export function rateLimitMax(): number {
  const parsed = Number(process.env.RATE_LIMIT_MAX || 8);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 8;
}

export function rateLimitWindowMs(): number {
  const parsed = Number(process.env.RATE_LIMIT_WINDOW_MS || 60 * 60 * 1000);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 60 * 60 * 1000;
}
