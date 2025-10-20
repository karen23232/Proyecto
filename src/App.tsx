import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import Simulador from './pages/Simulador';
import Blog from './pages/Blog';
import Dashboard from './pages/Dashboard';
import Experto from './pages/Experto';
import Medio from './pages/Medio';
import Principiante from './pages/Principiante';

const App: React.FC = () => {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/simulador" element={<Simulador />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/experto" element={<Experto />} />
        <Route path="/medio" element={<Medio />} />
        <Route path="/principiante" element={<Principiante />} />
      </Routes>
    </Router>
  );
};

export default App;