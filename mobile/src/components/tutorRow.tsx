import { View } from 'react-native';
import { Text } from '@/components/ui/text';

type Props = {
    firstname: string;
    lastname: string;
    competences: {id: number; title: string[] }
};

export function TutorRow(){
    return(
        <View>
            <Text>Tutorer på Vagt</Text>
            <View>
                <Text>Alma</Text>
                <Text>Noah</Text>
            </View>
        </View>
        )
    }