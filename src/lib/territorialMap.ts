export interface SiteMapRecord {
  id: string; title: string; status: string;
  address: string | null; city: string | null; province: string | null; region: string | null;
  latitude: number | null; longitude: number | null;
}
export function storedCoordinates(latitude?: number | null, longitude?: number | null) {
  if (latitude == null || longitude == null || !Number.isFinite(latitude) || !Number.isFinite(longitude)
    || Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { lat: latitude, lng: longitude };
}
export function siteMapItems(sites: SiteMapRecord[]) {
  return sites.map(s => ({ id: s.id, type: 'cantiere' as const, name: s.title,
    address: s.address, city: s.city, province: s.province, region: s.region,
    coords: storedCoordinates(s.latitude, s.longitude), extra: s.status }));
}

export function municipalityName(city: string) {
  return city.split(/\s+localit[aà](?:['’])?\s*/i)[0]!.trim();
}
