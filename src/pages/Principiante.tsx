import React from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/styles.css';


const Principiante: React.FC = () => {
  return (
    <div className="bg-light d-flex flex-column min-vh-100">
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-dark px-3">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <span className="navbar-brand h1 mb-0">💰 FinanzasApp - Nivel Principante</span>
          <a href="/dashboard" className="btn btn-outline-light btn-sm">⬅ Volver al Dashboard</a>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="container text-center mt-5 flex-grow-1 fade-in">
        <h1 className="mb-4">Nivel: Principante 💡</h1>
        <p className="lead">Comienza tu camino hacia la educación financiera aprendiendo los conceptos básicos del manejo del dinero.</p>

        <div className="card shadow p-4 mt-4">
          <h4>📘 Fundamentos Financieros</h4>
          <p>
            🧾 Aprende a <strong>registrar tus ingresos y gastos</strong> mensuales.<br /><br />
            💳 Distingue entre <strong>gastos necesarios</strong> y <strong>gastos innecesarios</strong>.<br /><br />
            🎯 Establece <strong>metas de ahorro simples</strong> que puedas cumplir mes a mes.<br /><br />
            🏦 Conoce la importancia de tener una <strong>cuenta de ahorros</strong> y planificar tus finanzas personales.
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

export default Principiante;