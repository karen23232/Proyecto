import React from 'react';
  import 'bootstrap/dist/css/bootstrap.min.css';
  import '../styles/styles.css';

  const Experto: React.FC = () => {
    return (
      <div className="bg-light d-flex flex-column min-vh-100">
        {/* Navbar */}
        <nav className="navbar navbar-dark bg-dark px-3">
          <div className="container-fluid d-flex justify-content-between align-items-center">
            <span className="navbar-brand h1 mb-0">💰 FinanzasApp - Nivel Experto</span>
            <a href="/dashboard" className="btn btn-outline-light btn-sm">⬅ Volver al Dashboard</a>
          </div>
        </nav>

        {/* Contenido principal */}
        <main className="container text-center mt-5 flex-grow-1 fade-in">
          <h1 className="mb-4">Nivel: Experto 🚀</h1>
          <p className="lead">En este nivel aprenderás estrategias de inversión avanzadas y cómo alcanzar la libertad financiera.</p>

          <div className="card shadow p-4 mt-4">
            <h4>💼 Estrategias Avanzadas</h4>
            <p>
              📈 Diversifica tu <strong>portafolio de inversión</strong> con diferentes activos.<br /><br />
              🏠 Explora <strong>bienes raíces, bolsa y criptomonedas</strong> como fuentes de rentabilidad.<br /><br />
              💡 Aprende sobre el movimiento <strong>FIRE (Financial Independence, Retire Early)</strong> y cómo aplicarlo.<br /><br />
              🔍 Evalúa el riesgo y rendimiento antes de cada decisión financiera importante.
            </p>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-dark text-white text-center py-3">
          © 2025 Simulador de Gastos y Ahorros | Desarrollado por tu equipo de FinanzasApp 💼
        </footer>
      </div>
    );
  };

  export default Experto;