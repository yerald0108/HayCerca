// Supabase necesita este complemento de URL en React Native; debe cargarse antes que nada.
import 'react-native-url-polyfill/auto';

import { registerRootComponent } from 'expo';

import { App } from './src/app';

registerRootComponent(App);
