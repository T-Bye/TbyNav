import SimpleAdminGate from '../shared/auth/SimpleAdminGate';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { enforceKnownRoute } from '../shared/lib/routeGuard';

enforceKnownRoute();

createRoot(document.getElementById('root')!).render(
  <SimpleAdminGate>
    <App />
  </SimpleAdminGate>
);
  
