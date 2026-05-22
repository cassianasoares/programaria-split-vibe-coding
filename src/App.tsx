import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WorkoutsProvider } from './contexts/WorkoutsContext';
import Sidebar from './components/Sidebar';
import Home from './pages/Home/Home';
import Training from './pages/Training/Training';
import Perfil from './pages/Perfil/Perfil';
import './index.css';

function App() {
  return (
    <Router>
      <AuthProvider>
        <WorkoutsProvider>
          <div className="app-layout">
            <Sidebar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/Training" element={<Training />} />
                <Route path="/perfil" element={<Perfil />} />
              </Routes>
            </main>
          </div>
        </WorkoutsProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
