import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  BriefcaseMedical,
  GraduationCap,
  Award,
  Building2,
  Camera,
  Pencil,
  Save,
  X,
  ShieldCheck,
  LogOut,
  AlertTriangle,
  LoaderCircle,
} from "lucide-react";
import { api } from "../../servicios/api";
import "./Perfil.css";
interface DatosPerfil {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  fechaNacimiento: string;
  direccion: string;
  especialidad: string;
  matricula: string;
  experiencia: string;
  formacion: string;
  consultorio: string;
  direccionConsultorio: string;
  telefonoConsultorio: string;
}
interface PerfilBackend {
  id: number;
  usuarioId: number;
  usuario: {
    id: number;
    nombre: string;
    apellido: string;
    correo: string;
    telefono: string | null;
    fechaNacimiento: string | null;
    direccion: string | null;
  };
  especialidad: string | null;
  matricula: string | null;
  telefonoProfesional: string | null;
  biografia: string | null;
  experiencia: string | null;
  formacion: string | null;
  activo: boolean;
  consultorio: {
    id: number;
    nombre: string;
    direccion: string | null;
    telefono: string | null;
    correo: string | null;
  } | null;
}
const datosIniciales: DatosPerfil = {
  nombre: "",
  apellido: "",
  correo: "",
  telefono: "",
  fechaNacimiento: "",
  direccion: "",
  especialidad: "",
  matricula: "",
  experiencia: "",
  formacion: "",
  consultorio: "",
  direccionConsultorio: "",
  telefonoConsultorio: "",
};
function normalizarFecha(fecha: string | null): string {
  if (!fecha) return "";
  return fecha.substring(0, 10);
}
function convertirPerfil(datos: PerfilBackend): DatosPerfil {
  return {
    nombre: datos.usuario.nombre ?? "",
    apellido: datos.usuario.apellido ?? "",
    correo: datos.usuario.correo ?? "",
    telefono: datos.usuario.telefono ?? "",
    fechaNacimiento: normalizarFecha(datos.usuario.fechaNacimiento),
    direccion: datos.usuario.direccion ?? "",
    especialidad: datos.especialidad ?? "",
    matricula: datos.matricula ?? "",
    experiencia: datos.experiencia ?? "",
    formacion: datos.formacion ?? "",
    consultorio: datos.consultorio?.nombre ?? "",
    direccionConsultorio: datos.consultorio?.direccion ?? "",
    telefonoConsultorio: datos.consultorio?.telefono ?? "",
  };
}
function Perfil() {
  const navigate = useNavigate();
  const [editando, setEditando] = useState(false);
  const [foto, setFoto] = useState<string | null>(null);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const [datos, setDatos] = useState<DatosPerfil>(datosIniciales);
  const [datosOriginales, setDatosOriginales] =
    useState<DatosPerfil>(datosIniciales);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const inputFoto = useRef<HTMLInputElement>(null);
  const cargarPerfil = async () => {
    try {
      setCargando(true);
      setError("");
      const respuesta = await api<PerfilBackend>(
        "/fisioterapeutas/perfil"
      );
      const perfilConvertido = convertirPerfil(respuesta);
      setDatos(perfilConvertido);
      setDatosOriginales(perfilConvertido);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo cargar la información del perfil."
      );
    } finally {
      setCargando(false);
    }
  };
  useEffect(() => {
    cargarPerfil();
  }, []);
  const manejarCambio = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setDatos((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };
  const manejarFoto = (e: ChangeEvent<HTMLInputElement>) => {
    const archivo = e.target.files?.[0];
    if (!archivo) return;
    if (!archivo.type.startsWith("image/")) {
      alert("Selecciona un archivo de imagen válido.");
      e.target.value = "";
      return;
    }
    const lector = new FileReader();
    lector.onload = () => {
      setFoto(lector.result as string);
    };
    lector.readAsDataURL(archivo);
  };
  const cancelarEdicion = () => {
    setDatos(datosOriginales);
    setEditando(false);
    setError("");
    setMensaje("");
  };
  const guardarCambios = async () => {
    if (!datos.nombre.trim() || !datos.apellido.trim()) {
      setError("El nombre y los apellidos son obligatorios.");
      return;
    }
    if (!datos.correo.trim()) {
      setError("El correo electrónico es obligatorio.");
      return;
    }
    try {
      setGuardando(true);
      setError("");
      setMensaje("");
      const respuesta = await api<{
        mensaje: string;
        perfil: PerfilBackend;
      }>("/fisioterapeutas/perfil", {
        method: "PATCH",
        body: JSON.stringify({
          nombre: datos.nombre.trim(),
          apellido: datos.apellido.trim(),
          correo: datos.correo.trim(),
          telefono: datos.telefono.trim() || null,
          fechaNacimiento: datos.fechaNacimiento || null,
          direccion: datos.direccion.trim() || null,
          especialidad: datos.especialidad.trim() || null,
          matricula: datos.matricula.trim() || null,
          experiencia: datos.experiencia.trim() || null,
          formacion: datos.formacion.trim() || null,
        }),
      });
      const perfilConvertido = convertirPerfil(respuesta.perfil);
      setDatos(perfilConvertido);
      setDatosOriginales(perfilConvertido);
      setEditando(false);
      setMensaje("Tu perfil se actualizó correctamente.");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudieron guardar los cambios."
      );
    } finally {
      setGuardando(false);
    }
  };
  const cerrarSesion = async () => {
    if (cerrandoSesion) return;
    setCerrandoSesion(true);
    try {
      await api("/auth/logout", {
        method: "POST",
      });
    } catch (err) {
      console.error(
        "No se pudo registrar el cierre de sesión en el backend:",
        err
      );
    } finally {
      localStorage.removeItem("access_token");
      sessionStorage.removeItem("access_token");
      localStorage.removeItem("usuario");
      sessionStorage.removeItem("usuario");
      navigate("/login", { replace: true });
    }
  };
  const iniciales =
    `${datos.nombre.charAt(0)}${datos.apellido.charAt(0)}`.toUpperCase();
  const campo = (
    etiqueta: string,
    nombre: keyof DatosPerfil,
    icono: ReactNode,
    tipo: string = "text",
    editable: boolean = true
  ) => (
    <div className="perfil-campo" key={nombre}>
      <label htmlFor={`perfil-${nombre}`}>{etiqueta}</label>
      <div className="perfil-input-contenedor">
        <span className="perfil-input-icono">{icono}</span>
        <input
          id={`perfil-${nombre}`}
          type={tipo}
          name={nombre}
          value={datos[nombre]}
          onChange={manejarCambio}
          readOnly={!editando || !editable || cargando}
          required={
            nombre === "nombre" ||
            nombre === "apellido" ||
            nombre === "correo"
          }
          className={
            !editando || !editable ? "solo-lectura" : ""
          }
        />
      </div>
    </div>
  );
  return (
    <div className="perfil-pagina">
      <div className="perfil-encabezado">
        <div>
          <span className="perfil-etiqueta">CUENTA PERSONAL</span>
          <h1>Mi perfil</h1>
          <p>Consulta y administra tu información profesional.</p>
        </div>
        <div className="perfil-acciones">
          {editando ? (
            <>
              <button
                className="perfil-boton cancelar"
                type="button"
                onClick={cancelarEdicion}
                disabled={guardando || cerrandoSesion}
              >
                <X size={17} />
                Cancelar
              </button>
              <button
                className="perfil-boton guardar"
                type="button"
                onClick={guardarCambios}
                disabled={guardando || cargando || cerrandoSesion}
              >
                {guardando ? (
                  <LoaderCircle size={17} className="girando" />
                ) : (
                  <Save size={17} />
                )}
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>
            </>
          ) : (
            <>
              <button
                className="perfil-boton editar"
                type="button"
                onClick={() => {
                  setMensaje("");
                  setError("");
                  setEditando(true);
                }}
                disabled={cargando || !!error || cerrandoSesion}
              >
                <Pencil size={17} />
                Editar perfil
              </button>
              <button
                className="perfil-boton cerrar-sesion"
                type="button"
                onClick={() => setMostrarConfirmacion(true)}
                disabled={cerrandoSesion}
              >
                <LogOut size={17} />
                Cerrar sesión
              </button>
            </>
          )}
        </div>
      </div>
      {cargando && (
        <div className="perfil-nota">
          <LoaderCircle size={18} className="girando" />
          <p>Cargando información del perfil...</p>
        </div>
      )}
      {error && (
        <div className="perfil-mensaje error">
          <AlertTriangle size={18} />
          <p>{error}</p>
          {!cargando && (
            <button type="button" onClick={cargarPerfil}>
              Reintentar
            </button>
          )}
        </div>
      )}
      {mensaje && (
        <div className="perfil-mensaje exito">
          <ShieldCheck size={18} />
          <p>{mensaje}</p>
        </div>
      )}
      {!cargando && !error && (
        <>
          <section className="perfil-presentacion">
            <div className="perfil-presentacion-superior">
              <div className="perfil-foto-contenedor">
                {foto ? (
                  <img
                    src={foto}
                    alt="Fotografía del fisioterapeuta"
                  />
                ) : (
                  <span>{iniciales || "MF"}</span>
                )}
                {editando && (
                  <button
                    className="perfil-cambiar-foto"
                    type="button"
                    onClick={() => inputFoto.current?.click()}
                    title="Cambiar fotografía"
                  >
                    <Camera size={17} />
                  </button>
                )}
                <input
                  ref={inputFoto}
                  type="file"
                  accept="image/*"
                  onChange={manejarFoto}
                  hidden
                />
              </div>
              <div className="perfil-presentacion-info">
                <div className="perfil-nombre-linea">
                  <h2>
                    {datos.nombre} {datos.apellido}
                  </h2>
                  <span className="perfil-estado">
                    <span className="perfil-estado-punto"></span>
                    Cuenta activa
                  </span>
                </div>
                <p className="perfil-especialidad">
                  <BriefcaseMedical size={16} />
                  {datos.especialidad || "Especialidad no registrada"}
                </p>
                <p className="perfil-correo">
                  <Mail size={15} />
                  {datos.correo}
                </p>
              </div>
            </div>
            <div className="perfil-presentacion-inferior">
              <div>
                <span>ROL DE USUARIO</span>
                <strong>Fisioterapeuta</strong>
              </div>
              <div>
                <span>EXPERIENCIA</span>
                <strong>
                  {datos.experiencia || "No registrada"}
                </strong>
              </div>
              <div>
                <span>ESPECIALIDAD</span>
                <strong>
                  {datos.especialidad || "No registrada"}
                </strong>
              </div>
            </div>
          </section>
          <section className="perfil-seccion">
            <div className="perfil-seccion-titulo">
              <div className="perfil-seccion-icono azul">
                <UserRound size={19} />
              </div>
              <div>
                <h3>Información personal</h3>
                <p>Datos personales y de contacto.</p>
              </div>
            </div>
            <div className="perfil-grid">
              {campo("Nombre", "nombre", <UserRound size={17} />)}
              {campo("Apellidos", "apellido", <UserRound size={17} />)}
              {campo(
                "Correo electrónico",
                "correo",
                <Mail size={17} />,
                "email"
              )}
              {campo("Teléfono", "telefono", <Phone size={17} />)}
              {campo(
                "Fecha de nacimiento",
                "fechaNacimiento",
                <CalendarDays size={17} />,
                "date"
              )}
              {campo(
                "Dirección de residencia",
                "direccion",
                <MapPin size={17} />
              )}
            </div>
          </section>
          <section className="perfil-seccion">
            <div className="perfil-seccion-titulo">
              <div className="perfil-seccion-icono verde">
                <BriefcaseMedical size={19} />
              </div>
              <div>
                <h3>Información profesional</h3>
                <p>Datos relacionados con tu formación y experiencia.</p>
              </div>
            </div>
            <div className="perfil-grid">
              {campo(
                "Especialidad",
                "especialidad",
                <BriefcaseMedical size={17} />
              )}
              {campo(
                "Matrícula profesional",
                "matricula",
                <ShieldCheck size={17} />
              )}
              {campo(
                "Años de experiencia",
                "experiencia",
                <Award size={17} />
              )}
              {campo(
                "Formación académica",
                "formacion",
                <GraduationCap size={17} />
              )}
            </div>
          </section>
          <section className="perfil-seccion">
            <div className="perfil-seccion-titulo">
              <div className="perfil-seccion-icono morado">
                <Building2 size={19} />
              </div>
              <div>
                <h3>Información del consultorio</h3>
                <p>Datos del establecimiento donde brindas atención.</p>
              </div>
            </div>
            <div className="perfil-grid">
              {campo(
                "Nombre del consultorio",
                "consultorio",
                <Building2 size={17} />,
                "text",
                false
              )}
              {campo(
                "Dirección del consultorio",
                "direccionConsultorio",
                <MapPin size={17} />,
                "text",
                false
              )}
              {campo(
                "Teléfono del consultorio",
                "telefonoConsultorio",
                <Phone size={17} />,
                "text",
                false
              )}
            </div>
          </section>
          <div className="perfil-nota">
            <ShieldCheck size={18} />
            <p>
              Tu información personal y profesional forma parte de tu
              cuenta de FisioControl.
            </p>
          </div>
        </>
      )}
      {mostrarConfirmacion && (
        <div
          className="perfil-modal-fondo"
          onMouseDown={(e) => {
            if (
              e.target === e.currentTarget &&
              !cerrandoSesion
            ) {
              setMostrarConfirmacion(false);
            }
          }}
        >
          <div
            className="perfil-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="titulo-cerrar-sesion"
          >
            <div className="perfil-modal-icono">
              <AlertTriangle size={25} />
            </div>
            <h3 id="titulo-cerrar-sesion">¿Cerrar sesión?</h3>
            <p>
              ¿Estás seguro de que deseas salir de FisioControl?
              Tendrás que volver a iniciar sesión para acceder.
            </p>
            <div className="perfil-modal-acciones">
              <button
                type="button"
                className="perfil-modal-cancelar"
                onClick={() => setMostrarConfirmacion(false)}
                disabled={cerrandoSesion}
              >
                Cancelar
              </button>
              <button
                type="button"
                className="perfil-modal-confirmar"
                onClick={cerrarSesion}
                disabled={cerrandoSesion}
              >
                {cerrandoSesion ? (
                  <LoaderCircle
                    size={16}
                    className="girando"
                  />
                ) : (
                  <LogOut size={16} />
                )}
                {cerrandoSesion
                  ? "Cerrando sesión..."
                  : "Sí, cerrar sesión"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
export default Perfil;
