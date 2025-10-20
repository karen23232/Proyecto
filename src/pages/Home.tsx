import React, { useState, useRef } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/styles.css';

interface Moneda {
  simbolo: string;
  codigo: string;
  nombre: string;
  tasaCambio: number;
  formatearMonto(monto: number): string;
  convertirDesdeUSD(montoUSD: number): number;
  convertirAUSD(montoLocal: number): number;
}

const MonedaFactory = (simbolo: string, codigo: string, nombre: string, tasaCambio: number): Moneda => {
  return {
    simbolo,
    codigo,
    nombre,
    tasaCambio,
    formatearMonto(monto: number) {
      return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: this.codigo,
        minimumFractionDigits: 2
      }).format(monto);
    },
    convertirDesdeUSD(montoUSD: number) {
      return montoUSD * this.tasaCambio;
    },
    convertirAUSD(montoLocal: number) {
      return montoLocal / this.tasaCambio;
    }
  };
};

const factoryMonedas = {
  COP: MonedaFactory('$', 'COP', 'Peso Colombiano', 4000),
  USD: MonedaFactory('US$', 'USD', 'Dólar Estadounidense', 1),
  EUR: MonedaFactory('€', 'EUR', 'Euro', 0.85)
};

const Home: React.FC = () => {
  const sidebarRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLSpanElement>(null);

  const toggleSidebar = () => {
    if (sidebarRef.current) sidebarRef.current.classList.toggle('active');
  };

  const handleLinkClick = () => {
    if (sidebarRef.current) sidebarRef.current.classList.remove('active');
  };

  const handleFormRegistroSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cedula = (document.getElementById('nuevaCedula') as HTMLInputElement).value;
    const nombre = (document.getElementById('nuevoUsuario') as HTMLInputElement).value;
    const correo = (document.getElementById('nuevoEmail') as HTMLInputElement).value;
    const contrasena = (document.getElementById('nuevaClave') as HTMLInputElement).value;

    if (!cedula || !nombre || !correo || !contrasena) {
      alert('❌ Por favor completa todos los campos');
      return;
    }

    if (cedula.length < 6) {
      alert('❌ La cédula debe tener al menos 6 dígitos');
      return;
    }

    if (contrasena.length < 4) {
      alert('❌ La contraseña debe tener al menos 4 caracteres');
      return;
    }

    const btnRegistrar = document.getElementById('btnRegistrar');
    if (btnRegistrar) {
      const textoOriginal = btnRegistrar.textContent;
      btnRegistrar.textContent = 'Registrando...';
      btnRegistrar.setAttribute('disabled', 'true');

      try {
        const res = await fetch('/api/registrar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ cedula, nombre, correo, contrasena })
        });
        const data = await res.json();

        if (data.success) {
          alert('✅ Usuario registrado con éxito: ' + data.mensaje);
          (document.getElementById('formRegistro') as HTMLFormElement).reset();
          const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('registro'));
          if (modal) modal.hide();
        } else {
          alert('❌ Error: ' + data.error);
        }
      } catch (err) {
        console.error('Error completo:', err);
        alert('⚠️ Error de conexión. Verifica que el servidor esté funcionando.');
      } finally {
        if (btnRegistrar) {
          btnRegistrar.textContent = textoOriginal;
          btnRegistrar.removeAttribute('disabled');
        }
      }
    }
  };

  const handleFormLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const correo = (document.getElementById('loginEmail') as HTMLInputElement).value;
    const contrasena = (document.getElementById('loginPass') as HTMLInputElement).value;

    if (!correo || !contrasena) {
      alert('❌ Por favor completa todos los campos');
      return;
    }

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo, contrasena })
      });
      const data = await res.json();

      if (data.success) {
        alert('✅ Bienvenido ' + data.user.nombre);
        (document.getElementById('formLogin') as HTMLFormElement).reset();
        const modal = (window as any).bootstrap.Modal.getInstance(document.getElementById('login'));
        if (modal) modal.hide();
        window.location.href = '/dashboard';
      } else {
        alert('❌ ' + data.error);
      }
    } catch (err) {
      console.error('Error completo:', err);
      alert('⚠️ Error de conexión. Verifica que el servidor esté funcionando.');
      if (correo === 'admin@demo.com' && contrasena === '12345') {
        alert('✅ Bienvenido (modo demo)');
        window.location.href = '/dashboard';
      }
    }
  };

  const handleBuscadorBlogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const filtro = (document.getElementById('inputBusqueda') as HTMLInputElement).value.toLowerCase();
    const cards = document.querySelectorAll('#blog .card');
    cards.forEach(card => {
      const texto = card.textContent.toLowerCase();
      (card.parentElement as HTMLElement).style.display = texto.includes(filtro) ? 'block' : 'none';
    });
  };

  return (
    <div>

<nav className="navbar navbar-dark bg-dark fixed-top">
  <div className="container-fluid">
    <div className="dropdown">
      <span
        className="navbar-brand mb-0 h1 dropdown-toggle"
        id="navbarDropdown"
        data-bs-toggle="dropdown"
        aria-expanded="false"
        style={{ cursor: 'pointer' }}
        onClick={toggleSidebar} // Mantén esta función si aún necesitas la barra lateral
      >
        💰 FinanzasApp
      </span>
      <ul className="dropdown-menu" aria-labelledby="navbarDropdown">
        <li><a className="dropdown-item" href="#dashboard" onClick={handleLinkClick}>Inicio</a></li>
        <li><a className="dropdown-item" href="#mision-vision" onClick={handleLinkClick}>Misión y Visión</a></li>
        <li><a className="dropdown-item" href="#como-funciona" onClick={handleLinkClick}>Cómo Funciona</a></li>
        <li><a className="dropdown-item" href="/simulador" onClick={handleLinkClick}>Simulador</a></li>
        <li><a className="dropdown-item" href="#videos" onClick={handleLinkClick}>Videos</a></li>
        <li><a className="dropdown-item" href="#blog" onClick={handleLinkClick}>Blog</a></li>
        <li><a className="dropdown-item" href="#comentarios" onClick={handleLinkClick}>Comentarios</a></li>
      </ul>
    </div>
    <div>
      <button className="btn btn-outline-light me-2" data-bs-toggle="modal" data-bs-target="#login">Login</button>
      <button className="btn btn-warning" data-bs-toggle="modal" data-bs-target="#registro">Registro</button>
    </div>
  </div>
</nav>



      {/* Barra lateral */}
      <div id="sidebar" ref={sidebarRef}>
        <a href="#dashboard" onClick={handleLinkClick}>Inicio</a>
        <a href="#mision-vision" onClick={handleLinkClick}>Misión y Visión</a>
        <a href="#como-funciona" onClick={handleLinkClick}>Cómo Funciona</a>
        <a href="/simulador" onClick={handleLinkClick}>Simulador</a>
        <a href="#videos" onClick={handleLinkClick}>Videos</a>
        <a href="#blog" onClick={handleLinkClick}>Blog</a>
        <a href="#comentarios" onClick={handleLinkClick}>Comentarios</a>
      </div>

      {/* Contenido */}
      <div className="content" style={{ marginTop: '70px' }}>
        <section id="dashboard" className="py-5 bg-light">
          <div className="container text-center">
            <h2 className="mb-4">FinanzasApp</h2>
            <p className="mb-5">Selecciona tu nivel financiero para personalizar tu experiencia y acceder a contenido adecuado a tus conocimientos:</p>
            <div className="d-flex justify-content-center gap-3 mt-4">
              <button className="btn btn-primary btn-lg px-5 py-3 shadow-lg" data-bs-toggle="modal" data-bs-target="#login">
                Nivel: Principante 💡
              </button>
              <button className="btn btn-primary btn-lg px-5 py-3 shadow-lg" data-bs-toggle="modal" data-bs-target="#login">
                Nivel: Intermedio 💡
              </button>
              <button className="btn btn-primary btn-lg px-5 py-3 shadow-lg" data-bs-toggle="modal" data-bs-target="#login">
                Nivel: Experto 💡
              </button>
            </div>
          </div>
        </section>

        <section id="mision-vision" className="py-5">
          <div className="container text-center">
            <h2 className="mb-4">Nuestra Misión y Visión</h2>
            <p><strong>Misión:</strong> Ayudarte a tener un mejor control de tus ingresos y gastos.</p>
            <p><strong>Visión:</strong> Convertirnos en la plataforma líder en educación financiera para jóvenes y adultos.</p>
          </div>
        </section>

        <section id="como-funciona" className="py-5 bg-light">
          <div className="container">
            <h2 className="text-center mb-5">Cómo Funciona</h2>
            <div className="row text-center">
              <div className="col-md-4">
                <div className="info-box p-4">
                  <h5>Ingresa tus datos</h5>
                  <p>Escribe tus ingresos y gastos mensuales.</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="info-box p-4">
                  <h5>Calcula</h5>
                  <p>Obtén cuánto puedes ahorrar y en cuánto tiempo cumplirás tu meta.</p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="info-box p-4">
                  <h5>Planifica</h5>
                  <p>Organiza tus finanzas con base en los resultados.</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="mt-5">
          <div className="row">
            <div className="col-md-4">
              <img
                src="https://www.misfinanzasparainvertir.com/wp-content/uploads/2024/09/Como-convertir-su-ahorro-en-una-inversion.-La-clave-esta-en-construir-un-presupuesto-detallado.webp"
                className="img-fluid rounded mb-3 galeria-img"
                alt="Imagen 1"
                data-bs-toggle="modal"
                data-bs-target="#login"
              />
            </div>
            <div className="col-md-4">
              <img
                src="https://www.portafolio.co/files/article_new_multimedia/uploads/2024/02/13/65cb8e130006b.jpeg"
                className="img-fluid rounded mb-3 galeria-img"
                alt="Imagen 2"
                data-bs-toggle="modal"
                data-bs-target="#login"
              />
            </div>
            <div className="col-md-4">
              <img
                src="https://blogs.unsw.edu.au/nowideas/files/2016/06/reducir-gastos.jpg"
                className="img-fluid rounded mb-3 galeria-img"
                alt="Imagen 3"
                data-bs-toggle="modal"
                data-bs-target="#login"
              />
            </div>
          </div>
        </div>

        <section id="videos" className="py-5">
          <div className="container">
            <h2 className="text-center mb-5">Videos Recomendados</h2>
            <div className="row">
              <div className="col-md-4 mb-3">
                <div className="video-box">
                  <iframe
                    width="120%"
                    height="250"
                    src="https://www.youtube.com/embed/vnw9ESPEOGc"
                    title="Video 1"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
              <div className="col-md-4 mb-3">
                <div className="video-box">
                  <iframe
                    width="120%"
                    height="250"
                    src="https://www.youtube.com/embed/S4uVsDhjyl4"
                    title="Video 2"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
              <div className="col-md-4 mb-3">
                <div className="video-box">
                  <iframe
                    width="120%"
                    height="250"
                    src="https://www.youtube.com/embed/-sQ0dDx_lZo"
                    title="Video 3"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  ></iframe>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="blog" className="py-5 bg-light">
          <div className="container">
            <h2 className="text-center mb-5">Blog - Consejos Financieros</h2>
            <form id="buscadorBlog" className="d-flex mb-4" onSubmit={handleBuscadorBlogSubmit}>
              <input type="search" className="form-control me-2" id="inputBusqueda" placeholder="Buscar en el blog..." />
              <button className="btn btn-outline-primary" type="submit">Buscar</button>
            </form>
            <div className="row">
              <div className="col-md-4 mb-4">
                <div className="card h-100 shadow-sm card-click" data-bs-toggle="modal" data-bs-target="#login">
                  <img
                    src="https://cdn-mx.comparabien.com/s3fs-public/styles/blog_page/public/field/image/budget_1.jpg.webp?itok=Qrk6W_cw"
                    className="card-img-top"
                    alt="Ahorro y presupuesto"
                  />
                  <div className="card-body">
                    <h5 className="card-title">Ahorro y presupuesto</h5>
                    <p className="card-text"><strong>Cómo crear un presupuesto efectivo:</strong> Usa la regla 50/30/20: 50% para necesidades, 30% para deseos, 20% para ahorro.</p>
                    <p className="card-text"><strong>Errores comunes al ahorrar:</strong> Gastar antes de planificar, no tener fondo de emergencia, usar tarjetas de crédito sin control.</p>
                    <p className="card-text"><strong>Métodos de ahorro:</strong> Ahorro automático, ahorro en sobres, desafíos de ahorro semanal.</p>
                  </div>
                </div>
              </div>
              <div className="col-md-4 mb-4">
                <div className="card h-100 shadow-sm card-click" data-bs-toggle="modal" data-bs-target="#login">
                  <img
                    src="https://wortev.capital/wp-content/uploads/2020/05/Inversiones-inteligentes-como-empiezo-WORTEV-CAPITAL.jpg"
                    className="card-img-top"
                    alt="Inversión inteligente"
                  />
                  <div className="card-body">
                    <h5 className="card-title">Inversión inteligente</h5>
                    <p className="card-text"><strong>Tipos de inversión:</strong> Acciones, bonos, fondos mutuos, ETFs y bienes raíces.</p>
                    <p className="card-text"><strong>Regla clave:</strong> Diversifica tu cartera para minimizar riesgos y maximizar ganancias.</p>
                    <p className="card-text"><strong>Errores comunes:</strong> Invertir sin investigación, seguir modas del mercado y no tener paciencia.</p>
                  </div>
                </div>
              </div>
              <div className="col-md-4 mb-4">
                <div className="card h-100 shadow-sm card-click" data-bs-toggle="modal" data-bs-target="#login">
                  <img
                    src="https://static01.nyt.com/images/2021/10/30/business/29Adviser-illo-copy-esp-1/29Adviser-illo-articleLarge.png?quality=75&auto=webp&disable=upscale"
                    className="card-img-top"
                    alt="Deudas y crédito"
                  />
                  <div className="card-body">
                    <h5 className="card-title">Deudas y crédito</h5>
                    <p className="card-text"><strong>Cómo manejar deudas:</strong> Prioriza deudas con intereses altos, haz pagos a tiempo y evita endeudarte más de lo necesario.</p>
                    <p className="card-text"><strong>Crédito responsable:</strong> Mantén un historial limpio, revisa tu puntaje crediticio y usa tarjetas de crédito con moderación.</p>
                  </div>
                </div>
              </div>
              <div className="col-md-4 mb-4">
                <div className="card h-100 shadow-sm card-click" data-bs-toggle="modal" data-bs-target="#login">
                  <img
                    src="https://kata-software.com/wp-content/uploads/2023/12/piggy-bank-with-black-graduation-hat-coin-arrow-growing-interest-saving-money-education-web-banner-background-3d-illustration-1024x692.jpg"
                    className="card-img-top"
                    alt="Educación financiera"
                  />
                  <div className="card-body">
                    <h5 className="card-title">Educación financiera</h5>
                    <p className="card-text"><strong>Aprender sobre dinero:</strong> Libros, cursos online, podcasts y blogs de finanzas personales.</p>
                    <p className="card-text"><strong>Habilidades clave:</strong> Planificación, ahorro, inversión, control de gastos y comprensión de impuestos.</p>
                  </div>
                </div>
              </div>
              <div className="col-md-4 mb-4">
                <div className="card h-100 shadow-sm card-click" data-bs-toggle="modal" data-bs-target="#login">
                  <img
                    src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSl9VODrrnB1KoDh70Atsewez7RhH318UISWA&s"
                    className="card-img-top"
                    alt="Seguros y protección"
                  />
                  <div className="card-body">
                    <h5 className="card-title">Seguros y protección</h5>
                    <p className="card-text"><strong>Tipos de seguros:</strong> Salud, vida, auto, hogar y seguros de viaje.</p>
                    <p className="card-text"><strong>Importancia:</strong> Protege tus finanzas ante imprevistos y reduce riesgos económicos.</p>
                  </div>
                </div>
              </div>
              <div className="col-md-4 mb-4">
                <div className="card h-100 shadow-sm card-click" data-bs-toggle="modal" data-bs-target="#login">
                  <img
                    src="https://img.freepik.com/foto-gratis/ahorro-energia-cuidado-medio-ambiente-panel-solar_53876-128097.jpg"
                    className="card-img-top"
                    alt="Sostenibilidad económica"
                  />
                  <div className="card-body">
                    <h5 className="card-title">Sostenibilidad económica</h5>
                    <p className="card-text"><strong>Qué significa:</strong> Administrar recursos pensando en el futuro, reduciendo desperdicios y promoviendo eficiencia.</p>
                    <p className="card-text"><strong>Consejos:</strong> Reduce gastos energéticos, apoya empresas sostenibles y reutiliza productos.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="comentarios" className="py-5">
          <div className="container">
            <h2 className="text-center mb-5">Comparte tu experiencia</h2>
            <div className="row">
              <div className="col-md-8 mx-auto">
                <div className="card">
                  <div className="card-body">
                    <form>
                      <input type="text" className="form-control mb-2" placeholder="Nombre" required />
                      <input type="email" className="form-control mb-2" placeholder="Correo" required />
                      <textarea className="form-control mb-2" rows={3} placeholder="Comentario" required></textarea>
                      <button type="submit" className="btn btn-primary w-100">Enviar</button>
                    </form>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="faq" className="py-5 bg-light">
          <div className="container">
            <h2 className="text-center mb-4">Preguntas Frecuentes</h2>
            <div className="accordion" id="faqAccordion">
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#preg1">
                    ¿Debo registrarme para usar el simulador?
                  </button>
                </h2>
                <div id="preg1" className="accordion-collapse collapse show" data-bs-parent="#faqAccordion">
                  <div className="accordion-body">
                    No es obligatorio, pero registrarte te permite guardar tus resultados.
                  </div>
                </div>
              </div>
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#preg2">
                    ¿Cómo calculo mi ahorro?
                  </button>
                </h2>
                <div id="preg2" className="accordion-collapse collapse" data-bs-parent="#faqAccordion">
                  <div className="accordion-body">
                    Solo ingresa tus ingresos, gastos y meta en el simulador.
                  </div>
                </div>
              </div>
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#preg3">
                    ¿El simulador guarda mis datos automáticamente?
                  </button>
                </h2>
                <div id="preg3" className="accordion-collapse collapse" data-bs-parent="#faqAccordion">
                  <div className="accordion-body">
                    No, por seguridad tus datos no se guardan de forma automática. Si deseas conservar tu información debes registrarte en la plataforma.
                  </div>
                </div>
              </div>
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#preg4">
                    ¿Puedo usar el simulador desde el celular?
                  </button>
                </h2>
                <div id="preg4" className="accordion-collapse collapse" data-bs-parent="#faqAccordion">
                  <div className="accordion-body">
                    Sí, la plataforma es 100% responsive, por lo que puedes acceder desde tu computador, tablet o celular sin problemas.
                  </div>
                </div>
              </div>
              <div className="accordion-item">
                <h2 className="accordion-header">
                  <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#preg5">
                    ¿El simulador también me da consejos personalizados de ahorro?
                  </button>
                </h2>
                <div id="preg5" className="accordion-collapse collapse" data-bs-parent="#faqAccordion">
                  <div className="accordion-body">
                    Sí, según los datos que ingreses el sistema te muestra estimaciones y recomendaciones básicas para mejorar tu planificación financiera.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <footer className="bg-dark text-white text-center py-3">
          © 2025 Simulador de Gastos y Ahorros
        </footer>

        <div className="modal fade" id="login" tabIndex={-1} aria-hidden="true">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-dark text-white">
                <h5 className="modal-title">Iniciar Sesión</h5>
                <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
              </div>
              <div className="modal-body">
                <form id="formLogin" onSubmit={handleFormLoginSubmit}>
                  <div className="mb-3">
                    <label htmlFor="loginEmail" className="form-label">Correo</label>
                    <input type="email" className="form-control" id="loginEmail" placeholder="correo@ejemplo.com" required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="loginPass" className="form-label">Contraseña</label>
                    <input type="password" className="form-control" id="loginPass" placeholder="Contraseña" required />
                  </div>
                  <button type="submit" className="btn btn-primary w-100">Entrar</button>
                </form>
              </div>
            </div>
          </div>
        </div>

        <div className="modal fade" id="registro" tabIndex={-1} aria-labelledby="registroLabel" aria-hidden="true">
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h5 className="modal-title" id="registroLabel">Registrarse</h5>
                <button type="button" className="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
              </div>
              <div className="modal-body">
                <form id="formRegistro" onSubmit={handleFormRegistroSubmit}>
                  <div className="mb-3">
                    <label htmlFor="nuevaCedula" className="form-label">Cédula (solo números)</label>
                    <input type="number" className="form-control" id="nuevaCedula" name="cedula" placeholder="Ej: 1234567890" required min="1" />
                    <small className="form-text text-muted">Ingrese solo números, mínimo 6 dígitos</small>
                  </div>
                  <div className="mb-3">
                    <label htmlFor="nuevoUsuario" className="form-label">Nombre completo</label>
                    <input type="text" className="form-control" id="nuevoUsuario" name="nombre" placeholder="Ej: Juan Pérez" required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="nuevoEmail" className="form-label">Correo electrónico</label>
                    <input type="email" className="form-control" id="nuevoEmail" name="correo" placeholder="ejemplo@correo.com" required />
                  </div>
                  <div className="mb-3">
                    <label htmlFor="nuevaClave" className="form-label">Contraseña</label>
                    <input type="password" className="form-control" id="nuevaClave" name="contrasena" placeholder="Mínimo 4 caracteres" required minLength={4} />
                  </div>
                  <button type="submit" className="btn btn-success w-100">
                    <span id="btnRegistrar">Registrar</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;