import { BrowserRouter, Routes, Route } from 'react-router-dom'

import Lancement from './pages/lancement/Lancement';
import Dashboard from './components/Dashboard';

function App() {
  
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Lancement />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;