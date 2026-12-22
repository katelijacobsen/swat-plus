import { HealthStatus } from '@/components/health-status';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

export default function HomeScreen() {
  return (
    <Screen scroll>
      <Text variant="h2">Forside</Text>
      <HealthStatus />
    </Screen>
  );
}
