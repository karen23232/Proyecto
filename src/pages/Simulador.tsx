import React, { useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../styles/styles.css';
import jsPDF from 'jspdf';

interface Moneda {
  simbolo: string;
  codigo: string;
  nombre: string;
  tasaCambio: number;
  formatearMonto(monto: number): string;
  convertirFromUSD(montoUSD: number): number;
  convertToUSD(montoLocal: number): number;
}

const MonedaFactory = (simbolo: string, codigo: string, nombre: string, tasaCambio: number): Moneda => {
  return {
    simbolo,
    codigo,
    nombre,
    tasaCambio,
    formatearMonto(monto: number) {
      return new Intl.NumberFormat('es-ES', {
        style: 'currency',
        currency: this.codigo,
        minimumFractionDigits: 2
      }).format(monto);
    },
    convertirFromUSD(montoUSD: number) {
      return montoUSD * this.tasaCambio;
    },
    convertToUSD(montoLocal: number) {
      return montoLocal / this.tasaCambio;
    }
  };
};

const factoryMonedas = {
  COP: MonedaFactory('$', 'COP', 'Peso Colombiano', 4000),
  USD: MonedaFactory('$', 'USD', 'Dólar Estadounidense', 1),
  EUR: MonedaFactory('€', 'EUR', 'Euro', 0.85)
};

const Simulador: React.FC = () => {
  const [monedaActual, setMonedaActual] = useState('COP');
  const [ingresos, setIngresos] = useState('');
  const [gastos, setGastos] = useState('');
  const [meta, setMeta] = useState('');
  const [resultado, setResultado] = useState<React.ReactNode>(null);
  const [modoSimple, setModoSimple] = useState(false);

  useEffect(() => {
    actualizarSimbolos();
  }, [monedaActual]);

  const actualizarSimbolos = () => {
    const factory = factoryMonedas[monedaActual];
    const simbolos = document.querySelectorAll('[id^="simbolo"]');
    simbolos.forEach((elemento) => {
      if (elemento instanceof HTMLElement) elemento.textContent = factory.simbolo;
    });
  };

  const convertirValores = (nuevaMoneda: string) => {
    if (modoSimple) return; // No convertir si está en modo simple
    const campos = { ingresos, gastos, meta };
    const monedaAnterior = factoryMonedas[monedaActual];
    const nuevaMonedaFactory = factoryMonedas[nuevaMoneda];

    const nuevosValores = Object.entries(campos).reduce((acc, [key, value]) => {
      if (value) {
        const valorUSD = monedaAnterior.convertToUSD(parseFloat(value));
        const valorConvertido = nuevaMonedaFactory.convertirFromUSD(valorUSD);
        acc[key as keyof typeof campos] = valorConvertido.toFixed(2);
      }
      return acc;
    }, { ingresos: '', gastos: '', meta: '' });

    setIngresos(nuevosValores.ingresos);
    setGastos(nuevosValores.gastos);
    setMeta(nuevosValores.meta);
  };

  const seleccionarMoneda = (codigo: string) => {
    setMonedaActual(codigo);
    convertirValores(codigo);
  };

  const calcularAvanzado = () => {
    const ingresosNum = parseFloat(ingresos);
    const gastosNum = parseFloat(gastos);
    const metaNum = parseFloat(meta);
    const factory = factoryMonedas[monedaActual];

    if (ingresosNum && gastosNum && metaNum) {
      const ahorroPosible = ingresosNum - gastosNum;
      const mesesNecesarios = Math.ceil(metaNum / ahorroPosible);
      if (ahorroPosible > 0) {
        setResultado(
          <>
            <h5>Resultados en {factory.nombre}</h5>
            <p>Ahorro mensual posible: <strong>{factory.formatearMonto(ahorroPosible)}</strong></p>
            <p>Meta de ahorro: <strong>{factory.formatearMonto(metaNum)}</strong></p>
            <p>Tiempo estimado: <strong>{mesesNecesarios} meses</strong></p>
          </>
        );
      } else {
        setResultado(
          <>
            <h5>¡Atención!</h5>
            <p>Tus gastos ({factory.formatearMonto(gastosNum)}) superan a tus ingresos ({factory.formatearMonto(ingresosNum)}).</p>
          </>
        );
      }
    } else {
      alert('Por favor, completa todos los campos con valores válidos.');
    }
  };

  const calcularSimple = () => {
    const ingresosNum = parseFloat(ingresos) || 0;
    const gastosNum = parseFloat(gastos) || 0;
    const metaNum = parseFloat(meta) || 0;
    const ahorroMensual = ingresosNum - gastosNum;
    let mensaje;

    if (ahorroMensual <= 0) {
      mensaje = `No puedes ahorrar, tus gastos igualan o superan tus ingresos.`;
    } else {
      const meses = Math.ceil(metaNum / ahorroMensual);
      mensaje = `Puedes ahorrar <strong>${ahorroMensual.toFixed(2)}</strong> al mes. Alcanzarás tu meta en aproximadamente <strong>${meses}</strong> meses.`;
    }

    setResultado(<div dangerouslySetInnerHTML={{ __html: mensaje }} />);
  };

  const calcular = () => {
    modoSimple ? calcularSimple() : calcularAvanzado();
  };

  const descargarPDF = () => {
    const doc = new jsPDF();

    const factory = factoryMonedas[monedaActual];
    const ingresosVal = ingresos || '0';
    const gastosVal = gastos || '0';
    const metaVal = meta || '0';

    doc.text('📊 Reporte de Simulación de Finanzas', 10, 10);
    doc.text(`Moneda: ${factory.nombre} (${monedaActual})`, 10, 20);
    doc.text(`Ingresos: ${ingresosVal} ${factory.simbolo}`, 10, 30);
    doc.text(`Gastos: ${gastosVal} ${factory.simbolo}`, 10, 40);
    doc.text(`Meta: ${metaVal} ${factory.simbolo}`, 10, 50);
    doc.text('Resultado:', 10, 65);
    if (resultado) {
      const textoResultado = typeof resultado === 'string' ? resultado : resultado.toString().replace(/<[^>]+>/g, '');
      doc.text(textoResultado, 10, 75);
    }

    doc.save('Simulacion_Finanzas.pdf');
  };

  return (
    <div className="bg-light d-flex flex-column min-vh-100">
      {/* Navbar */}
      <nav className="navbar navbar-dark bg-dark">
        <div className="container-fluid">
          <span className="navbar-brand mb-0 h1">💰 FinanzasApp - Simulador</span>
          <a href="/dashboard" className="btn btn-outline-light">Volver al Panel</a>
        </div>
      </nav>

      {/* Contenido principal */}
      <main className="container mt-5 flex-grow-1">
        <h1 className="text-center mb-4">📊 Simulador de Finanzas</h1>
        <p className="lead text-center">Calcula en cuántos meses podrás alcanzar tu meta de ahorro.</p>

        <div className="row justify-content-center mt-4">
          <div className="col-md-6">
            <div className="card shadow p-4">
              {/* Selector de modo */}
              <div className="mb-4 text-center">
                <button
                  className={`btn ${modoSimple ? 'btn-secondary' : 'btn-primary'} me-2`}
                  onClick={() => setModoSimple(false)}
                >
                  Modo Avanzado (con monedas)
                </button>
                <button
                  className={`btn ${modoSimple ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setModoSimple(true)}
                >
                  Modo Simple
                </button>
              </div>

              {/* Selector de moneda (solo en modo avanzado) */}
              {!modoSimple && (
                <div className="mb-4 text-center">
                  <h5>Selecciona tu moneda</h5>
                  <div className="btn-group mb-3" role="group">
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => seleccionarMoneda('COP')}
                    >
                      🇨🇴 COP
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => seleccionarMoneda('USD')}
                    >
                      🇺🇸 USD
                    </button>
                    <button
                      type="button"
                      className="btn btn-outline-primary"
                      onClick={() => seleccionarMoneda('EUR')}
                    >
                      🇪🇺 EUR
                    </button>
                  </div>
                  <p className="text-muted small">Moneda actual: <span id="monedaActual">{monedaActual}</span></p>
                </div>
              )}

              {/* Formulario */}
              <div className="mb-3">
                <div className="input-group">
                  <span className="input-group-text" id="simboloIngresos">$</span>
                  <input
                    type="number"
                    id="ingresos"
                    className="form-control"
                    placeholder="Ingresos mensuales"
                    value={ingresos}
                    onChange={(e) => setIngresos(e.target.value)}
                  />
                </div>
              </div>
              <div className="mb-3">
                <div className="input-group">
                  <span className="input-group-text" id="simboloGastos">$</span>
                  <input
                    type="number"
                    id="gastos"
                    className="form-control"
                    placeholder="Gastos mensuales"
                    value={gastos}
                    onChange={(e) => setGastos(e.target.value)}
                  />
                </div>
              </div>
              <div className="mb-3">
                <div className="input-group">
                  <span className="input-group-text" id="simboloMeta">$</span>
                  <input
                    type="number"
                    id="meta"
                    className="form-control"
                    placeholder="Meta de ahorro"
                    value={meta}
                    onChange={(e) => setMeta(e.target.value)}
                  />
                </div>
              </div>

              {/* Botones */}
              <button className="btn btn-primary w-100" onClick={calcular}>Calcular</button>
              <button className="btn btn-success w-100 mt-2" onClick={descargarPDF}>📥 Descargar PDF</button>

              {/* Resultado */}
              <div id="resultado" className={`alert ${resultado ? 'alert-success' : 'alert-info'} mt-4`} style={{ display: resultado ? 'block' : 'none' }}>
                {resultado}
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

export default Simulador;