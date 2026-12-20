import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

function resolveLocalUrl(rawUrl: string): string {
  if (Platform.OS === 'web') return rawUrl;
  const hostUri =
    Constants.expoConfig?.hostUri ||
    (Constants as unknown as { manifest2?: { extra?: { expoClient?: { hostUri?: string } } } })
      .manifest2?.extra?.expoClient?.hostUri;
  const lanHost = hostUri?.split(':')[0];
  if (!lanHost) return rawUrl;
  return rawUrl.replace(/\/\/(localhost|127\.0\.0\.1)(?=[:/]|$)/, `//${lanHost}`);
}

export const API_BASE = resolveLocalUrl(
  process.env.EXPO_PUBLIC_API_URL || 'http://localhost:4000/api'
);

export const SOCKET_BASE = resolveLocalUrl(
  process.env.EXPO_PUBLIC_SOCKET_URL || 'http://localhost:4000'
);

// Pre-warm the Render free-tier server as soon as the app loads
export function warmUpApi() {
  fetch(`${API_BASE}/health`).catch(() => {});
}
warmUpApi();

const TOKEN_KEY = 'nexora_access_token';
const REFRESH_KEY = 'nexora_refresh_token';

export async function getStoredTokens() {
  const [accessToken, refreshToken] = await Promise.all([
    AsyncStorage.getItem(TOKEN_KEY),
    AsyncStorage.getItem(REFRESH_KEY),
  ]);
  return { accessToken, refreshToken };
}

export async function storeTokens(accessToken: string, refreshToken: string) {
  await Promise.all([
    AsyncStorage.setItem(TOKEN_KEY, accessToken),
    AsyncStorage.setItem(REFRESH_KEY, refreshToken),
  ]);
}

export async function clearTokens() {
  await Promise.all([
    AsyncStorage.removeItem(TOKEN_KEY),
    AsyncStorage.removeItem(REFRESH_KEY),
  ]);
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function tryRefreshToken(): Promise<string | null> {
  const refreshToken = await AsyncStorage.getItem(REFRESH_KEY);
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.accessToken && data.refreshToken) {
      await storeTokens(data.accessToken, data.refreshToken);
      return data.accessToken as string;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retryOn401 = true
): Promise<T> {
  const accessToken = await AsyncStorage.getItem(TOKEN_KEY);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (accessToken) {
    headers.Authorization = `Bearer ${accessToken}`;
  }

  let response: Response | null = null;
  const maxAttempts = 3;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers,
      });
      if ((res.status === 502 || res.status === 503) && attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 4000));
        continue;
      }
      response = res;
      break;
    } catch {
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 4000));
        continue;
      }
      throw new ApiError(
        `Server is waking up — please wait 30 seconds and try again. (The free-tier API spins down after inactivity.)`,
        0
      );
    }
  }

  if (!response) {
    throw new ApiError(
      `Server is waking up — please wait 30 seconds and try again. (The free-tier API spins down after inactivity.)`,
      0
    );
  }

  if (response.status === 401 && retryOn401) {
    const newToken = await tryRefreshToken();
    if (newToken) {
      return apiRequest<T>(path, options, false);
    }
  }

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    // 502 = Render free tier waking up
    if (response.status === 502 || response.status === 503) {
      throw new ApiError(
        'Server is starting up — please wait 30 seconds and try again.',
        response.status
      );
    }
    throw new ApiError(
      data?.error || `Request failed (${response.status})`,
      response.status
    );
  }

  return data as T;
}
