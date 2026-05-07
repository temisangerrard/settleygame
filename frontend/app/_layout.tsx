import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts, Unbounded_500Medium, Unbounded_700Bold } from '@expo-google-fonts/unbounded';
import { IBMPlexMono_400Regular, IBMPlexMono_700Bold } from '@expo-google-fonts/ibm-plex-mono';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from '../lib/auth';
import { COLORS } from '../lib/theme';

export default function RootLayout() {
  // Kick off font loading but DON'T block the UI. Components have system-font fallbacks.
  useFonts({ Unbounded_500Medium, Unbounded_700Bold, IBMPlexMono_400Regular, IBMPlexMono_700Bold });

  return (
    <SafeAreaProvider>
      <AuthProvider>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: COLORS.bgApp },
          }}
        >
          <Stack.Screen name="index" />
        </Stack>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
