import { useEffect, useState } from "react";
import {
  Users,
  CalendarDays,
  Activity,
  HeartPulse,
  Clock,
  ArrowUpRight,
  RefreshCw,
} from "lucide-react";
import { api } from "../../servicios/api";
import "./Inicio.css";
interface ProximaCita {
  id: number;
  paciente: string;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  estado: "pendiente" | "confirmada";
  motivo: string | null;
}
interface ResumenDashboard {
  totalPacientes: number;
  citasHoy: number;
  citasCompletadas: number;
  tratamientosActivos: number;
  proximasCitas: ProximaCita[];
}
const indicadoresBase = [
  {
    titulo: "Total de pacientes",
    descripcion: "Pacientes registrados",
    icono: Users,
    color: "azul",
    campo: "totalPacientes",
  },
  {
    titulo: "Citas de hoy",
    descripcion: "Citas programadas",
    icono: CalendarDays,
    color: "verde",
    campo: "citasHoy",
  },
  {
    titulo: "Citas completadas",
    descripcion: "Citas atendidas",
    icono: Activity,
    color: "naranja",
    campo: "citasCompletadas",
  },
  {
    titulo: "Tratamientos activos",
    descripcion: "En seguimiento",
    icono: HeartPulse,
    color: "morado",
    campo: "tratamientosActivos",
  },
] as const;
function formatearFecha(fecha: string): string {
  return new Date(fecha).toLocaleDateString("es-BO", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}
function formatearHora(fecha: string): string {
  return new Date(fecha).toLocaleTimeString("es-BO", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
function InicioDashboard() {
  const [resumen, setResumen] = useState<ResumenDashboard | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const cargarResumen = async () => {
    try {
      setCargando(true);
      setError("");
      const respuesta = await api<ResumenDashboard>(
        "/dashboard/resumen"
      );
      setResumen(respuesta);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar el resumen del dashboard."
      );
    } finally {
      setCargando(false);
    }
  };
  useEffect(() => {
    void cargarResumen();
  }, []);
  return (
    <div className="inicio-dashboard">
      <section className="inicio-bienvenida">
        <div>
          <span className="inicio-etiqueta">PANEL PRINCIPAL</span>
          <h1>¡Bienvenido a FisioControl!</h1>
          <p>
            Aquí puedes gestionar tus pacientes, citas y tratamientos
            desde un solo lugar.
          </p>
        </div>
        <div className="bienvenida-icono">
          <HeartPulse size={42} />
        </div>
      </section>
      {error && (
        <div className="inicio-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={cargarResumen}>
            <RefreshCw size={16} />
            Reintentar
          </button>
        </div>
      )}
      <section className="inicio-indicadores">
        {indicadoresBase.map((indicador) => {
          const Icono = indicador.icono;
          const valor = resumen
            ? resumen[indicador.campo]
            : 0;
          return (
            <article
              className="indicador-card"
              key={indicador.titulo}
            >
              <div className={`indicador-icono ${indicador.color}`}>
                <Icono size={22} />
              </div>
              <div className="indicador-informacion">
                <span>{indicador.titulo}</span>
                <h2>
                  {cargando ? "..." : valor}
                </h2>
                <small>{indicador.descripcion}</small>
              </div>
              <ArrowUpRight
                className="indicador-flecha"
                size={18}
              />
            </article>
          );
        })}
      </section>
      <section className="inicio-contenido">
        <div className="inicio-panel">
          <div className="panel-encabezado">
            <div>
              <h2>Próximas citas</h2>
              <p>Resumen de las citas programadas</p>
            </div>
            <CalendarDays size={22} />
          </div>
          {cargando ? (
            <div className="citas-vacio">
              <Clock size={28} />
              <h3>Cargando citas...</h3>
              <p>Estamos consultando tus próximas citas.</p>
            </div>
          ) : resumen?.proximasCitas?.length ? (
            <div className="citas-lista">
              {resumen.proximasCitas.map((cita) => (
                <article className="cita-item" key={cita.id}>
                  <div className="cita-item-icono">
                    <CalendarDays size={20} />
                  </div>
                  <div className="cita-item-informacion">
                    <h3>{cita.paciente}</h3>
                    <p>
                      {formatearFecha(cita.fechaHoraInicio)}
                    </p>
                    <span>
                      <Clock size={13} />
                      {formatearHora(cita.fechaHoraInicio)}
                      {" - "}
                      {formatearHora(cita.fechaHoraFin)}
                    </span>
                    {cita.motivo && (
                      <small>{cita.motivo}</small>
                    )}
                  </div>
                  <span
                    className={`cita-estado ${cita.estado}`}
                  >
                    {cita.estado === "confirmada"
                      ? "Confirmada"
                      : "Pendiente"}
                  </span>
                </article>
              ))}
            </div>
          ) : (
            <div className="citas-vacio">
              <div className="citas-vacio-icono">
                <Clock size={28} />
              </div>
              <h3>No hay citas programadas</h3>
              <p>
                Cuando registres nuevas citas, aparecerán aquí.
              </p>
            </div>
          )}
        </div>
        <div className="inicio-panel inicio-panel-secundario">
          <div className="panel-encabezado">
            <div>
              <h2>Actividad del sistema</h2>
              <p>Resumen general</p>
            </div>
            <Activity size={22} />
          </div>
          <div className="actividad-vacia">
            <HeartPulse size={34} />
            <p>
              Aquí podrás visualizar la actividad de tu centro
              de fisioterapia.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
export default InicioDashboard;