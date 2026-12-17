import { useEffect, useState } from "react";
import {
  FileText,
  Download,
  Users,
  CalendarDays,
  Activity,
  RefreshCw,
} from "lucide-react";
import { api, obtenerToken } from "../../servicios/api";
import "./Reportes.css";
interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  ci: string;
}
type TipoReporte = "ficha" | "historial" | "citas";
function obtenerFechaLocal(fecha: Date): string {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
}
function obtenerListaPacientes(respuesta: unknown): Paciente[] {
  let datos: any = respuesta;
  if (!Array.isArray(datos)) {
    datos =
      datos?.data ??
      datos?.pacientes ??
      datos?.items ??
      datos?.data?.items ??
      [];
  }
  if (!Array.isArray(datos)) {
    return [];
  }
  return datos.filter(
    (paciente: any) =>
      paciente &&
      Number.isInteger(Number(paciente.id)) &&
      paciente.nombres &&
      paciente.apellidos
  );
}
function Reportes() {
  const hoy = obtenerFechaLocal(new Date());
  const primerDiaMes = obtenerFechaLocal(
    new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [pacienteId, setPacienteId] = useState("");
  const [fechaInicio, setFechaInicio] = useState(primerDiaMes);
  const [fechaFin, setFechaFin] = useState(hoy);
  const [cargandoPacientes, setCargandoPacientes] = useState(true);
  const [generando, setGenerando] = useState<TipoReporte | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  useEffect(() => {
    let activo = true;
    const cargarPacientes = async () => {
      try {
        setCargandoPacientes(true);
        setError("");
        const respuesta = await api<unknown>("/pacientes");
        const lista = obtenerListaPacientes(respuesta);
        if (!activo) return;
        setPacientes(lista);
        if (lista.length > 0) {
          setPacienteId(String(lista[0].id));
        } else {
          setPacienteId("");
        }
      } catch (err) {
        if (!activo) return;
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar los pacientes."
        );
        setPacientes([]);
        setPacienteId("");
      } finally {
        if (activo) {
          setCargandoPacientes(false);
        }
      }
    };
    void cargarPacientes();
    return () => {
      activo = false;
    };
  }, []);
  const descargarPDF = async (
    tipo: TipoReporte,
    endpoint: string,
    nombreArchivo: string
  ) => {
    try {
      setGenerando(tipo);
      setError("");
      setMensaje("");
      const token = obtenerToken();
      if (!token) {
        throw new Error(
          "Tu sesión ha expirado. Inicia sesión nuevamente."
        );
      }
      const respuesta = await fetch(`/api${endpoint}`, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (!respuesta.ok) {
        const texto = await respuesta.text();
        let mensajeError = "No se pudo generar el reporte.";
        try {
          const datos = JSON.parse(texto);
          mensajeError = Array.isArray(datos.message)
            ? datos.message.join(", ")
            : datos.message || mensajeError;
        } catch {
          if (texto.trim()) {
            mensajeError = texto;
          }
        }
        throw new Error(mensajeError);
      }
      const archivo = await respuesta.blob();
      if (archivo.size === 0) {
        throw new Error("El servidor generó un archivo PDF vacío.");
      }
      const url = window.URL.createObjectURL(archivo);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = nombreArchivo;
      enlace.style.display = "none";
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);
      setMensaje("El reporte se generó y descargó correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Ocurrió un error al generar el PDF."
      );
    } finally {
      setGenerando(null);
    }
  };
  const generarFichaPaciente = () => {
    setError("");
    setMensaje("");
    if (!pacienteId) {
      setError("Selecciona un paciente para generar su ficha.");
      return;
    }
    void descargarPDF(
      "ficha",
      `/reportes/pacientes/${pacienteId}/pdf`,
      `Ficha_Paciente_${pacienteId}.pdf`
    );
  };
  const generarHistorialClinico = () => {
    setError("");
    setMensaje("");
    if (!pacienteId) {
      setError("Selecciona un paciente para generar su historial.");
      return;
    }
    void descargarPDF(
      "historial",
      `/reportes/historial-clinico/${pacienteId}/pdf`,
      `Historial_Clinico_${pacienteId}.pdf`
    );
  };
  const generarReporteCitas = () => {
    setError("");
    setMensaje("");
    if (!fechaInicio || !fechaFin) {
      setError("Selecciona ambas fechas para generar el reporte.");
      return;
    }
    if (fechaInicio > fechaFin) {
      setError(
        "La fecha inicial no puede ser posterior a la fecha final."
      );
      return;
    }
    const parametros = new URLSearchParams({
      fechaInicio,
      fechaFin,
    });
    void descargarPDF(
      "citas",
      `/reportes/citas/pdf?${parametros.toString()}`,
      `Reporte_Citas_${fechaInicio}_${fechaFin}.pdf`
    );
  };
  const bloqueado = generando !== null;
  const sinPacientes = !cargandoPacientes && pacientes.length === 0;
  return (
    <div className="reportes-pagina">
      {}
      <div className="reportes-titulo">
        <span className="reportes-etiqueta">
          DOCUMENTACIÓN
        </span>
        <h1>Reportes</h1>
        <p>
          Genera y descarga informes de la gestión de tu consultorio.
        </p>
      </div>
      {}
      {error && (
        <div className="reportes-aviso error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
          >
            Cerrar
          </button>
        </div>
      )}
      {mensaje && (
        <div className="reportes-aviso exito" role="status">
          <span>{mensaje}</span>
          <button
            type="button"
            onClick={() => setMensaje("")}
          >
            Cerrar
          </button>
        </div>
      )}
      {}
      <section className="reportes-grid">
        {}
        <article className="reporte-card">
          <div className="reporte-icono azul">
            <Users size={25} />
          </div>
          <h2>Ficha del paciente</h2>
          <p>
            Información personal, datos de contacto y antecedentes
            médicos registrados.
          </p>
          <div className="reporte-controles">
            <label htmlFor="paciente-ficha">
              Seleccionar paciente
            </label>
            <select
              id="paciente-ficha"
              value={pacienteId}
              onChange={(e) => {
                setPacienteId(e.target.value);
                setError("");
                setMensaje("");
              }}
              disabled={cargandoPacientes || bloqueado || sinPacientes}
            >
              <option value="">
                {cargandoPacientes
                  ? "Cargando pacientes..."
                  : sinPacientes
                    ? "No hay pacientes registrados"
                    : "Seleccionar paciente"}
              </option>
              {pacientes.map((paciente) => (
                <option
                  key={paciente.id}
                  value={String(paciente.id)}
                >
                  {paciente.nombres} {paciente.apellidos} - {paciente.ci}
                </option>
              ))}
            </select>
          </div>
          <span className="reporte-formato">
            <FileText size={15} />
            PDF
          </span>
          <button
            type="button"
            onClick={generarFichaPaciente}
            disabled={
              !pacienteId ||
              bloqueado ||
              cargandoPacientes ||
              sinPacientes
            }
          >
            {generando === "ficha" ? (
              <>
                <RefreshCw
                  size={17}
                  className="reporte-girando"
                />
                Generando...
              </>
            ) : (
              <>
                <Download size={17} />
                Generar reporte
              </>
            )}
          </button>
        </article>
        {}
        <article className="reporte-card">
          <div className="reporte-icono verde">
            <Activity size={25} />
          </div>
          <h2>Historial clínico</h2>
          <p>
            Antecedentes, evaluaciones, tratamientos asignados,
            sesiones y citas del paciente.
          </p>
          <div className="reporte-controles">
            <label htmlFor="paciente-historial">
              Seleccionar paciente
            </label>
            <select
              id="paciente-historial"
              value={pacienteId}
              onChange={(e) => {
                setPacienteId(e.target.value);
                setError("");
                setMensaje("");
              }}
              disabled={cargandoPacientes || bloqueado || sinPacientes}
            >
              <option value="">
                {cargandoPacientes
                  ? "Cargando pacientes..."
                  : sinPacientes
                    ? "No hay pacientes registrados"
                    : "Seleccionar paciente"}
              </option>
              {pacientes.map((paciente) => (
                <option
                  key={paciente.id}
                  value={String(paciente.id)}
                >
                  {paciente.nombres} {paciente.apellidos} - {paciente.ci}
                </option>
              ))}
            </select>
          </div>
          <span className="reporte-formato">
            <FileText size={15} />
            PDF
          </span>
          <button
            type="button"
            onClick={generarHistorialClinico}
            disabled={
              !pacienteId ||
              bloqueado ||
              cargandoPacientes ||
              sinPacientes
            }
          >
            {generando === "historial" ? (
              <>
                <RefreshCw
                  size={17}
                  className="reporte-girando"
                />
                Generando...
              </>
            ) : (
              <>
                <Download size={17} />
                Generar reporte
              </>
            )}
          </button>
        </article>
        {}
        <article className="reporte-card">
          <div className="reporte-icono naranja">
            <CalendarDays size={25} />
          </div>
          <h2>Reporte de citas</h2>
          <p>
            Resumen de citas programadas, atendidas y canceladas
            dentro del período seleccionado.
          </p>
          <div className="reporte-controles">
            <label htmlFor="fecha-inicio">
              Fecha inicial
            </label>
            <input
              id="fecha-inicio"
              type="date"
              value={fechaInicio}
              max={fechaFin || undefined}
              onChange={(e) => {
                setFechaInicio(e.target.value);
                setError("");
                setMensaje("");
              }}
              disabled={bloqueado}
            />
            <label htmlFor="fecha-fin">
              Fecha final
            </label>
            <input
              id="fecha-fin"
              type="date"
              value={fechaFin}
              min={fechaInicio || undefined}
              onChange={(e) => {
                setFechaFin(e.target.value);
                setError("");
                setMensaje("");
              }}
              disabled={bloqueado}
            />
          </div>
          <span className="reporte-formato">
            <FileText size={15} />
            PDF
          </span>
          <button
            type="button"
            onClick={generarReporteCitas}
            disabled={bloqueado}
          >
            {generando === "citas" ? (
              <>
                <RefreshCw
                  size={17}
                  className="reporte-girando"
                />
                Generando...
              </>
            ) : (
              <>
                <Download size={17} />
                Generar reporte
              </>
            )}
          </button>
        </article>
      </section>
    </div>
  );
}
export default Reportes;
