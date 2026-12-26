import { HealthStatus } from '@/components/health-status';
import { Screen } from '@/components/ui/screen';
import { Text, View } from '@/components/ui/text';
import {OnDutyCard} from '@/components/onDutyCard';
import {TutorRow} from '@/components/tutorRow'
export default function HomeScreen() {
  return (
    <Screen scroll>
      <Text variant="h2">Forside</Text>
      <OnDutyCard/>
      <TutorRow/>
      <HealthStatus />
    </Screen>
  );
}
