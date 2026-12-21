import AsyncStorage from '@react-native-async-storage/async-storage';
import type { RawTournament } from '../utils/schedule';

// To use a local backend, put EXPO_PUBLIC_API_URL in .env.local (see README)
const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'https://rltournamentapi.onrender.com/api';

// Render's free tier can take about a minute to wake up
const TIMEOUT_MS = 75_000;
const CACHE_KEY = 'schedule-v1';

export type ScheduleResponse = {
  tournaments: RawTournament[];
  last_updated: string | null;
  scannedAt?: string | null;
};

function isSchedule(value: unknown): value is ScheduleResponse {
  return typeof value === 'object' && value !== null
    && Array.isArray((value as ScheduleResponse).tournaments);
}

export async function fetchSchedule(): Promise<ScheduleResponse> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    // "today" returns the whole latest scan: about the next 24 hours
    const response = await fetch(`${API_URL}/tournaments/today`, { signal: controller.signal });
    if (!response.ok) throw new Error(`Server error (HTTP ${response.status})`);
    const data: unknown = await response.json();
    if (!isSchedule(data)) throw new Error('Unexpected response from the server');
    return data;
  } catch (error) {
    if (controller.signal.aborted) throw new Error('The server took too long to answer');
    // fetch() reports every network failure as a TypeError
    if (error instanceof TypeError) throw new Error('Check your internet connection');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function loadCachedSchedule(): Promise<ScheduleResponse | null> {
  try {
    const data: unknown = JSON.parse((await AsyncStorage.getItem(CACHE_KEY)) ?? 'null');
    return isSchedule(data) ? data : null;
  } catch {
    return null; // a broken cache only costs us offline mode
  }
}

export async function cacheSchedule(schedule: ScheduleResponse): Promise<void> {
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(schedule));
  } catch (error) {
    console.warn('Could not cache schedule', error);
  }
}
