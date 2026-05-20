import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { WorkoutsProvider } from './contexts/WorkoutsContext';
import Sidebar from './components/Sidebar';
import Home from './pages/Home';
import Treinos from './pages/Treinos';
import Perfil from './pages/Perfil';
import './index.css';

function App() {
  return (
    <AuthProvider>
      <WorkoutsProvider>
        <Router>
          <div className="app-layout">
            <Sidebar />
            <main className="main-content">
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/treinos" element={<Treinos />} />
                <Route path="/perfil" element={<Perfil />} />
              </Routes>
            </main>
          </div>
        </Router>
      </WorkoutsProvider>
    </AuthProvider>
  );
}

export default App;
