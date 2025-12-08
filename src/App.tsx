import { AppProvider } from './lib/AppContext';
import { ToastProvider } from './lib/ToastContext';
import { Admin } from './pages/Admin';

function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <Admin />
      </ToastProvider>
    </AppProvider>
  );
}

export default App;
