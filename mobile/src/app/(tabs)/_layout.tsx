import { Tabs } from 'expo-router';

export default function TabsLayout() {
  return (
    <Tabs>
      <Tabs.Screen name="index" options={{ title: 'Forside' }} />
      <Tabs.Screen name="shifts" options={{ title: 'Vagtplan' }} />
      <Tabs.Screen name="queue" options={{ title: 'Min kø' }} />
    </Tabs>
  );
}
