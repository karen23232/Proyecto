import React from 'react';
  import 'bootstrap/dist/css/bootstrap.min.css';
  import '../styles/styles.css';

  const Medio: React.FC = () => {
    return (
      <div className="bg-light d-flex flex-column min-vh-100">
        {/* Navbar */}
        <nav className="navbar navbar-dark bg-dark px-3">
          <div className="container-fluid d-flex justify-content-between align-items-center">
            <span className="navbar-brand h1 mb-0">💰 FinanzasApp - Nivel Medio</span>
            <a href="/dashboard" className="btn btn-outline-light btn-sm">⬅ Volver al Dashboard</a>
          </div>
        </nav>

        {/* Contenido principal */}
        <main className="container text-center mt-5 flex-grow-1 fade-in">
          <h1 className="mb-4">Nivel: Intermedio 📈</h1>
          <p className="lead">Aprenderás a optimizar tus finanzas, controlar gastos y generar ahorros inteligentes.</p>

          <div className="card shadow p-4 mt-4">
            <h4>📌 Estrategias Financieras</h4>
            <p>
              💡 Distribuye tu dinero con la <strong>regla 50/30/20</strong>: 50% necesidades, 30% deseos, 20% ahorro.<br /><br />
              🏦 Crea un <strong>fondo de emergencias</strong> que cubra al menos 3 meses de gastos.<br /><br />
              📊 Empieza a invertir en <strong>instrumentos básicos</strong> como CDT o fondos de inversión colectiva.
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

  export default Medio;