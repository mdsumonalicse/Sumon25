import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sinhahatbari.app',
  appName: 'Smart Ecomarce',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;