import { Tabs } from 'expo-router/tabs';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavBar, TABS, type Tab } from '../../components';
import { color, space } from '../../theme';

/**
 * Panel: 4 sekme, altta Mor Sis NavBar (Figma "Alt menü").
 * Sekme değişince içerik gidilen yöne doğru çok az kayarak değişir ("shift"); sarı pill NavBar'da yayla kayar.
 */
const ROUTES: Record<Tab, string> = { Harita: 'harita', Kişilik: 'kisilik', Uyum: 'uyum', Döngüler: 'donguler' };

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: color.bg },
        animation: 'shift',
        // Sürüm bu alanı desteklemiyorsa (TypeScript hata verirse) bu satırı sil; 'shift' tek başına da çalışır.
        transitionSpec: { animation: 'spring', config: { stiffness: 320, damping: 30, mass: 1 } },
      }}
      tabBar={({ state, navigateToTab }) => {
        const activeName = state.routes[state.index].name;
        const active = TABS.find((t) => ROUTES[t] === activeName) ?? 'Harita';
        return (
          <View pointerEvents="box-none" style={[styles.wrap, { bottom: Math.max(insets.bottom - 6, space.l) }]}>
            <NavBar active={active} onChange={(t) => {
                const route = state.routes.find((r) => r.name === ROUTES[t]);
                if (route) navigateToTab(route.key);
              }} />
          </View>
        );
      }}
    >
      <Tabs.Screen name="harita" />
      <Tabs.Screen name="kisilik" />
      <Tabs.Screen name="uyum" />
      <Tabs.Screen name="donguler" />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: space.screenX, right: space.screenX },
});
