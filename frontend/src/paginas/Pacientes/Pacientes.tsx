import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../../servicios/api";
import "./Pacientes.css";
interface Paciente {
  id: number;
  nombres: string;
  apellidos: string;
  ci: string;
  telefono?: string;
  fechaNacimiento?: string;
  sexo?: string;
  direccion?: string;
  correo?: string;
  contactoEmergencia?: string;
  telefonoEmergencia?: string;
  observaciones?: string;
  activo: boolean;
  eliminadoEn?: string | null;
}
interface FormularioPaciente {
  nombres: string;
  apellidos: string;
  ci: string;
  telefono: string;
  fechaNacimiento: string;
  sexo: string;
  direccion: string;
  correo: string;
  contactoEmergencia: string;
  telefonoEmergencia: string;
  observaciones: string;
}
interface Confirmacion {
  id: number;
  accion: "desactivar" | "activar";
}
const formularioInicial: FormularioPaciente = {
  nombres: "",
  apellidos: "",
  ci: "",
  telefono: "",
  fechaNacimiento: "",
  sexo: "",
  direccion: "",
  correo: "",
  contactoEmergencia: "",
  telefonoEmergencia: "",
  observaciones: "",
};
const validarCI = (ci: string): boolean =>
  /^[0-9]{5,15}$/.test(ci.trim());
