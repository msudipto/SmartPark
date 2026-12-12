import { useCallback, useEffect, useState } from 'react';
import { Alert, Linking } from 'react-native';

export const apiUrl = process.env.EXPO_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
export const armory = { latitude: 42.02962944614904, longitude: -93.65165725516594 };

export async function openArmoryMap() {
  const query = armory.latitude + ',' + armory.longitude;
  try {
    await Linking.openURL('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query));
  } catch {
    Alert.alert('Unable to open Maps', 'Search for The Armory in Ames, Iowa.');
  }
}

export async function request(path, options) {
  if (!apiUrl?.startsWith('https://')) throw new Error('A secure API URL is required.');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(apiUrl + path, { ...options, signal: controller.signal });
    if (!response.ok) throw new Error('SmartPark request failed.');
    return { data: await response.json(), sample: response.headers.get('X-SmartPark-Data') === 'sample' };
  } finally {
    clearTimeout(timer);
  }
}

function isAvailable(spot) {
  if (spot.is_reserved === 1 || spot.is_reserved === true) return false;
  if (spot.available != null) return spot.available === 1 || spot.available === true;
  if (spot.is_occupied != null) return spot.is_occupied === 0 || spot.is_occupied === false;
  throw new Error('Unknown spot status.');
}

export function useAvailability() {
  const [status, setStatus] = useState(apiUrl ? 'Checking availability…' : 'Sample availability: 5 spots');
  const [refresh, setRefresh] = useState(0);
  const reload = useCallback(() => setRefresh(value => value + 1), []);
  useEffect(() => {
    if (!apiUrl) return;
    let active = true;
    setStatus('Checking availability…');
    request('/getSpots').then(({ data, sample }) => {
      const count = data.filter(isAvailable).length;
      const label = sample ? 'Sample availability' : 'Available spots';
      if (active) setStatus(`${label}: ${count}`);
    }).catch(() => {
      if (active) setStatus('Availability unavailable');
    });
    return () => { active = false; };
  }, [refresh]);
  return { status, reload };
}
