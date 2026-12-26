import { View } from 'react-native';
import { Text } from '@/components/ui/text';


type Props = {
    time: string;
    room: string | null;
    }

export function OnDutyCard({time, room}: Props){
    return(
        <View className="flex-row items-center rounded-lg bg-secondary p-space-lg">
            <View className="flex-1 gap-space-xs">
                <Text variant="h3" tone="on-primary">Åbent nu</Text>
                <Text tone="on-primary">12:05</Text>
                <Text tone="on-primary"> GB A.332 </Text>
            </View>
        </View>
        );
    }