/**
 * Constituencies used to group reports for Lusaka City Council.
 *
 * These seven names are real Lusaka parliamentary constituencies.
 * The centre points are approximate, so a report is filed under the nearest
 * one. Neighbourhoods in the demo (Kabulonga, Chilenje, Ngombe, and so on)
 * are landmarks only.
 *
 * Ward boundaries change and some neighbourhoods sit near a border.
 * Confirm the ward list with Lusaka City Council before a real pilot.
 * Another city can replace this list.
 */
export type Constituency = {
  name: string;
  lat: number;
  lng: number;
};

export const constituencies: Constituency[] = [
  { name: "Chawama", lat: -15.492, lng: 28.308 },
  { name: "Kabwata", lat: -15.436, lng: 28.299 },
  { name: "Kanyama", lat: -15.462, lng: 28.247 },
  { name: "Lusaka Central", lat: -15.4167, lng: 28.2833 },
  { name: "Mandevu", lat: -15.362, lng: 28.292 },
  { name: "Matero", lat: -15.373, lng: 28.262 },
  { name: "Munali", lat: -15.4, lng: 28.345 },
];

/** Greater Lusaka. Pins outside this box are rejected. */
export const cityBounds = {
  south: -15.56,
  north: -15.3,
  west: 28.18,
  east: 28.46,
};

export const cityCenter = {
  lat: -15.4167,
  lng: 28.2833,
};

export function inCity(lat: number, lng: number): boolean {
  return (
    lat >= cityBounds.south &&
    lat <= cityBounds.north &&
    lng >= cityBounds.west &&
    lng <= cityBounds.east
  );
}

function distanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const earth = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return 2 * earth * Math.asin(Math.sqrt(a));
}

export function areaFor(lat: number, lng: number): string {
  let best = constituencies[0];
  let bestKm = Number.POSITIVE_INFINITY;
  for (const area of constituencies) {
    const km = distanceKm(lat, lng, area.lat, area.lng);
    if (km < bestKm) {
      best = area;
      bestKm = km;
    }
  }
  return best.name;
}

/** A point a few hundred metres from a constituency centre, for sample data. */
export function demoPoint(areaName: string, salt: number): { lat: number; lng: number } {
  const area = constituencies.find((item) => item.name === areaName);
  if (!area) {
    throw new Error(`Unknown constituency: ${areaName}`);
  }
  return {
    lat: Number((area.lat + Math.cos(salt) * 0.005).toFixed(6)),
    lng: Number((area.lng + Math.sin(salt) * 0.005).toFixed(6)),
  };
}

export function isConstituency(name: string): boolean {
  return constituencies.some((area) => area.name === name);
}
