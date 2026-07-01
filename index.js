import { registerRootComponent } from 'expo';
import App from './App';

// registerRootComponent calls AppRegistry.registerComponent('main', () => App);
// It also ensures that whether you load the app in Expo Go or in a native build,
// the environment is set up appropriately
try {
  registerRootComponent(App);
} catch (error) {
  console.error('Failed to register root component:', error);
  // If registration fails, the app won't start
  // This is a critical error that needs to be fixed
  throw error;
}
