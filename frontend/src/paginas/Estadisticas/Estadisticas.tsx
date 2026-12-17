import { useEffect, useState } from "react";
import {
  Users,
  CalendarDays,
  Activity,
  HeartPulse,
  RefreshCw,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { api } from "../../servicios/api";
import "./Estadisticas.css";
interface ResumenEstadisticas {
  totalPacientes: number;
  totalCitas: number;
  totalCitasCompletadas: number;
  totalSesiones: number;
  totalTratamientosActivos: number;
}
interface DatoMensual {
  mes: number | string;
  total: number | string;
}
interface DatoTratamiento {
  nombre: string;
  cantidad: number | string;
}
interface CitaMensual {
  mes: string;
  citas: number;
}
const meses = [
  "Ene",
  "Feb",
  "Mar",
  "Abr",
  "May",
  "Jun",
  "Jul",
  "Ago",
  "Sep",
  "Oct",
  "Nov",
  "Dic",
];
const colores = [
  "#28618b",
  "#299b75",
  "#e69a45",
  "#8867c5",
  "#d65f75",
  "#48a6b8",
  "#8c9b45",
  "#6c78b8",
];
function Estadisticas() {
  const anioActual = new Date().getFullYear();
  const [anio, setAnio] = useState(anioActual);
  const [resumen, setResumen] =
    useState<ResumenEstadisticas | null>(null);
  const [citasMensuales, setCitasMensuales] =
    useState<CitaMensual[]>([]);
  const [tratamientos, setTratamientos] =
    useState<DatoTratamiento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let activo = true;
    const cargarEstadisticas = async () => {
      try {
        setCargando(true);
        setError("");
        const [
          datosResumen,
          datosCitas,
          datosTratamientos,
        ] = await Promise.all([
          api<ResumenEstadisticas>(
            "/estadisticas/resumen"
          ),
          api<DatoMensual[]>(
            `/estadisticas/citas-por-mes?anio=${anio}`
          ),
          api<DatoTratamiento[]>(
            "/estadisticas/tipos-tratamiento"
          ),
        ]);
        if (!activo) return;
        setResumen(datosResumen);
        const citasCompletas: CitaMensual[] = meses.map(
          (nombreMes, indice) => {
            const dato = datosCitas.find(
              (item) => Number(item.mes) === indice + 1
            );
            return {
              mes: nombreMes,
              citas: dato ? Number(dato.total) : 0,
            };
          }
        );
        setCitasMensuales(citasCompletas);
        setTratamientos(
          datosTratamientos.map((item) => ({
            nombre: item.nombre,
            cantidad: Number(item.cantidad),
          }))
        );
      } catch (err) {
        if (!activo) return;
        console.error(
          "Error al cargar estadísticas:",
          err
        );
        setError(
          err instanceof Error
            ? err.message
            : "No se pudieron cargar las estadísticas."
        );
      } finally {
        if (activo) {
          setCargando(false);
        }
      }
    };
    cargarEstadisticas();
    return () => {
      activo = false;
    };
  }, [anio]);


  const tarjetas = [
    {
      titulo: "Pacientes registrados",
      valor: resumen?.totalPacientes ?? 0,
      icono: Users,
      color: "azul",
    },
    {
      titulo: "Citas realizadas",
      valor: resumen?.totalCitasCompletadas ?? 0,
      icono: CalendarDays,
      color: "verde",
    },
    {
      titulo: "Citas completadas",
      valor: resumen?.totalCitasCompletadas ?? 0,
      icono: Activity,
      color: "naranja",
    },
    {
      titulo: "Tratamientos activos",
      valor: resumen?.totalTratamientosActivos ?? 0,
      icono: HeartPulse,
      color: "morado",
    },
  ];
  return (
    <div className="estadisticas-pagina">
      <div className="estadisticas-titulo">
        <div>
          <span className="estadisticas-etiqueta">
            ANÁLISIS DEL CENTRO
          </span>
          <h1>Estadísticas</h1>
          <p>
            Consulta los indicadores y el comportamiento
            de tu centro.
          </p>
        </div>
        <div className="estadisticas-filtros">
          <label htmlFor="filtro-anio">
            Año:
          </label>
          <select
            id="filtro-anio"
            className="estadisticas-selector"
            value={anio}
            onChange={(e) => setAnio(Number(e.target.value))}
          >
            {Array.from(
              { length: 5 },
              (_, indice) => anioActual - indice
            ).map((valor) => (
              <option key={valor} value={valor}>
                {valor}
              </option>
            ))}
          </select>
        </div>
      </div>
      {error && (
        <div className="estadisticas-error">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setAnio((actual) => actual)}
          >
            <RefreshCw size={16} />
            Reintentar
          </button>
        </div>
      )}
      <section className="estadisticas-tarjetas">
        {tarjetas.map((item) => {
          const Icono = item.icono;
          return (
            <article
              className="estadistica-tarjeta"
              key={item.titulo}
            >
              <div
                className={`estadistica-icono ${item.color}`}
              >
                <Icono size={22} />
              </div>
              <div>
                <span>{item.titulo}</span>
                <h2>
                  {cargando
                    ? "..."
                    : item.valor.toLocaleString("es-BO")}
                </h2>
              </div>
            </article>
          );
        })}
      </section>
      <section className="estadisticas-graficos">
        <article className="estadistica-panel">
          <div className="estadistica-panel-titulo">
            <div>
              <h2>Citas por mes</h2>
              <p>
                Evolución de las citas registradas en {anio}
              </p>
            </div>
          </div>
          <div className="grafico-contenedor">
            {cargando ? (
              <div className="estadisticas-cargando">
                Cargando gráfico...
              </div>
            ) : (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <BarChart data={citasMensuales}>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                  />
                  <XAxis dataKey="mes" />
                  <YAxis allowDecimals={false} />
                  <Tooltip />
                  <Bar
                    dataKey="citas"
                    name="Citas"
                    fill="#28618b"
                    radius={[6, 6, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>
        <article className="estadistica-panel">
          <div className="estadistica-panel-titulo">
            <div>
              <h2>Tipos de tratamiento</h2>
              <p>
                Distribución de las asignaciones registradas
              </p>
            </div>
          </div>
          <div className="grafico-contenedor">
            {cargando ? (
              <div className="estadisticas-cargando">
                Cargando gráfico...
              </div>
            ) : tratamientos.length === 0 ? (
              <div className="estadisticas-vacio">
                No hay tratamientos registrados.
              </div>
            ) : (
              <ResponsiveContainer
                width="100%"
                height="100%"
              >
                <PieChart>
                  <Pie
                    data={tratamientos}
                    dataKey="cantidad"
                    nameKey="nombre"
                    cx="50%"
                    cy="45%"
                    outerRadius={85}
                    label={({ percent }) =>
                      `${((percent ?? 0) * 100).toFixed(0)}%`
                    }
                  >
                    {tratamientos.map((item, index) => (
                      <Cell
                        key={item.nombre}
                        fill={
                          colores[index % colores.length]
                        }
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </article>
      </section>
    </div>
  );
}
export default Estadisticas;