import { BrowserRouter, Route, Routes, useLocation } from 'react-router';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';

function AppRoutes() {
  const location = useLocation();

  return (
    <div key={location.pathname} className="route-transition min-h-[100svh]">
      <Routes location={location}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/auth" element={<Auth />} />
      </Routes>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
