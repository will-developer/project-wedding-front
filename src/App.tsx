import { GuestWeddingExperience } from './app/GuestWeddingExperience';
import { AdminAccessExperience } from './features/admin/AdminAccessExperience';

function App() {
  if (window.location.pathname.replace(/\/+$/, '') === '/admin') {
    return <AdminAccessExperience />;
  }

  return <GuestWeddingExperience />;
}

export default App;
