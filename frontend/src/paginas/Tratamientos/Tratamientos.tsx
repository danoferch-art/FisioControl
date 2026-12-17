import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  ClipboardList,
  BookOpen,
  CalendarDays,
  User,
  Clock,
  X,
} from "lucide-react";
import { api } from "../../servicios/api";
import { useSearchParams } from "react-router-dom";
import "./Tratamientos.css";
type EstadoAsignacion =
  | "planificado"
  | "en_curso"
  | "finalizado"
  | "suspendido";
type Pestaña = "catalogo" | "asignaciones";
type AccionConfirmacion =
  | {
      tipo: "estado";
      id: number;
      activo: boolean;
    }
  | {
      tipo: "eliminar-tratamiento";
      id: number;
    }
  | {
      tipo: "eliminar-asignacion";
      id: number;
    };
interface Tratamiento {
  id: number;
  nombre: string;
  descripcion: string | null;
  duracionMinutos: number;
  recomendaciones: string | null;
  activo: boolean;
}
interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  ci: string;
  activo: boolean;
}
interface PacienteTratamiento {
  id: number;
  pacienteId: number;
  tratamientoId: number;
  fechaInicio: string;
  fechaFin: string | null;
  estado: EstadoAsignacion;
  objetivos: string | null;
  observaciones: string | null;
  paciente?: Paciente;
  tratamiento?: Tratamiento;
}
interface FormularioTratamiento {
  nombre: string;
  descripcion: string;
  duracionMinutos: string;
  recomendaciones: string;
  activo: boolean;
}
interface FormularioAsignacion {
  pacienteId: string;
  tratamientoId: string;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoAsignacion;
  objetivos: string;
  observaciones: string;
}
const formularioTratamientoInicial: FormularioTratamiento = {
  nombre: "",
  descripcion: "",
  duracionMinutos: "30",
  recomendaciones: "",
  activo: true,
};
const fechaLocalHoy = (): string => {
  const fecha = new Date();
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${anio}-${mes}-${dia}`;
};
const formularioAsignacionInicial: FormularioAsignacion = {
  pacienteId: "",
  tratamientoId: "",
  fechaInicio: fechaLocalHoy(),
  fechaFin: "",
  estado: "planificado",
  objetivos: "",
  observaciones: "",
};
const obtenerLista = (respuesta: any): any[] => {
  if (Array.isArray(respuesta)) return respuesta;
  if (Array.isArray(respuesta?.data)) return respuesta.data;
  if (Array.isArray(respuesta?.pacientes)) return respuesta.pacientes;
  if (Array.isArray(respuesta?.tratamientos)) return respuesta.tratamientos;
  if (Array.isArray(respuesta?.asignaciones)) return respuesta.asignaciones;
  return [];
};
const normalizarFecha = (fecha?: string | null): string => {
  return fecha ? String(fecha).slice(0, 10) : "";
};
const nombrePaciente = (paciente?: Paciente): string => {
  if (!paciente) return "Paciente no disponible";
  return `${paciente.nombres ?? ""} ${paciente.apellidos ?? ""}`.trim();
};
const obtenerTextoEstado = (estado: EstadoAsignacion): string => {
  const estados: Record<EstadoAsignacion, string> = {
    planificado: "Planificado",
    en_curso: "En curso",
    finalizado: "Finalizado",
    suspendido: "Suspendido",
  };
  return estados[estado] ?? "Sin estado";
};
const Tratamientos = () => {
  const [pestana, setPestana] = useState<Pestaña>("catalogo");
  const [searchParams, setSearchParams] = useSearchParams();
  const busqueda = searchParams.get("buscar") ?? "";
  const cambiarBusqueda = (valor: string) => {
    const nuevosParametros = new URLSearchParams(searchParams);
    if (valor.trim()) {
      nuevosParametros.set("buscar", valor);
    } else {
      nuevosParametros.delete("buscar");
    }
    setSearchParams(nuevosParametros, { replace: true });
  };
  const [tratamientos, setTratamientos] = useState<Tratamiento[]>([]);
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [asignaciones, setAsignaciones] = useState<PacienteTratamiento[]>([]);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
  const [cargandoAsignaciones, setCargandoAsignaciones] = useState(true);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [modalCatalogoAbierto, setModalCatalogoAbierto] = useState(false);
  const [editandoTratamiento, setEditandoTratamiento] = useState<number | null>(
    null
  );
  const [formularioTratamiento, setFormularioTratamiento] =
    useState<FormularioTratamiento>({
      ...formularioTratamientoInicial,
    });
  const [guardandoTratamiento, setGuardandoTratamiento] = useState(false);
  const [modalAsignacionAbierto, setModalAsignacionAbierto] = useState(false);
  const [editandoAsignacion, setEditandoAsignacion] = useState<number | null>(
    null
  );
  const [formularioAsignacion, setFormularioAsignacion] =
    useState<FormularioAsignacion>({
      ...formularioAsignacionInicial,
    });
  const [guardandoAsignacion, setGuardandoAsignacion] = useState(false);
  const [accionConfirmacion, setAccionConfirmacion] =
    useState<AccionConfirmacion | null>(null);
  const [procesandoConfirmacion, setProcesandoConfirmacion] = useState(false);
  const cargarTratamientos = async (): Promise<boolean> => {
    try {
      setCargandoCatalogo(true);
      const respuesta = await api<any>("/tratamientos");
      const lista = obtenerLista(respuesta);
      setTratamientos(
        lista.map((t: any) => ({
          ...t,
          descripcion: t.descripcion ?? "",
          recomendaciones: t.recomendaciones ?? "",
          duracionMinutos: Number(t.duracionMinutos ?? 30),
          activo: t.activo ?? true,
        }))
      );
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los tratamientos."
      );
      return false;
    } finally {
      setCargandoCatalogo(false);
    }
  };
  const cargarPacientes = async (): Promise<boolean> => {
    try {
      const respuesta = await api<any>("/pacientes");
      const lista = obtenerLista(respuesta);
      setPacientes(
        lista.map((p: any) => ({
          ...p,
          activo: p.activo ?? true,
        }))
      );
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los pacientes."
      );
      return false;
    }
  };
  const cargarAsignaciones = async (): Promise<boolean> => {
    try {
      setCargandoAsignaciones(true);
      const respuesta = await api<any>("/paciente-tratamientos");
      const lista = obtenerLista(respuesta);
      setAsignaciones(
        lista.map((a: any) => ({
          ...a,
          fechaInicio: normalizarFecha(a.fechaInicio),
          fechaFin: normalizarFecha(a.fechaFin),
          objetivos: a.objetivos ?? "",
          observaciones: a.observaciones ?? "",
        }))
      );
      return true;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar las asignaciones."
      );
      return false;
    } finally {
      setCargandoAsignaciones(false);
    }
  };
  useEffect(() => {
    void cargarTratamientos();
    void cargarPacientes();
    void cargarAsignaciones();
  }, []);
  const tratamientosFiltrados = useMemo(() => {
    const termino = busqueda.toLowerCase().trim();
    return tratamientos.filter((t) =>
      `
        ${t.nombre}
        ${t.descripcion ?? ""}
        ${t.recomendaciones ?? ""}
        ${t.duracionMinutos ?? ""}
      `
        .toLowerCase()
        .includes(termino)
    );
  }, [tratamientos, busqueda]);
  const tratamientosActivos = tratamientos.filter((t) => t.activo).length;
  const tratamientosInactivos = tratamientos.filter((t) => !t.activo).length;
  const asignacionesFiltradas = useMemo(() => {
    const termino = busqueda.toLowerCase().trim();
    return asignaciones.filter((a) => {
      const paciente = nombrePaciente(a.paciente);
      const tratamiento = a.tratamiento?.nombre ?? "";
      const estado = a.estado ?? "";
      return `
        ${paciente}
        ${tratamiento}
        ${estado}
        ${obtenerTextoEstado(a.estado)}
        ${a.objetivos ?? ""}
        ${a.observaciones ?? ""}
        ${a.fechaInicio ?? ""}
        ${a.fechaFin ?? ""}
      `
        .toLowerCase()
        .includes(termino);
    });
  }, [asignaciones, busqueda]);
  const estadisticasAsignaciones = useMemo(
    () => ({
      total: asignaciones.length,
      planificados: asignaciones.filter(
        (a) => a.estado === "planificado"
      ).length,
      enCurso: asignaciones.filter((a) => a.estado === "en_curso").length,
      finalizados: asignaciones.filter(
        (a) => a.estado === "finalizado"
      ).length,
      suspendidos: asignaciones.filter(
        (a) => a.estado === "suspendido"
      ).length,
    }),
    [asignaciones]
  );
  const abrirModalTratamiento = (tratamiento?: Tratamiento) => {
    setError("");
    setMensaje("");
    if (tratamiento) {
      setEditandoTratamiento(tratamiento.id);
      setFormularioTratamiento({
        nombre: tratamiento.nombre,
        descripcion: tratamiento.descripcion ?? "",
        duracionMinutos: String(tratamiento.duracionMinutos),
        recomendaciones: tratamiento.recomendaciones ?? "",
        activo: tratamiento.activo,
      });
    } else {
      setEditandoTratamiento(null);
      setFormularioTratamiento({ ...formularioTratamientoInicial });
    }
    setModalCatalogoAbierto(true);
  };
  const cerrarModalTratamiento = () => {
    if (guardandoTratamiento) return;
    setModalCatalogoAbierto(false);
    setEditandoTratamiento(null);
    setFormularioTratamiento({ ...formularioTratamientoInicial });
    setError("");
  };
  const guardarTratamiento = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (guardandoTratamiento) return;
    const nombre = formularioTratamiento.nombre.trim();
    const duracion = Number(formularioTratamiento.duracionMinutos);
    if (!nombre) {
      setError("El nombre del tratamiento es obligatorio.");
      return;
    }
    if (nombre.length > 150) {
      setError("El nombre no puede superar los 150 caracteres.");
      return;
    }
    if (
      !Number.isInteger(duracion) ||
      duracion < 1 ||
      duracion > 65535
    ) {
      setError("La duración debe ser un número entre 1 y 65535 minutos.");
      return;
    }
    const datos = {
      nombre,
      descripcion: formularioTratamiento.descripcion.trim() || null,
      duracionMinutos: duracion,
      recomendaciones:
        formularioTratamiento.recomendaciones.trim() || null,
      activo: formularioTratamiento.activo,
    };
    try {
      setGuardandoTratamiento(true);
      setError("");
      setMensaje("");
      const editando = editandoTratamiento !== null;
      if (editando) {
        await api(`/tratamientos/${editandoTratamiento}`, {
          method: "PATCH",
          body: JSON.stringify(datos),
        });
      } else {
        await api("/tratamientos", {
          method: "POST",
          body: JSON.stringify(datos),
        });
      }
      setModalCatalogoAbierto(false);
      setEditandoTratamiento(null);
      setFormularioTratamiento({ ...formularioTratamientoInicial });
      setMensaje(
        editando
          ? "Tratamiento actualizado correctamente."
          : "Tratamiento registrado correctamente."
      );
      await cargarTratamientos();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar el tratamiento."
      );
    } finally {
      setGuardandoTratamiento(false);
    }
  };
  const solicitarCambioEstado = (tratamiento: Tratamiento) => {
    setError("");
    setMensaje("");
    setAccionConfirmacion({
      tipo: "estado",
      id: tratamiento.id,
      activo: tratamiento.activo,
    });
  };
  const solicitarEliminarTratamiento = (id: number) => {
    setError("");
    setMensaje("");
    setAccionConfirmacion({
      tipo: "eliminar-tratamiento",
      id,
    });
  };
  const solicitarEliminarAsignacion = (id: number) => {
    setError("");
    setMensaje("");
    setAccionConfirmacion({
      tipo: "eliminar-asignacion",
      id,
    });
  };
  const cerrarConfirmacion = () => {
    if (procesandoConfirmacion) return;
    setAccionConfirmacion(null);
    setError("");
  };
  const confirmarAccion = async () => {
    if (!accionConfirmacion || procesandoConfirmacion) return;
    const accion = accionConfirmacion;
    try {
      setProcesandoConfirmacion(true);
      setError("");
      setMensaje("");
      if (accion.tipo === "estado") {
        await api(`/tratamientos/${accion.id}`, {
          method: "PATCH",
          body: JSON.stringify({
            activo: !accion.activo,
          }),
        });
        const recargaCorrecta = await cargarTratamientos();
        setMensaje(
          recargaCorrecta
            ? accion.activo
              ? "Tratamiento desactivado correctamente."
              : "Tratamiento activado correctamente."
            : "El estado se actualizó, pero no se pudo refrescar el catálogo."
        );
      }
      if (accion.tipo === "eliminar-tratamiento") {
        await api(`/tratamientos/${accion.id}`, {
          method: "DELETE",
        });
        const recargaCorrecta = await cargarTratamientos();
        await cargarAsignaciones();
        setMensaje(
          recargaCorrecta
            ? "Tratamiento eliminado correctamente."
            : "El tratamiento se eliminó, pero no se pudo refrescar el catálogo."
        );
      }
      if (accion.tipo === "eliminar-asignacion") {
        await api(`/paciente-tratamientos/${accion.id}`, {
          method: "DELETE",
        });
        const recargaCorrecta = await cargarAsignaciones();
        setMensaje(
          recargaCorrecta
            ? "Asignación eliminada correctamente."
            : "La asignación se eliminó, pero no se pudo actualizar el listado."
        );
      }
      setAccionConfirmacion(null);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo completar la operación."
      );
    } finally {
      setProcesandoConfirmacion(false);
    }
  };
  const abrirModalAsignacion = (asignacion?: PacienteTratamiento) => {
    setError("");
    setMensaje("");
    if (asignacion) {
      setEditandoAsignacion(asignacion.id);
      setFormularioAsignacion({
        pacienteId: String(asignacion.pacienteId),
        tratamientoId: String(asignacion.tratamientoId),
        fechaInicio: normalizarFecha(asignacion.fechaInicio),
        fechaFin: normalizarFecha(asignacion.fechaFin),
        estado: asignacion.estado,
        objetivos: asignacion.objetivos ?? "",
        observaciones: asignacion.observaciones ?? "",
      });
    } else {
      setEditandoAsignacion(null);
      setFormularioAsignacion({
        ...formularioAsignacionInicial,
        fechaInicio: fechaLocalHoy(),
      });
    }
    setModalAsignacionAbierto(true);
  };
  const cerrarModalAsignacion = () => {
    if (guardandoAsignacion) return;
    setModalAsignacionAbierto(false);
    setEditandoAsignacion(null);
    setFormularioAsignacion({
      ...formularioAsignacionInicial,
      fechaInicio: fechaLocalHoy(),
    });
    setError("");
  };
  const guardarAsignacion = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (guardandoAsignacion) return;
    const pacienteId = Number(formularioAsignacion.pacienteId);
    const tratamientoId = Number(formularioAsignacion.tratamientoId);
    if (!pacienteId || !tratamientoId) {
      setError("Selecciona un paciente y un tratamiento.");
      return;
    }
    if (!formularioAsignacion.fechaInicio) {
      setError("La fecha de inicio es obligatoria.");
      return;
    }
    if (
      formularioAsignacion.fechaFin &&
      formularioAsignacion.fechaFin < formularioAsignacion.fechaInicio
    ) {
      setError("La fecha de finalización no puede ser anterior al inicio.");
      return;
    }
    const datos = {
      fechaInicio: formularioAsignacion.fechaInicio,
      fechaFin: formularioAsignacion.fechaFin || null,
      estado: formularioAsignacion.estado,
      objetivos: formularioAsignacion.objetivos.trim() || null,
      observaciones: formularioAsignacion.observaciones.trim() || null,
      ...(editandoAsignacion === null
        ? { pacienteId, tratamientoId }
        : {}),
    };
    try {
      setGuardandoAsignacion(true);
      setError("");
      setMensaje("");
      const editando = editandoAsignacion !== null;
      if (editando) {
        await api(`/paciente-tratamientos/${editandoAsignacion}`, {
          method: "PATCH",
          body: JSON.stringify(datos),
        });
      } else {
        await api("/paciente-tratamientos", {
          method: "POST",
          body: JSON.stringify(datos),
        });
      }
      setModalAsignacionAbierto(false);
      setEditandoAsignacion(null);
      setFormularioAsignacion({
        ...formularioAsignacionInicial,
        fechaInicio: fechaLocalHoy(),
      });
      const recargaCorrecta = await cargarAsignaciones();
      setMensaje(
        editando
          ? recargaCorrecta
            ? "Asignación actualizada correctamente."
            : "La asignación se actualizó, pero no se pudo refrescar el listado."
          : recargaCorrecta
            ? "Tratamiento asignado correctamente."
            : "El tratamiento se asignó, pero no se pudo refrescar el listado."
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la asignación."
      );
    } finally {
      setGuardandoAsignacion(false);
    }
  };
  return (
    <div className="tratamientos-container">
      <div className="tratamientos-header">
        <div>
          <h1>Gestión de tratamientos</h1>
          <p>
            Administra el catálogo y los tratamientos asignados a tus pacientes.
          </p>
        </div>
        <button
          className="btn-nuevo-tratamiento"
          onClick={() =>
            pestana === "catalogo"
              ? abrirModalTratamiento()
              : abrirModalAsignacion()
          }
        >
          <Plus size={18} />
          {pestana === "catalogo"
            ? "Nuevo tratamiento"
            : "Nueva asignación"}
        </button>
      </div>
      {}
      <div className="tratamientos-pestanas">
        <button
          className={pestana === "catalogo" ? "pestana-activa" : ""}
          onClick={() => {
            setPestana("catalogo");
            setError("");
            setMensaje("");
          }}
        >
          <BookOpen size={18} />
          Catálogo
        </button>
        <button
          className={pestana === "asignaciones" ? "pestana-activa" : ""}
          onClick={() => {
            setPestana("asignaciones");
            setError("");
            setMensaje("");
          }}
        >
          <ClipboardList size={18} />
          Asignaciones
        </button>
      </div>
      {}
      {error &&
        !modalCatalogoAbierto &&
        !modalAsignacionAbierto &&
        !accionConfirmacion && (
        <div className="mensaje-error-tratamiento" role="alert">
          <XCircle size={18} />
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            aria-label="Cerrar mensaje de error"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {mensaje && (
        <div className="mensaje-exito-tratamiento" role="status">
          <CheckCircle size={18} />
          <span>{mensaje}</span>
          <button
            type="button"
            onClick={() => setMensaje("")}
            aria-label="Cerrar mensaje"
          >
            <X size={16} />
          </button>
        </div>
      )}
      {}
      {pestana === "catalogo" && (
        <>
          <div className="tratamientos-estadisticas">
            <div className="tratamiento-stat">
              <span>Total de tratamientos</span>
              <h2>{tratamientos.length}</h2>
            </div>
            <div className="tratamiento-stat">
              <span>Tratamientos activos</span>
              <h2>{tratamientosActivos}</h2>
            </div>
            <div className="tratamiento-stat">
              <span>Tratamientos inactivos</span>
              <h2>{tratamientosInactivos}</h2>
            </div>
          </div>
          <div className="tratamientos-listado">
            <div className="tratamientos-listado-header">
              <div>
                <h2>Catálogo de tratamientos</h2>
                <p>Tipos de tratamientos disponibles en el sistema.</p>
              </div>
              <div className="buscador-tratamientos">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Buscar tratamiento..."
                  value={busqueda}
                  onChange={(e) => cambiarBusqueda(e.target.value)}
                />
              </div>
            </div>
            {cargandoCatalogo ? (
              <div className="sin-tratamientos">
                Cargando tratamientos...
              </div>
            ) : tratamientosFiltrados.length > 0 ? (
              <div className="tratamientos-grid">
                {tratamientosFiltrados.map((t) => (
                  <article className="tratamiento-card" key={t.id}>
                    <div className="tratamiento-card-header">
                      <div className="tratamiento-icono">
                        <BookOpen size={21} />
                      </div>
                      <span
                        className={`tratamiento-estado ${
                          t.activo ? "estado-activo" : "estado-inactivo"
                        }`}
                      >
                        {t.activo ? "Activo" : "Inactivo"}
                      </span>
                    </div>
                    <h3 className="tratamiento-etiqueta">{t.nombre}</h3>
                    <p className="tratamiento-descripcion">
                      {t.descripcion || "Sin descripción registrada."}
                    </p>
                    <div className="tratamiento-duracion">
                      <Clock size={16} />
                      <span>{t.duracionMinutos} minutos</span>
                    </div>
                    {t.recomendaciones && (
                      <div className="tratamiento-recomendaciones">
                        <strong>Recomendaciones</strong>
                        <p>{t.recomendaciones}</p>
                      </div>
                    )}
                    <div className="tratamiento-acciones">
                      <button
                        className="btn-editar-tratamiento"
                        onClick={() => abrirModalTratamiento(t)}
                      >
                        <Pencil size={15} />
                        Editar
                      </button>
                      <button
                        className={
                          t.activo
                            ? "btn-desactivar-tratamiento"
                            : "btn-activar-tratamiento"
                        }
                        onClick={() => solicitarCambioEstado(t)}
                      >
                        {t.activo ? (
                          <XCircle size={15} />
                        ) : (
                          <CheckCircle size={15} />
                        )}
                        {t.activo ? "Desactivar" : "Activar"}
                      </button>
                      <button
                        className="btn-eliminar-tratamiento"
                        onClick={() => solicitarEliminarTratamiento(t.id)}
                        title="Eliminar tratamiento"
                        aria-label={`Eliminar ${t.nombre}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="sin-tratamientos">
                {busqueda.trim()
                  ? "No se encontraron tratamientos."
                  : "Todavía no hay tratamientos registrados."}
              </div>
            )}
          </div>
        </>
      )}
      {}
      {pestana === "asignaciones" && (
        <>
          <div className="asignaciones-estadisticas">
            <div className="asignacion-stat">
              <span>Total</span>
              <h2>{estadisticasAsignaciones.total}</h2>
            </div>
            <div className="asignacion-stat">
              <span>Planificados</span>
              <h2>{estadisticasAsignaciones.planificados}</h2>
            </div>
            <div className="asignacion-stat">
              <span>En curso</span>
              <h2>{estadisticasAsignaciones.enCurso}</h2>
            </div>
            <div className="asignacion-stat">
              <span>Finalizados</span>
              <h2>{estadisticasAsignaciones.finalizados}</h2>
            </div>
            <div className="asignacion-stat">
              <span>Suspendidos</span>
              <h2>{estadisticasAsignaciones.suspendidos}</h2>
            </div>
          </div>
          <div className="tratamientos-listado">
            <div className="tratamientos-listado-header">
              <div>
                <h2>Tratamientos por paciente</h2>
                <p>
                  Consulta y administra los tratamientos asignados a tus
                  pacientes.
                </p>
              </div>
              <div className="buscador-tratamientos">
                <Search size={18} />
                <input
                  type="text"
                  placeholder="Buscar paciente o tratamiento..."
                  value={busqueda}
                  onChange={(e) => cambiarBusqueda(e.target.value)}
                />
              </div>
            </div>
            {cargandoAsignaciones ? (
              <div className="sin-tratamientos">
                Cargando asignaciones...
              </div>
            ) : asignacionesFiltradas.length > 0 ? (
              <div className="asignaciones-grid">
                {asignacionesFiltradas.map((a) => (
                  <article className="asignacion-card" key={a.id}>
                    <div className="asignacion-card-header">
                      <div className="asignacion-icono">
                        <ClipboardList size={21} />
                      </div>
                      <span
                        className={`estado-asignacion estado-${a.estado}`}
                      >
                        {obtenerTextoEstado(a.estado)}
                      </span>
                    </div>
                    <h3>{a.tratamiento?.nombre ?? "Tratamiento eliminado"}</h3>
                    <div className="asignacion-paciente">
                      <User size={16} />
                      <strong>{nombrePaciente(a.paciente)}</strong>
                    </div>
                    <div className="asignacion-fechas">
                      <div>
                        <CalendarDays size={15} />
                        <span>
                          Inicio: {a.fechaInicio || "No registrado"}
                        </span>
                      </div>
                      <div>
                        <CalendarDays size={15} />
                        <span>
                          Fin: {a.fechaFin || "Sin fecha definida"}
                        </span>
                      </div>
                    </div>
                    {a.objetivos && (
                      <div className="asignacion-detalle">
                        <strong>Objetivos</strong>
                        <p>{a.objetivos}</p>
                      </div>
                    )}
                    {a.observaciones && (
                      <div className="asignacion-detalle">
                        <strong>Observaciones</strong>
                        <p>{a.observaciones}</p>
                      </div>
                    )}
                    <div className="asignacion-acciones">
                      <button
                        className="btn-editar-tratamiento"
                        onClick={() => abrirModalAsignacion(a)}
                      >
                        <Pencil size={15} />
                        Editar
                      </button>
                      <button
                        className="btn-eliminar-tratamiento"
                        onClick={() => solicitarEliminarAsignacion(a.id)}
                        title="Eliminar asignación"
                      >
                        <Trash2 size={16} />
                        Eliminar
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="sin-tratamientos">
                {busqueda.trim()
                  ? "No se encontraron asignaciones."
                  : "Todavía no hay tratamientos asignados a pacientes."}
              </div>
            )}
          </div>
        </>
      )}
      {}
      {modalCatalogoAbierto && (
        <div className="modal-fondo-tratamiento">
          <div className="modal-tratamiento">
            <div className="modal-tratamiento-header">
              <div>
                <h2>
                  {editandoTratamiento !== null
                    ? "Editar tratamiento"
                    : "Nuevo tratamiento"}
                </h2>
                <p>Completa la información del tratamiento.</p>
              </div>
              <button
                type="button"
                className="btn-cerrar-tratamiento"
                onClick={cerrarModalTratamiento}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={guardarTratamiento}>
              {error && (
                <div className="mensaje-error-tratamiento" role="alert">
                  <XCircle size={18} />
                  <span>{error}</span>
                </div>
              )}
              <div className="campo-tratamiento">
                <label>Nombre del tratamiento</label>
                <input
                  required
                  maxLength={150}
                  value={formularioTratamiento.nombre}
                  onChange={(e) =>
                    setFormularioTratamiento({
                      ...formularioTratamiento,
                      nombre: e.target.value,
                    })
                  }
                  placeholder="Ej. Fisioterapia deportiva"
                />
              </div>
              <div className="campo-tratamiento">
                <label>Descripción</label>
                <textarea
                  rows={3}
                  value={formularioTratamiento.descripcion}
                  onChange={(e) =>
                    setFormularioTratamiento({
                      ...formularioTratamiento,
                      descripcion: e.target.value,
                    })
                  }
                  placeholder="Describe el tratamiento..."
                />
              </div>
              <div className="campo-tratamiento">
                <label>Duración en minutos</label>
                <input
                  type="number"
                  min="1"
                  max="65535"
                  required
                  value={formularioTratamiento.duracionMinutos}
                  onChange={(e) =>
                    setFormularioTratamiento({
                      ...formularioTratamiento,
                      duracionMinutos: e.target.value,
                    })
                  }
                />
              </div>
              <div className="campo-tratamiento">
                <label>Recomendaciones</label>
                <textarea
                  rows={3}
                  value={formularioTratamiento.recomendaciones}
                  onChange={(e) =>
                    setFormularioTratamiento({
                      ...formularioTratamiento,
                      recomendaciones: e.target.value,
                    })
                  }
                  placeholder="Recomendaciones para el tratamiento..."
                />
              </div>
              <label className="tratamiento-checkbox">
                <input
                  type="checkbox"
                  checked={formularioTratamiento.activo}
                  onChange={(e) =>
                    setFormularioTratamiento({
                      ...formularioTratamiento,
                      activo: e.target.checked,
                    })
                  }
                />
                Tratamiento activo
              </label>
              <div className="acciones-modal-tratamiento">
                <button
                  type="button"
                  className="btn-cancelar-tratamiento"
                  onClick={cerrarModalTratamiento}
                  disabled={guardandoTratamiento}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-guardar-tratamiento"
                  disabled={guardandoTratamiento}
                >
                  {guardandoTratamiento
                    ? "Guardando..."
                    : editandoTratamiento !== null
                      ? "Guardar cambios"
                      : "Registrar tratamiento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {}
      {modalAsignacionAbierto && (
        <div className="modal-fondo-tratamiento">
          <div className="modal-tratamiento modal-asignacion">
            <div className="modal-tratamiento-header">
              <div>
                <h2>
                  {editandoAsignacion !== null
                    ? "Editar asignación"
                    : "Asignar tratamiento"}
                </h2>
                <p>
                  Registra el tratamiento que recibirá el paciente.
                </p>
              </div>
              <button
                type="button"
                className="btn-cerrar-tratamiento"
                onClick={cerrarModalAsignacion}
              >
                <X size={20} />
              </button>
            </div>
            <form onSubmit={guardarAsignacion}>
              {error && (
                <div className="mensaje-error-tratamiento" role="alert">
                  <XCircle size={18} />
                  <span>{error}</span>
                </div>
              )}
              <div className="campo-tratamiento">
                <label>Paciente</label>
                <select
                  required
                  value={formularioAsignacion.pacienteId}
                  disabled={editandoAsignacion !== null}
                  onChange={(e) =>
                    setFormularioAsignacion({
                      ...formularioAsignacion,
                      pacienteId: e.target.value,
                    })
                  }
                >
                  <option value="">Seleccionar paciente</option>
                  {pacientes
                    .filter(
                      (p) =>
                        p.activo ||
                        Number(formularioAsignacion.pacienteId) === p.id
                    )
                    .map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nombres} {p.apellidos} — CI: {p.ci}
                      </option>
                    ))}
                </select>
                {editandoAsignacion !== null && (
                  <small>
                    El paciente de una asignación existente no se puede cambiar.
                  </small>
                )}
              </div>
              <div className="campo-tratamiento">
                <label>Tratamiento</label>
                <select
                  required
                  value={formularioAsignacion.tratamientoId}
                  disabled={editandoAsignacion !== null}
                  onChange={(e) =>
                    setFormularioAsignacion({
                      ...formularioAsignacion,
                      tratamientoId: e.target.value,
                    })
                  }
                >
                  <option value="">Seleccionar tratamiento</option>
                  {editandoAsignacion !== null &&
                    !tratamientos.some(
                      (t) =>
                        t.id === Number(formularioAsignacion.tratamientoId)
                    ) && (
                      <option value={formularioAsignacion.tratamientoId}>
                        Tratamiento eliminado
                      </option>
                    )}
                  {tratamientos
                    .filter(
                      (t) =>
                        t.activo ||
                        Number(formularioAsignacion.tratamientoId) === t.id
                    )
                    .map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.nombre}
                      </option>
                    ))}
                </select>
                {editandoAsignacion !== null && (
                  <small>
                    El tratamiento asignado no se puede cambiar.
                  </small>
                )}
              </div>
              <div className="asignacion-form-grid">
                <div className="campo-tratamiento">
                  <label>Fecha de inicio</label>
                  <input
                    type="date"
                    required
                    value={formularioAsignacion.fechaInicio}
                    onChange={(e) =>
                      setFormularioAsignacion({
                        ...formularioAsignacion,
                        fechaInicio: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="campo-tratamiento">
                  <label>Fecha de finalización</label>
                  <input
                    type="date"
                    min={formularioAsignacion.fechaInicio}
                    value={formularioAsignacion.fechaFin}
                    onChange={(e) =>
                      setFormularioAsignacion({
                        ...formularioAsignacion,
                        fechaFin: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="campo-tratamiento">
                <label>Estado del tratamiento</label>
                <select
                  value={formularioAsignacion.estado}
                  onChange={(e) =>
                    setFormularioAsignacion({
                      ...formularioAsignacion,
                      estado: e.target.value as EstadoAsignacion,
                    })
                  }
                >
                  <option value="planificado">Planificado</option>
                  <option value="en_curso">En curso</option>
                  <option value="finalizado">Finalizado</option>
                  <option value="suspendido">Suspendido</option>
                </select>
              </div>
              <div className="campo-tratamiento">
                <label>Objetivos</label>
                <textarea
                  rows={3}
                  value={formularioAsignacion.objetivos}
                  onChange={(e) =>
                    setFormularioAsignacion({
                      ...formularioAsignacion,
                      objetivos: e.target.value,
                    })
                  }
                  placeholder="Objetivos que se desean alcanzar..."
                />
              </div>
              <div className="campo-tratamiento">
                <label>Observaciones</label>
                <textarea
                  rows={3}
                  value={formularioAsignacion.observaciones}
                  onChange={(e) =>
                    setFormularioAsignacion({
                      ...formularioAsignacion,
                      observaciones: e.target.value,
                    })
                  }
                  placeholder="Observaciones adicionales..."
                />
              </div>
              <div className="acciones-modal-tratamiento">
                <button
                  type="button"
                  className="btn-cancelar-tratamiento"
                  onClick={cerrarModalAsignacion}
                  disabled={guardandoAsignacion}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-guardar-tratamiento"
                  disabled={guardandoAsignacion}
                >
                  {guardandoAsignacion
                    ? "Guardando..."
                    : editandoAsignacion !== null
                      ? "Guardar cambios"
                      : "Asignar tratamiento"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {}
      {accionConfirmacion && (
        <div className="modal-fondo-tratamiento">
          <div
            className="modal-tratamiento modal-confirmacion-tratamiento"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion-tratamiento"
          >
            <div className="modal-tratamiento-header">
              <div>
                <h2 id="titulo-confirmacion-tratamiento">
                  {accionConfirmacion.tipo === "estado"
                    ? accionConfirmacion.activo
                      ? "Desactivar tratamiento"
                      : "Activar tratamiento"
                    : "Confirmar eliminación"}
                </h2>
                <p>
                  {accionConfirmacion.tipo === "estado"
                    ? accionConfirmacion.activo
                      ? "¿Deseas desactivar este tratamiento?"
                      : "¿Deseas activar nuevamente este tratamiento?"
                    : accionConfirmacion.tipo === "eliminar-tratamiento"
                      ? "¿Deseas eliminar este tratamiento del catálogo? Se conservará mediante eliminación lógica."
                      : "¿Deseas eliminar esta asignación de tratamiento?"}
                </p>
              </div>
              <button
                type="button"
                className="btn-cerrar-tratamiento"
                onClick={cerrarConfirmacion}
                disabled={procesandoConfirmacion}
                aria-label="Cerrar confirmación"
              >
                <X size={20} />
              </button>
            </div>
            {error && (
              <div className="mensaje-error-tratamiento" role="alert">
                <XCircle size={18} />
                <span>{error}</span>
              </div>
            )}
            <div className="acciones-modal-tratamiento">
              <button
                type="button"
                className="btn-cancelar-tratamiento"
                onClick={cerrarConfirmacion}
                disabled={procesandoConfirmacion}
              >
                Cancelar
              </button>
              <button
                type="button"
                className={
                  accionConfirmacion.tipo === "estado"
                    ? "btn-guardar-tratamiento"
                    : "btn-guardar-tratamiento btn-peligro"
                }
                onClick={confirmarAccion}
                disabled={procesandoConfirmacion}
              >
                {procesandoConfirmacion
                  ? "Procesando..."
                  : accionConfirmacion.tipo === "estado"
                    ? "Confirmar"
                    : "Eliminar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Tratamientos;
