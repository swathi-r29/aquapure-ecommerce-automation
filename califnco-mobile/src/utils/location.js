import * as Location from 'expo-location';

const OSM_HEADERS = {
  'User-Agent': 'CalifncoAquaPureApp/1.0',
  Accept: 'application/json'
};

function formatOsmResult(item) {
  const addr = item.address || {};
  const lineParts = [
    addr.house_number,
    addr.road,
    addr.suburb || addr.neighbourhood || addr.residential
  ].filter(Boolean);

  const city =
    addr.city || addr.town || addr.village || addr.state_district || addr.state || '';
  const postcode = addr.postcode || '';
  const cityPin = [city, postcode].filter(Boolean).join(', ');
  const line = lineParts.join(', ') || item.display_name?.split(',').slice(0, 2).join(', ') || '';

  return {
    id: String(item.place_id || Date.now()),
    line,
    cityPin: cityPin || 'India',
    shortLocation: cityPin || line || 'Current Location',
    displayName: item.display_name || `${line}, ${cityPin}`,
    lat: Number(item.lat),
    lon: Number(item.lon)
  };
}

export async function getCurrentOsmAddress() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Location permission denied. Please allow location access.');
  }

  const pos = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced
  });
  const { latitude, longitude } = pos.coords;

  const url = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`;
  const res = await fetch(url, {
    headers: OSM_HEADERS,
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) {
    throw new Error(`OpenStreetMap lookup failed (${res.status})`);
  }
  const data = await res.json();
  return formatOsmResult(data);
}

export async function searchOsmPlaces(query) {
  const q = (query || '').trim();
  if (q.length < 3) return [];

  const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=in&addressdetails=1&limit=5&q=${encodeURIComponent(
    q
  )}`;
  const res = await fetch(url, {
    headers: OSM_HEADERS,
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) return [];
  const data = await res.json();
  return Array.isArray(data) ? data.map(formatOsmResult) : [];
}
