import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.angusfisher.feedthejars',
  appName: 'Feed the Jars',
  webDir: 'dist-ios',
  ios: {
    // The felt, so nothing flashes white before the game draws.
    backgroundColor: '#0e3b2c',
    contentInset: 'never', // the game handles the notch itself, with env(safe-area-inset-*)
  },
  plugins: {
    // Every theme is dark, so the clock and battery are always light.
    SystemBars: { style: 'DARK' },
  },
};

export default config;
