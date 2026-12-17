import { useEffect, useState } from "react";
import {
  Activity,
  SlidersHorizontal,
  Palette,
  Bell,
  ShieldCheck,
  Info,
  Globe,
  CalendarDays,
  Clock3,
  Sun,
  Moon,
  Monitor,
  LockKeyhole,
  History,
  Smartphone,
  Laptop,
  Check,
  ShieldAlert,
  Save,
  LoaderCircle,
} from "lucide-react";
import { api } from "../../servicios/api";
import "./Configuracion.css";
type Seccion =
  | "general"
  | "apariencia"
  | "notificaciones"
  | "seguridad"
  | "sistema";
type Tema = "claro" | "oscuro" | "sistema";
interface PreferenciasUsuario {
  id?: number;
  usuarioId?: number;
  idioma: string;
  formatoFecha: string;
  formatoHora: string;
  zonaHoraria: string;
  tema: Tema;
  notificacionesCitas: boolean;
  notificacionesRecordatorios: boolean;
  notificacionesTratamientos: boolean;
}
const preferenciasIniciales: PreferenciasUsuario = {
  idioma: "es",
  formatoFecha: "DD/MM/AAAA",
  formatoHora: "24 horas",
  zonaHoraria: "America/La_Paz",
  tema: "claro",
  notificacionesCitas: true,
  notificacionesRecordatorios: true,
  notificacionesTratamientos: false,
};
function Configuracion() {
  const [seccionActiva, setSeccionActiva] =
    useState<Seccion>("general");
  const [preferencias, setPreferencias] =
    useState<PreferenciasUsuario>(preferenciasIniciales);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] =
    useState<"exito" | "error" | "">("");
  useEffect(() => {
    let activo = true;
    const cargarPreferencias = async () => {
      try {
        setCargando(true);
        const datos = await api<PreferenciasUsuario>("/preferencias");
        if (!activo) return;
        setPreferencias({
          ...preferenciasIniciales,
          ...datos,
        });
      } catch (error) {
        if (!activo) return;
        setMensaje(
          error instanceof Error
            ? error.message
            : "No se pudieron cargar las preferencias."
        );
        setTipoMensaje("error");
      } finally {
        if (activo) setCargando(false);
      }
    };
    cargarPreferencias();
    return () => {
      activo = false;
    };
  }, []);
  const guardarPreferencias = async (
    datos: Partial<PreferenciasUsuario>
  ) => {
    try {
      setGuardando(true);
      setMensaje("");
      setTipoMensaje("");
      const respuesta = await api<PreferenciasUsuario>(
        "/preferencias",
        {
          method: "PATCH",
          body: JSON.stringify(datos),
        }
      );
      setPreferencias((actuales) => ({
        ...actuales,
        ...respuesta,
      }));
      setMensaje("Preferencias guardadas correctamente.");
      setTipoMensaje("exito");
    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : "No se pudieron guardar las preferencias."
      );
      setTipoMensaje("error");
    } finally {
      setGuardando(false);
    }
  };
  const actualizarPreferencia = (
    campo: keyof PreferenciasUsuario,
    valor: string
  ) => {
    setPreferencias((actuales) => ({
      ...actuales,
      [campo]: valor,
    }));
  };
  const actualizarNotificacion = (
    campo: keyof PreferenciasUsuario,
    valor: boolean
  ) => {
    setPreferencias((actuales) => ({
      ...actuales,
      [campo]: valor,
    }));
  };
  const secciones = [
    {
      id: "general" as Seccion,
      titulo: "General",
      descripcion: "Idioma y formatos",
      icono: SlidersHorizontal,
    },
    {
      id: "apariencia" as Seccion,
      titulo: "Apariencia",
      descripcion: "Personaliza la interfaz",
      icono: Palette,
    },
    {
      id: "notificaciones" as Seccion,
      titulo: "Notificaciones",
      descripcion: "Gestiona tus avisos",
      icono: Bell,
    },
    {
      id: "seguridad" as Seccion,
      titulo: "Seguridad",
      descripcion: "Protección del sistema",
      icono: ShieldCheck,
    },
    {
      id: "sistema" as Seccion,
      titulo: "Sistema",
      descripcion: "Información de FisioControl",
      icono: Info,
    },
  ];
  if (cargando) {
    return (
      <div className="configuracion-pagina">
        <div className="configuracion-encabezado">
          <div>
            <span className="configuracion-etiqueta">
              ADMINISTRACIÓN
            </span>
            <h1>Configuración</h1>
            <p>Cargando tus preferencias...</p>
          </div>
        </div>
        <div className="configuracion-nota">
          <LoaderCircle size={19} />
          <p>Consultando la configuración de tu cuenta.</p>
        </div>
      </div>
    );
  }
  return (
    <div className="configuracion-pagina">
      <div className="configuracion-encabezado">
        <div>
          <span className="configuracion-etiqueta">
            ADMINISTRACIÓN
          </span>
          <h1>Configuración</h1>
          <p>
            Personaliza el funcionamiento y la experiencia de FisioControl.
          </p>
        </div>
      </div>
      {mensaje && (
        <div
          className={`configuracion-mensaje ${
            tipoMensaje === "exito" ? "exito" : "error"
          }`}
          role="status"
        >
          {tipoMensaje === "exito" ? (
            <Check size={18} />
          ) : (
            <ShieldAlert size={18} />
          )}
          <span>{mensaje}</span>
        </div>
      )}
      <div className="configuracion-contenido">
        <aside className="configuracion-menu">
          <div className="configuracion-menu-titulo">
            <h3>Preferencias</h3>
            <p>Configura tu entorno de trabajo</p>
          </div>
          <nav aria-label="Secciones de configuración">
            {secciones.map((item) => {
              const Icono = item.icono;
              const activa = seccionActiva === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`configuracion-opcion ${
                    activa ? "activa" : ""
                  }`}
                  onClick={() => {
                    setSeccionActiva(item.id);
                    setMensaje("");
                  }}
                  aria-current={activa ? "page" : undefined}
                >
                  <Icono size={19} />
                  <span>
                    <strong>{item.titulo}</strong>
                    <small>{item.descripcion}</small>
                  </span>
                </button>
              );
            })}
          </nav>
        </aside>
        <section className="configuracion-panel">
          {seccionActiva === "general" && (
            <div className="configuracion-seccion">
              <div className="configuracion-panel-encabezado">
                <div className="configuracion-panel-icono azul">
                  <SlidersHorizontal size={22} />
                </div>
                <div>
                  <h2>Configuración general</h2>
                  <p>
                    Define el idioma y los formatos utilizados en el sistema.
                  </p>
                </div>
              </div>
              <div className="configuracion-bloque">
                <div className="configuracion-bloque-titulo">
                  <Globe size={19} />
                  <div>
                    <h3>Preferencias regionales</h3>
                    <p>
                      Configura cómo se muestra la información en FisioControl.
                    </p>
                  </div>
                </div>
                <div className="configuracion-formulario-grid">
                  <div className="configuracion-campo">
                    <label htmlFor="idioma">Idioma del sistema</label>
                    <select
                      id="idioma"
                      value={preferencias.idioma}
                      onChange={(e) =>
                        actualizarPreferencia("idioma", e.target.value)
                      }
                    >
                      <option value="es">Español</option>
                      <option value="en">English</option>
                    </select>
                  </div>
                  <div className="configuracion-campo">
                    <label htmlFor="formato-fecha">Formato de fecha</label>
                    <select
                      id="formato-fecha"
                      value={preferencias.formatoFecha}
                      onChange={(e) =>
                        actualizarPreferencia("formatoFecha", e.target.value)
                      }
                    >
                      <option value="DD/MM/AAAA">DD/MM/AAAA</option>
                      <option value="MM/DD/AAAA">MM/DD/AAAA</option>
                      <option value="AAAA-MM-DD">AAAA-MM-DD</option>
                    </select>
                  </div>
                  <div className="configuracion-campo">
                    <label htmlFor="formato-hora">Formato de hora</label>
                    <select
                      id="formato-hora"
                      value={preferencias.formatoHora}
                      onChange={(e) =>
                        actualizarPreferencia("formatoHora", e.target.value)
                      }
                    >
                      <option value="24 horas">24 horas (14:30)</option>
                      <option value="12 horas">12 horas (02:30 PM)</option>
                    </select>
                  </div>
                  <div className="configuracion-campo">
                    <label htmlFor="zona-horaria">Zona horaria</label>
                    <select
                      id="zona-horaria"
                      value={preferencias.zonaHoraria}
                      onChange={(e) =>
                        actualizarPreferencia("zonaHoraria", e.target.value)
                      }
                    >
                      <option value="America/La_Paz">
                        Bolivia (GMT-4)
                      </option>
                      <option value="America/Lima">
                        Perú (GMT-5)
                      </option>
                      <option value="America/Santiago">Chile</option>
                      <option value="America/Buenos_Aires">
                        Argentina (GMT-3)
                      </option>
                      <option value="America/Mexico_City">México</option>
                      <option value="Europe/Madrid">España</option>
                    </select>
                  </div>
                </div>
              </div>
              <div className="configuracion-nota">
                <Info size={17} />
                <p>
                  Tus preferencias regionales se guardan en tu cuenta y se
                  mantienen al volver a iniciar sesión.
                </p>
              </div>
              <div className="configuracion-acciones">
                <button
                  type="button"
                  className="configuracion-boton-guardar"
                  disabled={guardando}
                  onClick={() =>
                    guardarPreferencias({
                      idioma: preferencias.idioma,
                      formatoFecha: preferencias.formatoFecha,
                      formatoHora: preferencias.formatoHora,
                      zonaHoraria: preferencias.zonaHoraria,
                    })
                  }
                >
                  {guardando ? (
                    <LoaderCircle size={18} className="girando" />
                  ) : (
                    <Save size={18} />
                  )}
                  {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </div>
          )}
          {seccionActiva === "apariencia" && (
            <div className="configuracion-seccion">
              <div className="configuracion-panel-encabezado">
                <div className="configuracion-panel-icono morado">
                  <Palette size={22} />
                </div>
                <div>
                  <h2>Apariencia</h2>
                  <p>
                    Personaliza el aspecto visual de tu entorno de trabajo.
                  </p>
                </div>
              </div>
              <div className="configuracion-bloque">
                <div className="configuracion-bloque-titulo">
                  <Monitor size={19} />
                  <div>
                    <h3>Tema de visualización</h3>
                    <p>Selecciona el modo de apariencia que prefieras.</p>
                  </div>
                </div>
                <div className="configuracion-opciones-tema">
                  <button
                    type="button"
                    className={`tema-opcion ${
                      preferencias.tema === "claro" ? "activa" : ""
                    }`}
                    onClick={() =>
                      actualizarPreferencia("tema", "claro")
                    }
                    aria-pressed={preferencias.tema === "claro"}
                  >
                    <div className="tema-muestra tema-claro">
                      <div className="tema-muestra-menu" />
                      <div className="tema-muestra-contenido">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                    <div className="tema-opcion-informacion">
                      <div>
                        <Sun size={18} />
                        <strong>Claro</strong>
                      </div>
                      <small>Interfaz luminosa</small>
                    </div>
                    {preferencias.tema === "claro" && (
                      <span className="tema-seleccion">
                        <Check size={15} />
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    className={`tema-opcion ${
                      preferencias.tema === "oscuro" ? "activa" : ""
                    }`}
                    onClick={() =>
                      actualizarPreferencia("tema", "oscuro")
                    }
                    aria-pressed={preferencias.tema === "oscuro"}
                  >
                    <div className="tema-muestra tema-oscuro">
                      <div className="tema-muestra-menu" />
                      <div className="tema-muestra-contenido">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                    <div className="tema-opcion-informacion">
                      <div>
                        <Moon size={18} />
                        <strong>Oscuro</strong>
                      </div>
                      <small>Interfaz de baja luminosidad</small>
                    </div>
                    {preferencias.tema === "oscuro" && (
                      <span className="tema-seleccion">
                        <Check size={15} />
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    className={`tema-opcion ${
                      preferencias.tema === "sistema" ? "activa" : ""
                    }`}
                    onClick={() =>
                      actualizarPreferencia("tema", "sistema")
                    }
                    aria-pressed={preferencias.tema === "sistema"}
                  >
                    <div className="tema-muestra tema-sistema">
                      <div className="tema-muestra-menu" />
                      <div className="tema-muestra-contenido">
                        <span />
                        <span />
                        <span />
                      </div>
                    </div>
                    <div className="tema-opcion-informacion">
                      <div>
                        <Laptop size={18} />
                        <strong>Sistema</strong>
                      </div>
                      <small>Según tu dispositivo</small>
                    </div>
                    {preferencias.tema === "sistema" && (
                      <span className="tema-seleccion">
                        <Check size={15} />
                      </span>
                    )}
                  </button>
                </div>
              </div>
              <div className="configuracion-nota">
                <Info size={17} />
                <p>
                  La selección del tema se guarda en tu cuenta. La aplicación
                  visual global del modo oscuro se integrará en los estilos
                  generales de FisioControl.
                </p>
              </div>
              <div className="configuracion-acciones">
                <button
                  type="button"
                  className="configuracion-boton-guardar"
                  disabled={guardando}
                  onClick={() =>
                    guardarPreferencias({
                      tema: preferencias.tema,
                    })
                  }
                >
                  {guardando ? (
                    <LoaderCircle size={18} className="girando" />
                  ) : (
                    <Save size={18} />
                  )}
                  {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </div>
          )}
          {seccionActiva === "notificaciones" && (
            <div className="configuracion-seccion">
              <div className="configuracion-panel-encabezado">
                <div className="configuracion-panel-icono naranja">
                  <Bell size={22} />
                </div>
                <div>
                  <h2>Notificaciones</h2>
                  <p>
                    Controla los avisos que deseas recibir en el sistema.
                  </p>
                </div>
              </div>
              <div className="configuracion-bloque">
                <div className="configuracion-bloque-titulo">
                  <Bell size={19} />
                  <div>
                    <h3>Preferencias de notificación</h3>
                    <p>
                      Activa o desactiva los diferentes tipos de avisos.
                    </p>
                  </div>
                </div>
                <div className="configuracion-preferencias">
                  <div className="preferencia-item">
                    <div className="preferencia-icono">
                      <CalendarDays size={19} />
                    </div>
                    <div className="preferencia-informacion">
                      <strong>Notificaciones de citas</strong>
                      <p>
                        Avisos relacionados con citas programadas y cambios
                        en la agenda.
                      </p>
                    </div>
                    <label className="interruptor">
                      <input
                        type="checkbox"
                        checked={preferencias.notificacionesCitas}
                        onChange={(e) =>
                          actualizarNotificacion(
                            "notificacionesCitas",
                            e.target.checked
                          )
                        }
                        aria-label="Activar notificaciones de citas"
                      />
                      <span />
                    </label>
                  </div>
                  <div className="preferencia-item">
                    <div className="preferencia-icono">
                      <Clock3 size={19} />
                    </div>
                    <div className="preferencia-informacion">
                      <strong>Recordatorios de sesiones</strong>
                      <p>
                        Avisos sobre próximas sesiones y actividades
                        programadas.
                      </p>
                    </div>
                    <label className="interruptor">
                      <input
                        type="checkbox"
                        checked={preferencias.notificacionesRecordatorios}
                        onChange={(e) =>
                          actualizarNotificacion(
                            "notificacionesRecordatorios",
                            e.target.checked
                          )
                        }
                        aria-label="Activar recordatorios"
                      />
                      <span />
                    </label>
                  </div>
                  <div className="preferencia-item">
                    <div className="preferencia-icono">
                      <Activity size={19} />
                    </div>
                    <div className="preferencia-informacion">
                      <strong>Notificaciones de tratamientos</strong>
                      <p>
                        Avisos sobre el seguimiento y evolución de tratamientos.
                      </p>
                    </div>
                    <label className="interruptor">
                      <input
                        type="checkbox"
                        checked={preferencias.notificacionesTratamientos}
                        onChange={(e) =>
                          actualizarNotificacion(
                            "notificacionesTratamientos",
                            e.target.checked
                          )
                        }
                        aria-label="Activar notificaciones de tratamientos"
                      />
                      <span />
                    </label>
                  </div>
                </div>
              </div>
              <div className="configuracion-nota">
                <Info size={17} />
                <p>
                  Tus preferencias de notificación se almacenan en tu cuenta.
                  La generación y envío efectivo de avisos depende del módulo
                  de notificaciones.
                </p>
              </div>
              <div className="configuracion-acciones">
                <button
                  type="button"
                  className="configuracion-boton-guardar"
                  disabled={guardando}
                  onClick={() =>
                    guardarPreferencias({
                      notificacionesCitas:
                        preferencias.notificacionesCitas,
                      notificacionesRecordatorios:
                        preferencias.notificacionesRecordatorios,
                      notificacionesTratamientos:
                        preferencias.notificacionesTratamientos,
                    })
                  }
                >
                  {guardando ? (
                    <LoaderCircle size={18} className="girando" />
                  ) : (
                    <Save size={18} />
                  )}
                  {guardando ? "Guardando..." : "Guardar cambios"}
                </button>
              </div>
            </div>
          )}
          {seccionActiva === "seguridad" && (
            <div className="configuracion-seccion">
              <div className="configuracion-panel-encabezado">
                <div className="configuracion-panel-icono morado">
                  <ShieldCheck size={22} />
                </div>
                <div>
                  <h2>Seguridad del sistema</h2>
                  <p>
                    Consulta las medidas de protección de FisioControl.
                  </p>
                </div>
              </div>
              <div className="configuracion-seguridad-aviso">
                <ShieldAlert size={21} />
                <div>
                  <strong>Protección de acceso</strong>
                  <p>
                    FisioControl utiliza controles para proteger las cuentas
                    y gestionar el acceso al sistema.
                  </p>
                </div>
              </div>
              <div className="configuracion-seguridad-lista">
                <div className="seguridad-fila">
                  <div className="seguridad-fila-icono">
                    <LockKeyhole size={19} />
                  </div>
                  <div className="seguridad-fila-info">
                    <strong>Bloqueo por intentos fallidos</strong>
                    <p>
                      Bloqueo temporal después de 3 intentos de acceso
                      incorrectos.
                    </p>
                  </div>
                  <span className="estado-configuracion pendiente">
                    Configurado
                  </span>
                </div>
                <div className="seguridad-fila">
                  <div className="seguridad-fila-icono">
                    <History size={19} />
                  </div>
                  <div className="seguridad-fila-info">
                    <strong>Registro de actividad</strong>
                    <p>
                      Registro de accesos y eventos del sistema.
                    </p>
                  </div>
                  <span className="estado-configuracion pendiente">
                    Configurado
                  </span>
                </div>
                <div className="seguridad-fila">
                  <div className="seguridad-fila-icono">
                    <Smartphone size={19} />
                  </div>
                  <div className="seguridad-fila-info">
                    <strong>Control de sesiones</strong>
                    <p>
                      Gestión de sesiones y autenticación de usuarios.
                    </p>
                  </div>
                  <span className="estado-configuracion pendiente">
                    En desarrollo
                  </span>
                </div>
                <div className="seguridad-fila">
                  <div className="seguridad-fila-icono">
                    <ShieldCheck size={19} />
                  </div>
                  <div className="seguridad-fila-info">
                    <strong>Protección de contraseñas</strong>
                    <p>
                      Almacenamiento seguro mediante funciones de hash.
                    </p>
                  </div>
                  <span className="estado-configuracion pendiente">
                    Configurado
                  </span>
                </div>
              </div>
              <div className="configuracion-nota">
                <Info size={17} />
                <p>
                  Las opciones de seguridad se administran desde el backend
                  y el sistema de autenticación.
                </p>
              </div>
            </div>
          )}
          {seccionActiva === "sistema" && (
            <div className="configuracion-seccion">
              <div className="configuracion-panel-encabezado">
                <div className="configuracion-panel-icono azul">
                  <Info size={22} />
                </div>
                <div>
                  <h2>Acerca de FisioControl</h2>
                  <p>Información general de la plataforma.</p>
                </div>
              </div>
              <div className="configuracion-sistema">
                <div className="sistema-logo">
                  <Activity size={32} />
                </div>
                <h3>FisioControl</h3>
                <p>Gestión profesional de fisioterapia</p>
                <span className="sistema-version">
                  Versión 1.0.0
                </span>
              </div>
              <div className="configuracion-sistema-datos">
                <div>
                  <span>Aplicación</span>
                  <strong>FisioControl</strong>
                </div>
                <div>
                  <span>Versión</span>
                  <strong>1.0.0</strong>
                </div>
                <div>
                  <span>Plataforma</span>
                  <strong>Aplicación web</strong>
                </div>
                <div>
                  <span>Estado</span>
                  <strong className="sistema-estado">
                    <span />
                    En desarrollo
                  </strong>
                </div>
              </div>
              <div className="configuracion-sistema-pie">
                <Monitor size={17} />
                FisioControl · Gestión inteligente de fisioterapia
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
export default Configuracion;