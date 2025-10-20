import React from 'react';
  import 'bootstrap/dist/css/bootstrap.min.css';
  import '../styles/styles.css';

  const Dashboard: React.FC = () => {
    return (
      <div className="bg-light d-flex flex-column min-vh-100">
        {/* Navbar */}
        <nav className="navbar navbar-dark bg-dark">
          <div className="container-fluid d-flex justify-content-between align-items-center">
            <span className="navbar-brand mb-0 h1">💰 FinanzasApp - Panel</span>
            <div className="d-flex gap-2">
              {/* Dropdown Nivel */}
              <div className="dropdown">
                <button className="btn btn-outline-light dropdown-toggle" type="button" id="nivelDropdown" data-bs-toggle="dropdown" aria-expanded="false">
                  Escoge tu nivel de finanzas
                </button>
                <ul className="dropdown-menu dropdown-menu-end" aria-labelledby="nivelDropdown">
                  <li><a className="dropdown-item" href="/principiante">Principante</a></li>
                  <li><a className="dropdown-item" href="/medio">Medio</a></li>
                  <li><a className="dropdown-item" href="/experto">Experto</a></li>
                </ul>
              </div>

              {/* Botón Cerrar sesión */}
              <a href="/" className="btn btn-outline-light">Cerrar sesión</a>
            </div>
          </div>
        </nav>

        {/* Contenido principal */}
        <main className="container mt-5 text-center flex-grow-1">
          <h1 className="mb-4">Bienvenido a tu Panel de Finanzas 🎉</h1>
          <p className="lead">Aquí podrás acceder a tus simulaciones y consejos financieros.</p>

          <div className="row justify-content-center mt-5">
            {/* Card Simulador */}
            <div className="col-md-5 mb-4">
              <div className="card shadow-lg border-0 h-100">
                <div className="card-body">
                  <h4 className="card-title mb-3">📊 Simulador</h4>
                  <p className="card-text">Accede al simulador para calcular tus gastos y ahorros.</p>
                  <a href="/simulador" className="btn btn-primary">Ir al simulador</a>
                </div>
              </div>
            </div>

            {/* Card Tips */}
            <div className="col-md-5 mb-4">
              <div className="card shadow-lg border-0 h-100">
                <div className="card-body">
                  <h4 className="card-title mb-3">📝 Tips de ahorro</h4>
                  <p className="card-text">Lee consejos financieros para mejorar tu ahorro.</p>
                  <a href="/blog" className="btn btn-success">Ir al blog</a>
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* Footer */}
        <footer className="bg-dark text-white text-center py-3">
          © 2025 Simulador de Gastos y Ahorros
        </footer>
      </div>
    );
  };

  export default Dashboard;