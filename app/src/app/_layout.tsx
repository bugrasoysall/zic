import {
  Archivo_400Regular,
  Archivo_500Medium,
  Archivo_600SemiBold,
  Archivo_700Bold,
  Archivo_700Bold_Italic,
  Archivo_800ExtraBold_Italic,
  Archivo_900Black_Italic,
  useFonts,
} from '@expo-google-fonts/archivo';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Platform, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ArkaSahne } from '../components/ArkaSahne';
import { color } from '../theme';

/**
 * Sayfa geçişleri: iOS'un kendi itme hareketi (yeni sayfa sağdan gelir, eski sayfa geri çekilip kararır).
 * Kenardan değil ekranın her yerinden sağa kaydırarak geri dönülebilir.
 * Açılış, karşılama, hesaplanıyor ve panel arası geçişler yumuşak solma.
 */
export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Archivo_400Regular,
    Archivo_500Medium,
    Archivo_600SemiBold,
    Archivo_700Bold,
    Archivo_700Bold_Italic,
    Archivo_800ExtraBold_Italic,
    Archivo_900Black_Italic,
  });

  // Fontlar gelene kadar boş mor ekran (yanlış fontla bir an görünmesin).
  if (!fontsLoaded) return <View style={{ flex: 1, backgroundColor: color.bg }} />;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: color.bgDeep }}>
      <SafeAreaProvider>
        <StatusBar style="light" />
        <ArkaSahne>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: color.bg },
              animation: Platform.OS === 'ios' ? 'default' : 'ios_from_right',
              gestureEnabled: true,
              fullScreenGestureEnabled: true,
              animationMatchesGesture: true,
            }}
          >
            <Stack.Screen name="index" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="karsilama" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="hesaplaniyor" options={{ animation: 'fade', gestureEnabled: false }} />
            <Stack.Screen name="(tabs)" options={{ animation: 'fade', gestureEnabled: false }} />
          </Stack>
        </ArkaSahne>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
