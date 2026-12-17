import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  type FormEvent,
} from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../servicios/api";
import "./Citas.css";
type EstadoCita =
  | "pendiente"
  | "confirmada"
  | "completada"
  | "cancelada"
  | "no_asistio";
interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  ci?: string;
  activo: boolean;
}
interface Cita {
  id: number;
  pacienteId: number;
  paciente?: Paciente;
  fechaHoraInicio: string;
  fechaHoraFin: string;
  estado: EstadoCita;
  motivo: string | null;
  observaciones: string | null;
}
interface FormularioCita {
  pacienteId: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  motivo: string;
  observaciones: string;
}
const formularioInicial: FormularioCita = {
  pacienteId: "",
  fecha: "",
  horaInicio: "",
  horaFin: "",
  motivo: "Fisioterapia general",
  observaciones: "",
};
const estados: EstadoCita[] = [
  "pendiente",
  "confirmada",
  "completada",
  "cancelada",
  "no_asistio",
];
const estadosEditables = estados.filter(
  (estado) => estado !== "cancelada"
);
const nombresEstados: Record<EstadoCita, string> = {
  pendiente: "Pendiente",
  confirmada: "Confirmada",
  completada: "Completada",
  cancelada: "Cancelada",
  no_asistio: "No asistió",
};
const nombreEstado = (estado: EstadoCita): string =>
  nombresEstados[estado] ?? estado;