const validarTelefono = (telefono: string): boolean => {
  if (!telefono.trim()) return true;
  return /^[0-9]{7,15}$/.test(telefono.trim());
};
const validarCorreo = (correo: string): boolean => {
  if (!correo.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.trim());
};
const Pacientes = () => {
  const [pacientes, setPacientes] = useState<Paciente[]>([]);
  const [searchParams, setSearchParams] = useSearchParams();
  const busquedaEncabezado = searchParams.get("buscar") || "";
  const [busqueda, setBusqueda] = useState("");
  const [modalAbierto, setModalAbierto] = useState(false);
  const [editando, setEditando] = useState<number | null>(null);
  const [formulario, setFormulario] =
    useState<FormularioPaciente>(formularioInicial);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [procesandoEstado, setProcesandoEstado] =
    useState<number | null>(null);
  const [confirmacion, setConfirmacion] =
    useState<Confirmacion | null>(null);
  const [error, setError] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");
  const cargarPacientes = async () => {
    try {
      setCargando(true);
      setError("");
      const respuesta = await api<any>("/pacientes");
      const lista = Array.isArray(respuesta)
        ? respuesta
        : Array.isArray(respuesta?.pacientes)
        ? respuesta.pacientes
        : Array.isArray(respuesta?.data)
        ? respuesta.data
        : [];
      setPacientes(
        lista.map((p: any) => ({
          ...p,
          telefono: p.telefono ?? "",
          fechaNacimiento: p.fechaNacimiento
            ? String(p.fechaNacimiento).slice(0, 10)
            : "",
          sexo: p.sexo ?? "",
          direccion: p.direccion ?? "",
          correo: p.correo ?? "",
          contactoEmergencia: p.contactoEmergencia ?? "",
          telefonoEmergencia: p.telefonoEmergencia ?? "",
          observaciones: p.observaciones ?? "",
          activo: p.activo ?? true,
        }))
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron cargar los pacientes."
      );
    } finally {
      setCargando(false);
    }
  };
  useEffect(() => {
    void cargarPacientes();
  }, []);
  const terminoBusqueda = (
    busquedaEncabezado || busqueda
  ).trim().toLowerCase();
  const pacientesFiltrados = pacientes.filter((p) => {
    const textoPaciente = [
      p.nombres,
      p.apellidos,
      p.ci,
      p.telefono,
      p.correo,
      p.direccion,
      p.contactoEmergencia,
      p.telefonoEmergencia,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
    return textoPaciente.includes(terminoBusqueda);
  });
  const cambiarBusqueda = (valor: string) => {
    setBusqueda(valor);
    const nuevosParametros = new URLSearchParams(searchParams);
    if (valor.trim()) {
      nuevosParametros.set("buscar", valor);
    } else {
      nuevosParametros.delete("buscar");
    }
    setSearchParams(nuevosParametros, { replace: true });
  };
  const abrirModal = (paciente?: Paciente) => {
    setError("");
    setMensajeExito("");
    if (paciente) {
      setEditando(paciente.id);
      setFormulario({
        nombres: paciente.nombres,
        apellidos: paciente.apellidos,
        ci: paciente.ci,
        telefono: paciente.telefono ?? "",
        fechaNacimiento: paciente.fechaNacimiento ?? "",
        sexo: paciente.sexo?.toLowerCase() ?? "",
        direccion: paciente.direccion ?? "",
        correo: paciente.correo ?? "",
        contactoEmergencia: paciente.contactoEmergencia ?? "",
        telefonoEmergencia: paciente.telefonoEmergencia ?? "",
        observaciones: paciente.observaciones ?? "",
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
  const guardarPaciente = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();
    if (guardando) return;
    const ci = formulario.ci.trim();
    const telefono = formulario.telefono.trim();
    const telefonoEmergencia =
      formulario.telefonoEmergencia.trim();
    const correo = formulario.correo.trim();
    if (!formulario.nombres.trim() || !formulario.apellidos.trim()) {
      setError("Los nombres y apellidos son obligatorios.");
      return;
    }
    if (!validarCI(ci)) {
      setError("El CI debe contener entre 5 y 15 números.");
      return;
    }
    if (!validarTelefono(telefono)) {
      setError("El teléfono debe contener entre 7 y 15 números.");
      return;
    }
    if (!validarTelefono(telefonoEmergencia)) {
      setError(
        "El teléfono de emergencia debe contener entre 7 y 15 números."
      );
      return;
    }
    if (!validarCorreo(correo)) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }
    try {
      setGuardando(true);
      setError("");
      setMensajeExito("");
      const datosPaciente = {
        nombres: formulario.nombres.trim(),
        apellidos: formulario.apellidos.trim(),
        ci,
        telefono: telefono || null,
        fechaNacimiento: formulario.fechaNacimiento || null,
        sexo: formulario.sexo || "no_especificado",
        direccion: formulario.direccion.trim() || null,
        correo: correo || null,
        contactoEmergencia:
          formulario.contactoEmergencia.trim() || null,
        telefonoEmergencia: telefonoEmergencia || null,
        observaciones: formulario.observaciones.trim() || null,
      };
      if (editando !== null) {
        await api(`/pacientes/${editando}`, {
          method: "PATCH",
          body: JSON.stringify(datosPaciente),
        });
      } else {
        await api("/pacientes", {
          method: "POST",
          body: JSON.stringify(datosPaciente),
        });
      }
      setModalAbierto(false);
      setEditando(null);
      setFormulario({ ...formularioInicial });
      setMensajeExito(
        editando !== null
          ? "Paciente actualizado correctamente."
          : "Paciente registrado correctamente."
      );
      await cargarPacientes();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar el paciente."
      );
    } finally {
      setGuardando(false);
    }
  };
  const desactivarPaciente = (id: number) => {
    setError("");
    setMensajeExito("");
    setConfirmacion({ id, accion: "desactivar" });
  };
  const activarPaciente = (id: number) => {
    setError("");
    setMensajeExito("");
    setConfirmacion({ id, accion: "activar" });
  };
  const ejecutarCambioEstado = async () => {
    if (!confirmacion || procesandoEstado !== null) return;
    const { id, accion } = confirmacion;
    try {
      setProcesandoEstado(id);
      setError("");
      setMensajeExito("");
      await api(`/pacientes/${id}/${accion}`, {
        method: "PATCH",
      });
      setConfirmacion(null);
      setMensajeExito(
        accion === "desactivar"
          ? "Paciente desactivado correctamente."
          : "Paciente reactivado correctamente."
      );
      await cargarPacientes();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo actualizar el estado del paciente."
      );
      setConfirmacion(null);
    } finally {
      setProcesandoEstado(null);
    }
  };
  return (
    <div className="pacientes-container">
      <div className="pacientes-header">
        <div>
          <h1>Pacientes</h1>
          <p>Gestiona y administra los pacientes de tu centro.</p>
        </div>
        <button
          className="btn-nuevo-paciente"
          onClick={() => abrirModal()}
        >
          + Nuevo paciente
        </button>
      </div>
      {error && !modalAbierto && (
        <div className="mensaje-error" role="alert">
          {error}
          <button
            type="button"
            onClick={() => setError("")}
          >
            ×
          </button>
        </div>
      )}
      {mensajeExito && (
        <div className="mensaje-exito" role="status">
          {mensajeExito}
          <button
            type="button"
            onClick={() => setMensajeExito("")}
          >
            ×
          </button>
        </div>
      )}
      <div className="pacientes-estadisticas">
        <div className="estadistica-card">
          <span>Total de pacientes activos</span>
          <h2>{pacientes.filter((p) => p.activo).length}</h2>
        </div>
        <div className="estadistica-card">
          <span>Pacientes inactivos</span>
          <h2>{pacientes.filter((p) => !p.activo).length}</h2>
        </div>
      </div>
      <div className="pacientes-tabla-container">
        <div className="pacientes-tabla-header">
          <h2>Lista de pacientes</h2>
          <input
            type="text"
            placeholder="Buscar por nombre, CI o teléfono..."
            value={busquedaEncabezado || busqueda}
            onChange={(e) => cambiarBusqueda(e.target.value)}
            className="buscador-pacientes"
          />
        </div>
        <div className="tabla-scroll">
          <table className="tabla-pacientes">
            <thead>
              <tr>
                <th>Paciente</th>
                <th>CI</th>
                <th>Teléfono</th>
                <th>Sexo</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {cargando ? (
                <tr>
                  <td colSpan={6} className="sin-pacientes">
                    Cargando pacientes...
                  </td>
                </tr>
              ) : pacientesFiltrados.length > 0 ? (
                pacientesFiltrados.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <strong>
                        {p.nombres} {p.apellidos}
                      </strong>
                    </td>
                    <td>{p.ci}</td>
                    <td>{p.telefono || "—"}</td>
                    <td>{p.sexo || "—"}</td>
                    <td>
                      <span
                        className={
                          p.activo
                            ? "estado-activo"
                            : "estado-inactivo"
                        }
                      >
                        {p.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td>
                      <div className="acciones-paciente">
                        <button
                          className="btn-editar"
                          onClick={() => abrirModal(p)}
                          disabled={procesandoEstado === p.id}
                        >
                          Editar
                        </button>
                        {p.activo ? (
                          <button
                            className="btn-eliminar"
                            onClick={() => desactivarPaciente(p.id)}
                            disabled={procesandoEstado === p.id}
                          >
                            {procesandoEstado === p.id
                              ? "Procesando..."
                              : "Desactivar"}
                          </button>
                        ) : (
                          <button
                            className="btn-editar"
                            onClick={() => activarPaciente(p.id)}
                            disabled={procesandoEstado === p.id}
                          >
                            {procesandoEstado === p.id
                              ? "Procesando..."
                              : "Reactivar"}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="sin-pacientes">
                    No se encontraron pacientes registrados.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {modalAbierto && (
        <div className="modal-fondo">
          <div className="modal-paciente">
            <div className="modal-header">
              <div>
                <h2>
                  {editando !== null
                    ? "Editar paciente"
                    : "Nuevo paciente"}
                </h2>
                <p>Completa los datos del paciente.</p>
              </div>
              <button
                className="cerrar-modal"
                onClick={cerrarModal}
                type="button"
                disabled={guardando}
              >
                ×
              </button>
            </div>
            {error && (
              <p className="mensaje-error" role="alert">
                {error}
              </p>
            )}
            <form onSubmit={guardarPaciente}>
              <div className="form-grid">
                <div className="campo">
                  <label>Nombres</label>
                  <input
                    required
                    maxLength={100}
                    value={formulario.nombres}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        nombres: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="campo">
                  <label>Apellidos</label>
                  <input
                    required
                    maxLength={100}
                    value={formulario.apellidos}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        apellidos: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="campo">
                  <label>Carnet de identidad</label>
                  <input
                    required
                    type="text"
                    inputMode="numeric"
                    maxLength={15}
                    value={formulario.ci}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        ci: e.target.value.replace(/\D/g, "").slice(0, 15),
                      })
                    }
                  />
                </div>
                <div className="campo">
                  <label>Teléfono</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    value={formulario.telefono}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        telefono: e.target.value.replace(/\D/g, "").slice(0, 15),
                      })
                    }
                  />
                </div>
                <div className="campo">
                  <label>Fecha de nacimiento</label>
                  <input
                    type="date"
                    value={formulario.fechaNacimiento}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        fechaNacimiento: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="campo">
                  <label>Sexo</label>
                  <select
                    value={formulario.sexo}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        sexo: e.target.value,
                      })
                    }
                  >
                    <option value="">Seleccionar</option>
                    <option value="masculino">Masculino</option>
                    <option value="femenino">Femenino</option>
                    <option value="otro">Otro</option>
                    <option value="no_especificado">
                      No especificado
                    </option>
                  </select>
                </div>
                <div className="campo campo-completo">
                  <label>Dirección</label>
                  <input
                    maxLength={255}
                    value={formulario.direccion}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        direccion: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="campo campo-completo">
                  <label>Correo electrónico</label>
                  <input
                    type="email"
                    maxLength={150}
                    placeholder="ejemplo@correo.com"
                    value={formulario.correo}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        correo: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="campo campo-completo">
                  <label>Nombre del contacto de emergencia</label>
                  <input
                    type="text"
                    maxLength={150}
                    placeholder="Nombre completo del contacto"
                    value={formulario.contactoEmergencia}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        contactoEmergencia: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="campo campo-completo">
                  <label>Teléfono de emergencia</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={15}
                    placeholder="Número de contacto"
                    value={formulario.telefonoEmergencia}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        telefonoEmergencia: e.target.value.replace(/\D/g, "").slice(0, 15),
                      })
                    }
                  />
                </div>
                <div className="campo campo-completo">
                  <label>Observaciones generales</label>
                  <textarea
                    rows={3}
                    maxLength={1000}
                    placeholder="Información adicional sobre el paciente..."
                    value={formulario.observaciones}
                    onChange={(e) =>
                      setFormulario({
                        ...formulario,
                        observaciones: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div className="modal-acciones">
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={cerrarModal}
                  disabled={guardando}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-guardar"
                  disabled={guardando}
                >
                  {guardando
                    ? "Guardando..."
                    : editando !== null
                    ? "Guardar cambios"
                    : "Registrar paciente"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {confirmacion && (
        <div className="modal-fondo">
          <div
            className="modal-confirmacion"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-confirmacion"
          >
            <div className="modal-confirmacion-icono">
              !
            </div>
            <h2 id="titulo-confirmacion">
              {confirmacion.accion === "desactivar"
                ? "¿Desactivar paciente?"
                : "¿Reactivar paciente?"}
            </h2>
            <p>
              {confirmacion.accion === "desactivar"
                ? "El paciente dejará de aparecer entre los pacientes activos. Sus datos históricos se conservarán."
                : "El paciente volverá a estar disponible en la lista de pacientes activos."}
            </p>
            <div className="modal-acciones">
              <button
                type="button"
                className="btn-cancelar"
                onClick={() => setConfirmacion(null)}
                disabled={procesandoEstado !== null}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="btn-guardar"
                onClick={ejecutarCambioEstado}
                disabled={procesandoEstado !== null}
              >
                {procesandoEstado !== null
                  ? "Procesando..."
                  : confirmacion.accion === "desactivar"
                  ? "Sí, desactivar"
                  : "Sí, reactivar"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default Pacientes;
