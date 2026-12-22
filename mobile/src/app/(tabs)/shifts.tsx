import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Screen } from '@/components/ui/screen';
import { Text } from '@/components/ui/text';

export default function ShiftsScreen() {
  return (
    <Screen scroll>
      <Text variant="h2">Vagtplan</Text>
      <Card>
        <Text variant="body-sm" tone="muted">
          Ingen vagter endnu
        </Text>
        <Button label="Primær knap" />
        <Button label="Outline" variant="outline" size="sm" />
        <Button label="Deaktiveret" disabled />
      </Card>
    </Screen>
  );
}
