import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

export default function QueueScreen() {
  return (
    <Screen>
      <Text variant="h2">Min kø</Text>
      <Card variant="subtle">
        <Text variant="body-sm" tone="muted">
          Du står ikke i nogen kø
        </Text>
      </Card>
    </Screen>
  );
}
