import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import { SplashScreen } from './components/SplashScreen';
import './index.css';

registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <>
    <SplashScreen />
    <App />
  </>,
);
