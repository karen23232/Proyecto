import React, { useEffect, useRef } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/styles.css';

const Blog: React.FC = () => {
  const toggleButtons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    toggleButtons.current.forEach((btn, index) => {
      if (btn) {
        const collapse = document.getElementById(`extra${index + 1}`) as HTMLElement | null;
        if (collapse) {
          collapse.addEventListener('show.bs.collapse', () => {
            btn.textContent = 'Leer menos';
          });
          collapse.addEventListener('hide.bs.collapse', () => {
            btn.textContent = 'Leer más';
          });
        }
      }
    });

    // Limpieza de eventos
    return () => {
      toggleButtons.current.forEach((btn, index) => {
        const collapse = document.getElementById(`extra${index + 1}`) as HTMLElement | null;
        if (collapse) {
          collapse.removeEventListener('show.bs.collapse', () => {});
          collapse.removeEventListener('hide.bs.collapse', () => {});
        }
      });
    };
  }, []);

  return (
    <div className="bg-light d-flex flex-column min-vh-100">
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-dark">
        <div className="container-fluid d-flex justify-content-between align-items-center">
          <span className="navbar-brand mb-0 h1">💰 FinanzasApp - Blog</span>
          <a href="/dashboard" className="btn btn-outline-light btn-sm">⬅ Volver al Dashboard</a>
        </div>
      </nav>

      {/* Contenido del Blog */}
      <main className="container mt-5 flex-grow-1">
        <h1 className="text-center mb-4">📝 Blog de Tips Financieros</h1>
        <p className="text-center text-muted">Consejos prácticos para mejorar tu vida financiera</p>

        <div id="blogAccordion" className="row mt-4">
          {/* Post 1 */}
          <div className="col-md-4 mb-4">
            <div className="card shadow h-100">
              <div className="card-body">
                <h5 className="card-title">💡 Cómo hacer tu primer presupuesto</h5>
                <p className="card-text">Aprende a organizar tus ingresos y gastos para tener un mayor control de tu dinero.</p>

                <div id="extra1" className="collapse" data-bs-parent="#blogAccordion">
                  <p className="mt-3 mb-0 text-muted">
                    Un buen presupuesto te ayuda a identificar gastos innecesarios, planificar tus metas financieras y evitar deudas.
                    Empieza registrando todos tus ingresos, luego clasifica tus gastos fijos y variables.
                  </p>
                </div>

                <div className="d-grid mt-3">
                  <button
                    className="btn btn-dark btn-toggle"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#extra1"
                    aria-expanded="false"
                    aria-controls="extra1"
                    ref={(el) => (toggleButtons.current[0] = el)}
                  >
                    Leer más
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Post 2 */}
          <div className="col-md-4 mb-4">
            <div className="card shadow h-100">
              <div className="card-body">
                <h5 className="card-title">📊 Regla 50/30/20</h5>
                <p className="card-text">Descubre cómo distribuir tus ingresos de forma inteligente entre gastos, ahorro e inversión.</p>

                <div id="extra2" className="collapse" data-bs-parent="#blogAccordion">
                  <p className="mt-3 mb-0 text-muted">
                    La regla 50/30/20 propone destinar el 50% de tus ingresos a necesidades, el 30% a deseos y el 20% al ahorro.
                    Esta técnica te permite equilibrar tus finanzas y construir un fondo de emergencia sólido.
                  </p>
                </div>

                <div className="d-grid mt-3">
                  <button
                    className="btn btn-dark btn-toggle"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#extra2"
                    aria-expanded="false"
                    aria-controls="extra2"
                    ref={(el) => (toggleButtons.current[1] = el)}
                  >
                    Leer más
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Post 3 */}
          <div className="col-md-4 mb-4">
            <div className="card shadow h-100">
              <div className="card-body">
                <h5 className="card-title">🚀 Inversión para principiantes</h5>
                <p className="card-text">Empieza a dar tus primeros pasos en la inversión, garantizando de manera segura y responsable.</p>

                <div id="extra3" className="collapse" data-bs-parent="#blogAccordion">
                  <p className="mt-3 mb-0 text-muted">
                    Antes de invertir, define tus objetivos y tolerancia al riesgo. Empieza con productos sencillos como fondos indexados o cuentas de ahorro de alto rendimiento.
                    La constancia y la educación financiera son clave.
                  </p>
                </div>

                <div className="d-grid mt-3">
                  <button
                    className="btn btn-dark btn-toggle"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#extra3"
                    aria-expanded="false"
                    aria-controls="extra3"
                    ref={(el) => (toggleButtons.current[2] = el)}
                  >
                    Leer más
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-dark text-white text-center py-3">
        © 2025 FinanzasApp | Blog de Educación Financiera
      </footer>
    </div>
  );
};

export default Blog;