const fechaLocal = (fecha: string): string => {
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const anio = date.getFullYear();
  const mes = String(date.getMonth() + 1).padStart(2, "0");
  const dia = String(date.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};
const horaLocal = (fecha: string): string => {
  const date = new Date(fecha);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  const horas = String(date.getHours()).padStart(2, "0");
  const minutos = String(date.getMinutes()).padStart(2, "0");
  return `${horas}:${minutos}`;
};

const convertirISO = (fecha: string, hora: string): string => {
  return new Date(`${fecha}T${hora}:00`).toISOString();
};

const nombrePaciente = (cita: Cita): string => {
  if (!cita.paciente) {
    return `Paciente #${cita.pacienteId}`;
  }
  return `${cita.paciente.nombres} ${cita.paciente.apellidos}`;
};

const Citas = () => {
  const [citas, setCitas] = useState<Cita[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const terminoBusqueda = searchParams.get("buscar") ?? "";
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalCancelarAbierto, setModalCancelarAbierto] = useState(false);
  const [citaSeleccionada, setCitaSeleccionada] =
    useState<Cita | null>(null);
  const [editando, setEditando] = useState<number | null>(null);
  const [formulario, setFormulario] =
    useState<FormularioCita>({ ...formularioInicial });
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [procesandoEstado, setProcesandoEstado] =
    useState<number | null>(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const actualizarCampo = <K extends keyof FormularioCita>(
    campo: K,
    valor: FormularioCita[K]
  ) => {
    setFormulario((anterior) => ({
      ...anterior,
      [campo]: valor,
    }));
  };

  const cargarDatos = useCallback(async (): Promise<boolean> => {
    setCargando(true);
    try {
      const [citasData, pacientesData] = await Promise.all([
        api<Cita[]>("/citas"),
        api<Paciente[]>("/pacientes"),
      ]);
      setCitas(citasData);
      setPacientes(pacientesData);
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los datos."
      );
      return false;
    } finally {
      setCargando(false);
    }
  }, []);
  useEffect(() => {
    void cargarDatos();
  }, [cargarDatos]);

  const abrirModal = (cita?: Cita) => {
    if (guardando || procesandoEstado !== null) return;
    setError("");
    setMensaje("");
    if (cita) {
      setEditando(cita.id);
      setFormulario({
        pacienteId: String(cita.pacienteId),
        fecha: fechaLocal(cita.fechaHoraInicio),
        horaInicio: horaLocal(cita.fechaHoraInicio),
        horaFin: horaLocal(cita.fechaHoraFin),
        motivo: cita.motivo ?? "Fisioterapia general",
        observaciones: cita.observaciones ?? "",
      });
    } else {
      setEditando(null);
      setFormulario({ ...formularioInicial });
    }
    setModalAbierto(true);
  };

  const cerrarModal = () => {
    if (guardando) return;
    setModalAbierto(false);
    setEditando(null);
    setFormulario({ ...formularioInicial });
    setError("");
  };

  const validarFormulario = (): boolean => {
    if (
      !formulario.pacienteId ||
      !formulario.fecha ||
      !formulario.horaInicio ||
      !formulario.horaFin
    ) {
      setError("Completa todos los campos obligatorios.");
      return false;
    }
    const inicio = new Date(
      `${formulario.fecha}T${formulario.horaInicio}:00`
    );
    const fin = new Date(
      `${formulario.fecha}T${formulario.horaFin}:00`
    );
    if (
      Number.isNaN(inicio.getTime()) ||
      Number.isNaN(fin.getTime())
    ) {
      setError("La fecha u hora seleccionada no es válida.");
      return false;
    }
    if (fin <= inicio) {
      setError(
        "La hora de finalización debe ser posterior a la hora de inicio."
      );
      return false;
    }
    if (formulario.observaciones.length > 2000) {
      setError("Las observaciones no deben superar los 2000 caracteres.");
      return false;
    }
    return true;
  };

  const guardarCita = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (guardando || !validarFormulario()) return;
    setError("");
    setMensaje("");
    setGuardando(true);
    try {
      const fechaHoraInicio = convertirISO(
        formulario.fecha,
        formulario.horaInicio
      );
      const fechaHoraFin = convertirISO(
        formulario.fecha,
        formulario.horaFin
      );
      if (editando !== null) {
        const datos = {
          fechaHoraInicio,
          fechaHoraFin,
          motivo: formulario.motivo,
          observaciones: formulario.observaciones,
        };
        await api(`/citas/${editando}`, {
          method: "PATCH",
          body: JSON.stringify(datos),
        });
        setMensaje("La cita se actualizó correctamente.");
      } else {
        const datos = {
          pacienteId: Number(formulario.pacienteId),
          fechaHoraInicio,
          fechaHoraFin,
          motivo: formulario.motivo,
          observaciones: formulario.observaciones,
        };
        await api("/citas", {
          method: "POST",
          body: JSON.stringify(datos),
        });
        setMensaje("La cita se registró correctamente.");
      }
      setModalAbierto(false);
      setEditando(null);
      setFormulario({ ...formularioInicial });
      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la cita."
      );
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (
    id: number,
    estado: EstadoCita
  ) => {
    if (
      procesandoEstado !== null ||
      estado === "cancelada"
    ) {
      return;
    }
    setError("");
    setMensaje("");
    setProcesandoEstado(id);
    try {
      await api(`/citas/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ estado }),
      });
      setMensaje("El estado de la cita se actualizó correctamente.");
      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el estado."
      );
    } finally {
      setProcesandoEstado(null);
    }
  };

  const solicitarCancelacion = (cita: Cita) => {
    if (
      procesandoEstado !== null ||
      cita.estado === "cancelada" ||
      cita.estado === "completada" ||
      cita.estado === "no_asistio"
    ) {
      return;
    }
    setError("");
    setMensaje("");
    setCitaSeleccionada(cita);
    setModalCancelarAbierto(true);
  };

  const confirmarCancelacion = async () => {
    if (!citaSeleccionada || procesandoEstado !== null) return;
    const id = citaSeleccionada.id;
    setError("");
    setMensaje("");
    setProcesandoEstado(id);
    try {
      await api(`/citas/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ estado: "cancelada" }),
      });
      setModalCancelarAbierto(false);
      setCitaSeleccionada(null);
      setMensaje(
        "La cita se canceló correctamente. El historial se conservó."
      );
      await cargarDatos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cancelar la cita."
      );
    } finally {
      setProcesandoEstado(null);
    }
  };

  const cerrarConfirmacion = () => {
    if (procesandoEstado !== null) return;
    setModalCancelarAbierto(false);
    setCitaSeleccionada(null);
  };

  const pacientesDisponibles = useMemo(() => {
    return [
      ...pacientes.filter((paciente) => paciente.activo),
      ...pacientes.filter(
        (paciente) =>
          !paciente.activo &&
          String(paciente.id) === formulario.pacienteId
      ),
    ];
  }, [pacientes, formulario.pacienteId]);

  const citasFiltradas = useMemo(() => {
    const termino = terminoBusqueda.trim().toLowerCase();
    if (!termino) return citas;
    return citas.filter((cita) => {
      const textoBusqueda = [
        nombrePaciente(cita),
        cita.paciente?.ci ?? "",
        fechaLocal(cita.fechaHoraInicio),
        horaLocal(cita.fechaHoraInicio),
        cita.motivo ?? "",
        cita.observaciones ?? "",
        cita.estado,
        nombreEstado(cita.estado),
        String(cita.id),
      ]
        .join(" ")
        .toLowerCase();
      return textoBusqueda.includes(termino);
    });
  }, [citas, terminoBusqueda]);

  const estadisticas = useMemo(() => {
    return {
      total: citas.length,
      pendientes: citas.filter(
        (cita) => cita.estado === "pendiente"
      ).length,
      confirmadas: citas.filter(
        (cita) => cita.estado === "confirmada"
      ).length,
      completadas: citas.filter(
        (cita) => cita.estado === "completada"
      ).length,
    };
  }, [citas]);

  const cambiarBusqueda = (valor: string) => {
    const nuevosParametros = new URLSearchParams(searchParams);
    if (valor.trim()) {
      nuevosParametros.set("buscar", valor);
    } else {
      nuevosParametros.delete("buscar");
    }
    setSearchParams(nuevosParametros, { replace: true });
  };
  return (
    <div className="citas-container">
      <div className="citas-header">
        <div>
          <h1>Gestión de citas</h1>
          <p>Administra las sesiones y horarios de tus pacientes.</p>
        </div>
        <button
          type="button"
          className="btn-nueva-cita"
          onClick={() => abrirModal()}
          disabled={guardando || procesandoEstado !== null}
        >
          + Nueva cita
        </button>
      </div>
      {!modalAbierto && error && (
        <div className="mensaje-error-cita" role="alert">
          {error}
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Cerrar mensaje"
          >
            ×
          </button>
        </div>
      )}
      {mensaje && (
        <div className="mensaje-exito-cita" role="status">
          {mensaje}
          <button
            type="button"
            onClick={() => setMensaje("")}
            aria-label="Cerrar mensaje"
          >
            ×
          </button>
        </div>
      )}
      <div className="citas-estadisticas">
        <div className="cita-stat">
          <span>Total de citas</span>
          <strong>{estadisticas.total}</strong>
        </div>
        <div className="cita-stat">
          <span>Pendientes</span>
          <strong>{estadisticas.pendientes}</strong>
        </div>
        <div className="cita-stat">
          <span>Confirmadas</span>
          <strong>{estadisticas.confirmadas}</strong>
        </div>
        <div className="cita-stat">
          <span>Completadas</span>
          <strong>{estadisticas.completadas}</strong>
        </div>
      </div>
      <div className="citas-tabla-container">
        <div className="citas-tabla-header">
          <h2>Listado de citas</h2>
          <input
            type="text"
            placeholder="Buscar paciente, CI, fecha o estado..."
            value={terminoBusqueda}
            onChange={(e) => cambiarBusqueda(e.target.value)}
            aria-label="Buscar citas"
          />
        </div>
        <div className="tabla-scroll">
          <table className="tabla-citas">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>Fecha</th>
                <th>Hora</th>
                <th>Tipo de sesión</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={6} className="sin-citas">
                    Cargando citas...
                  </td>
                </tr>
              ) : citasFiltradas.length > 0 ? (
                citasFiltradas.map((cita) => (
                  <tr key={cita.id}>
                    <td>{nombrePaciente(cita)}</td>
                    <td>{fechaLocal(cita.fechaHoraInicio)}</td>
                    <td>
                      {horaLocal(cita.fechaHoraInicio)} -{" "}
                      {horaLocal(cita.fechaHoraFin)}
                    </td>
                    <td>{cita.motivo || "Sin especificar"}</td>
                    <td>
                      <select
                        className={`estado-cita estado-${cita.estado}`}
                        value={cita.estado}
                        disabled={
                          procesandoEstado !== null ||
                          cita.estado === "cancelada"
                        }
                        onChange={(e) =>
                          cambiarEstado(
                            cita.id,
                            e.target.value as EstadoCita
                          )
                        }
                        aria-label={`Estado de la cita de ${nombrePaciente(cita)}`}
                      >
                        {estadosEditables.map((estado) => (
                          <option key={estado} value={estado}>
                            {nombreEstado(estado)}
                          </option>
                        ))}
                        {cita.estado === "cancelada" && (
                          <option value="cancelada">
                            Cancelada
                          </option>
                        )}
                      </select>
                    </td>
                    <td>
                      <div className="acciones-cita">
                        <button
                          type="button"
                          className="btn-editar-cita"
                          onClick={() => abrirModal(cita)}
                          disabled={procesandoEstado !== null}
                        >
                          Editar
                        </button>
                        {cita.estado !== "cancelada" &&
                          cita.estado !== "completada" &&
                          cita.estado !== "no_asistio" && (
                            <button
                              type="button"
                              className="btn-cancelar-cita"
                              onClick={() =>
                                solicitarCancelacion(cita)
                              }
                              disabled={procesandoEstado !== null}
                            >
                              Cancelar
                            </button>
                          )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="sin-citas">
                    {citas.length === 0
                      ? "Todavía no hay citas registradas."
                      : "No hay citas que coincidan con la búsqueda."}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {modalAbierto && (
        <div className="modal-fondo-cita">
          <div
            className="modal-cita"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-modal-cita"
          >
            <div className="modal-cita-header">
              <h2 id="titulo-modal-cita">
                {editando !== null
                  ? "Editar cita"
                  : "Registrar nueva cita"}
              </h2>
              <button
                type="button"
                onClick={cerrarModal}
                disabled={guardando}
                aria-label="Cerrar"
              >
                ×
              </button>
            </div>
            {error && (
              <div className="mensaje-error-cita" role="alert">
                {error}
              </div>
            )}
            <form onSubmit={guardarCita}>
              <div className="campo-cita">
                <label htmlFor="paciente-cita">
                  Nombre del paciente
                </label>
                <select
                  id="paciente-cita"
                  required
                  value={formulario.pacienteId}
                  disabled={editando !== null || guardando}
                  onChange={(e) =>
                    actualizarCampo("pacienteId", e.target.value)
                  }
                >
                  <option value="">
                    Seleccionar paciente
                  </option>
                  {pacientesDisponibles.map((paciente) => (
                    <option
                      key={paciente.id}
                      value={paciente.id}
                    >
                      {paciente.nombres} {paciente.apellidos}
                      {!paciente.activo ? " (Inactivo)" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-grid-cita">
                <div className="campo-cita">
                  <label htmlFor="fecha-cita">Fecha</label>
                  <input
                    id="fecha-cita"
                    type="date"
                    required
                    disabled={guardando}
                    value={formulario.fecha}
                    onChange={(e) =>
                      actualizarCampo("fecha", e.target.value)
                    }
                  />
                </div>
                <div className="campo-cita">
                  <label htmlFor="hora-inicio-cita">
                    Hora de inicio
                  </label>
                  <input
                    id="hora-inicio-cita"
                    type="time"
                    required
                    disabled={guardando}
                    value={formulario.horaInicio}
                    onChange={(e) =>
                      actualizarCampo("horaInicio", e.target.value)
                    }
                  />
                </div>
                <div className="campo-cita">
                  <label htmlFor="hora-fin-cita">
                    Hora de finalización
                  </label>
                  <input
                    id="hora-fin-cita"
                    type="time"
                    required
                    disabled={guardando}
                    value={formulario.horaFin}
                    onChange={(e) =>
                      actualizarCampo("horaFin", e.target.value)
                    }
                  />
                </div>
              </div>
              <div className="campo-cita">
                <label htmlFor="motivo-cita">
                  Tipo de sesión / Motivo
                </label>
                <select
                  id="motivo-cita"
                  disabled={guardando}
                  value={formulario.motivo}
                  onChange={(e) =>
                    actualizarCampo("motivo", e.target.value)
                  }
                >
                  <option>Fisioterapia general</option>
                  <option>Rehabilitación deportiva</option>
                  <option>Masoterapia</option>
                  <option>Electroterapia</option>
                  <option>Evaluación inicial</option>
                </select>
              </div>
              <div className="campo-cita">
                <label htmlFor="observaciones-cita">
                  Observaciones
                </label>
                <textarea
                  id="observaciones-cita"
                  maxLength={2000}
                  disabled={guardando}
                  value={formulario.observaciones}
                  onChange={(e) =>
                    actualizarCampo(
                      "observaciones",
                      e.target.value
                    )
                  }
                  placeholder="Detalles adicionales de la cita..."
                />
                <small>
                  {formulario.observaciones.length}/2000 caracteres
                </small>
              </div>
              <div className="acciones-modal-cita">
                <button
                  type="button"
                  className="btn-cerrar-cita"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Volver
                </button>
                <button
                  type="submit"
                  className="btn-guardar-cita"
                  disabled={guardando}
                >
                  {guardando
                    ? "Guardando..."
                    : editando !== null
                      ? "Guardar cambios"
                      : "Guardar cita"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {modalCancelarAbierto && citaSeleccionada && (
        <div className="modal-fondo-cita">
          <div
            className="modal-confirmacion-cita"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion-cita"
          >
            <div className="icono-confirmacion-cita">!</div>
            <h2 id="titulo-confirmacion-cita">
              ¿Cancelar esta cita?
            </h2>
            <p>
              Estás por cancelar la cita de{" "}
              <strong>
                {nombrePaciente(citaSeleccionada)}
              </strong>.
              <br />
              La cita no se eliminará y permanecerá en el historial.
            </p>
            {error && (
              <div className="mensaje-error-cita" role="alert">
                {error}
              </div>
            )}
            <div className="acciones-confirmacion-cita">
              <button
                type="button"
                className="btn-cerrar-cita"
                onClick={cerrarConfirmacion}
                disabled={procesandoEstado !== null}
              >
                Volver
              </button>
              <button
                type="button"
                className="btn-confirmar-cancelacion-cita"
                onClick={confirmarCancelacion}
                disabled={procesandoEstado !== null}
              >
                {procesandoEstado === citaSeleccionada.id
                  ? "Cancelando..."
                  : "Sí, cancelar cita"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Citas;