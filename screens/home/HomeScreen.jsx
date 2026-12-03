import { View } from 'react-native';
import { homeStyles as styles } from '../../styles/components.js';

import GuestHome from '../../components/GuestHome.jsx';
import LoggedInHome from '../../components/LoggedInHome.jsx';

export default function HomeScreen() {
    return (
        <View style={styles.container}>
            <GuestHome />
        </View>
    );
}