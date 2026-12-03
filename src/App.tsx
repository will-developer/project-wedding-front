import { GuestWeddingExperience } from './app/GuestWeddingExperience';
import { AdminAccessExperience } from './features/admin/AdminAccessExperience';

function App() {
  const { pathname } = window.location;
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    return <AdminAccessExperience />;
  }

  return <GuestWeddingExperience />;
}

export default App;
