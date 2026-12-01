import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import AppHeaderComponent from './components/AppHeader';
import RootNavigation from './navigation/RootNavigation';
import Providers from './providers/authProveders'


export default function App() {

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <Providers.AuthenticatedProvider>
          <NavigationContainer>
            <AppHeaderComponent />
            < RootNavigation  />
          </NavigationContainer >
        </ Providers.AuthenticatedProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
