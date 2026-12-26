import Constants from 'expo-constants';
import { useEffect, useState } from 'react';

import { Card } from '@/components/ui/card';
import { Text } from '@/components/ui/text';

// Standard er den udrullede API (Hetzner + Neon).
// Til lokal backend (docker compose): sæt EXPO_PUBLIC_API_URL=local, så bruges Metros vært
// (hostUri) på port 3000. Det virker i emulator og på en fysisk enhed på samme wifi.
// 10.0.2.2 hang i Expo Go. Man kan også sætte en hel adresse, fx http://192.168.0.10:3000.
const PROD_URL = 'https://api.swat-plus.dk';
const metroHost = Constants.expoConfig?.hostUri?.split(':')[0];
const override = process.env.EXPO_PUBLIC_API_URL;
const API_URL =
  override === 'local'
    ? `http://${metroHost ?? 'localhost'}:3000`
    : (override ?? PROD_URL);

type State = { kind: 'loading' } | { kind: 'ok'; database: string } | { kind: 'error'; message: string };

export function HealthStatus() {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    // Effekten kører to gange i dev (StrictMode): ignorér resultatet af det afbrudte kald.
    let cancelled = false;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 10000);

    fetch(`${API_URL}/health`, { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const body = await res.json();
        if (!cancelled) {
          setState({ kind: 'ok', database: body?.details?.database?.status ?? 'ukendt' });
        }
      })
      .catch((e: Error) => {
        if (!cancelled) setState({ kind: 'error', message: e.message });
      })
      .finally(() => clearTimeout(timeout));

    return () => {
      cancelled = true;
      clearTimeout(timeout);
      controller.abort();
    };
  }, []);

  return (
    <Card variant="subtle">
      <Text variant="body-sm" strong>
        Backend
      </Text>
      {state.kind === 'loading' && <Text variant="body-sm">Tjekker {API_URL} ...</Text>}
      {state.kind === 'ok' && (
        <Text variant="body-sm" tone="success">
          Forbundet til {API_URL}. Database: {state.database}
        </Text>
      )}
      {state.kind === 'error' && (
        <Text variant="body-sm" tone="danger">
          Ingen forbindelse til {API_URL} ({state.message})
        </Text>
      )}
    </Card>
  );
}
