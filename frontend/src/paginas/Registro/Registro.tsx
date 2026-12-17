import {
  useEffect,
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Activity,
  UserRound,
  Mail,
  Phone,
  BriefcaseMedical,
  Award,
  Building2,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { api } from '../../servicios/api';
import './Registro.css';
interface Consultorio {
  id: number;
  nombre: string;
}
interface DatosRegistro {
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  especialidad: string;
  matricula: string;
  biografia: string;
  consultorioId: string;
  password: string;
  confirmarPassword: string;
}
interface RespuestaRegistro {
  mensaje: string;
  usuario: {
    id: number;
    nombre: string;
    apellido: string;
    correo: string;
  };
}
const datosIniciales: DatosRegistro = {
  nombre: '',
  apellido: '',
  correo: '',
  telefono: '',
  especialidad: '',
  matricula: '',
  biografia: '',
  consultorioId: '',
  password: '',
  confirmarPassword: '',
};
function Registro() {
  const navigate = useNavigate();
  const [datos, setDatos] = useState<DatosRegistro>(datosIniciales);
  const [consultorios, setConsultorios] = useState<Consultorio[]>([]);
  const [cargandoConsultorios, setCargandoConsultorios] = useState(true);
  const [errorConsultorios, setErrorConsultorios] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [aceptaTerminos, setAceptaTerminos] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(false);
  useEffect(() => {
    const cargarConsultorios = async () => {
      try {
        setCargandoConsultorios(true);
        setErrorConsultorios('');
        const respuesta = await api<Consultorio[]>('/consultorios');
        setConsultorios(Array.isArray(respuesta) ? respuesta : []);
      } catch (error) {
        setErrorConsultorios(
          error instanceof Error
            ? error.message
            : 'No se pudieron cargar los consultorios.',
        );
      } finally {
        setCargandoConsultorios(false);
      }
    };
    void cargarConsultorios();
  }, []);
  const requisitosPassword = useMemo(
    () => ({
      longitud: datos.password.length >= 8,
      minuscula: /[a-z]/.test(datos.password),
      mayuscula: /[A-Z]/.test(datos.password),
      numero: /[0-9]/.test(datos.password),
      simbolo: /[^A-Za-z0-9\s]/.test(datos.password),
    }),
    [datos.password],
  );
  const totalRequisitos = Object.values(requisitosPassword).filter(
    Boolean,
  ).length;
  const fortaleza = useMemo(() => {
    if (!datos.password) {
      return { nivel: 0, texto: '', clase: '' };
    }
    if (totalRequisitos <= 2) {
      return { nivel: 1, texto: 'Débil', clase: 'debil' };
    }
    if (totalRequisitos <= 4) {
      return { nivel: 2, texto: 'Intermedia', clase: 'intermedia' };
    }
    return { nivel: 3, texto: 'Fuerte', clase: 'fuerte' };
  }, [datos.password, totalRequisitos]);
  const passwordValida = totalRequisitos === 5;
  const manejarCambio = (
    e: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setDatos((actual) => ({
      ...actual,
      [name]: value,
    }));
    setMensaje('');
  };
  const manejarRegistro = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cargando) return;
    setMensaje('');
    if (!passwordValida) {
      setMensaje(
        'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un símbolo especial.',
      );
      return;
    }
    if (datos.password !== datos.confirmarPassword) {
      setMensaje('Las contraseñas no coinciden.');
      return;
    }
    if (!aceptaTerminos) {
      setMensaje('Debes aceptar los términos para continuar.');
      return;
    }
    setCargando(true);
    try {
      const payload = {
        nombre: datos.nombre.trim(),
        apellido: datos.apellido.trim(),
        correo: datos.correo.trim().toLowerCase(),
        password: datos.password,
        telefono: datos.telefono.trim() || undefined,
        especialidad: datos.especialidad || undefined,
        matricula: datos.matricula.trim() || undefined,
        biografia: datos.biografia.trim() || undefined,
        consultorioId: datos.consultorioId
          ? Number(datos.consultorioId)
          : undefined,
      };
      const respuesta = await api<RespuestaRegistro>(
        '/auth/registro',
        {
          method: 'POST',
          body: JSON.stringify(payload),
        },
      );
      navigate('/login', {
        replace: true,
        state: {
          mensaje:
            respuesta.mensaje ||
            'Tu cuenta fue creada correctamente. Inicia sesión.',
          correo: datos.correo.trim().toLowerCase(),
        },
      });
    } catch (error) {
      setMensaje(
        error instanceof Error
          ? error.message
          : 'No se pudo completar el registro. Intenta nuevamente.',
      );
    } finally {
      setCargando(false);
    }
  };
  return (
    <main className="registro-container">
      <section className="registro-presentacion">
        <div className="registro-marca">
          <div className="registro-marca-icono">
            <Activity size={27} />
          </div>
          <span>FisioControl</span>
        </div>
        <div className="registro-presentacion-contenido">
          <span className="registro-etiqueta">
            ÚNETE A FISIOCONTROL
          </span>
          <h1>Tu profesión, mejor organizada.</h1>
          <p>
            Crea tu espacio profesional y gestiona pacientes,
            citas y tratamientos desde una plataforma diseñada
            para facilitar tu trabajo diario.
          </p>
          <div className="registro-beneficios">
            <div>
              <CheckCircle2 size={19} />
              <span>Organización de pacientes y citas</span>
            </div>
            <div>
              <CheckCircle2 size={19} />
              <span>Seguimiento de tratamientos</span>
            </div>
            <div>
              <CheckCircle2 size={19} />
              <span>Información profesional centralizada</span>
            </div>
          </div>
        </div>
        <div className="registro-presentacion-pie">
          <span>Gestión inteligente de fisioterapia</span>
          <span>© 2026 FisioControl</span>
        </div>
      </section>
      <section className="registro-formulario">
        <div className="registro-contenido">
          <div className="registro-encabezado">
            <div className="registro-icono-movil">
              <Activity size={27} />
            </div>
            <span className="registro-subtitulo">
              REGISTRO PROFESIONAL
            </span>
            <h2>Crear una cuenta</h2>
            <p>
              Completa tus datos para crear tu espacio de trabajo
              en FisioControl.
            </p>
          </div>
          <form onSubmit={manejarRegistro}>
            {}
            <div className="registro-seccion">
              <div className="registro-seccion-titulo">
                <div className="registro-seccion-icono">
                  <UserRound size={19} />
                </div>
                <div>
                  <h3>Información personal</h3>
                  <p>Datos básicos de identificación y contacto.</p>
                </div>
              </div>
              <div className="registro-grid">
                <div className="registro-campo-grupo">
                  <label htmlFor="nombre">Nombre *</label>
                  <div className="registro-campo">
                    <UserRound size={18} aria-hidden="true" />
                    <input
                      id="nombre"
                      name="nombre"
                      type="text"
                      placeholder="Tu nombre"
                      value={datos.nombre}
                      onChange={manejarCambio}
                      autoComplete="given-name"
                      maxLength={100}
                      required
                    />
                  </div>
                </div>
                <div className="registro-campo-grupo">
                  <label htmlFor="apellido">Apellido *</label>
                  <div className="registro-campo">
                    <UserRound size={18} aria-hidden="true" />
                    <input
                      id="apellido"
                      name="apellido"
                      type="text"
                      placeholder="Tu apellido"
                      value={datos.apellido}
                      onChange={manejarCambio}
                      autoComplete="family-name"
                      maxLength={100}
                      required
                    />
                  </div>
                </div>
                <div className="registro-campo-grupo">
                  <label htmlFor="correo">
                    Correo electrónico *
                  </label>
                  <div className="registro-campo">
                    <Mail size={18} aria-hidden="true" />
                    <input
                      id="correo"
                      name="correo"
                      type="email"
                      placeholder="correo@ejemplo.com"
                      value={datos.correo}
                      onChange={manejarCambio}
                      autoComplete="email"
                      maxLength={150}
                      required
                    />
                  </div>
                </div>
                <div className="registro-campo-grupo">
                  <label htmlFor="telefono">Teléfono *</label>
                  <div className="registro-campo">
                    <Phone size={18} aria-hidden="true" />
                    <input
                      id="telefono"
                      name="telefono"
                      type="tel"
                      placeholder="Ej. 70000000"
                      value={datos.telefono}
                      onChange={manejarCambio}
                      autoComplete="tel"
                      maxLength={30}
                      required
                    />
                  </div>
                </div>
              </div>
            </div>
            {}
            <div className="registro-seccion">
              <div className="registro-seccion-titulo">
                <div className="registro-seccion-icono">
                  <BriefcaseMedical size={19} />
                </div>
                <div>
                  <h3>Información profesional</h3>
                  <p>
                    Información relacionada con tu actividad
                    profesional.
                  </p>
                </div>
              </div>
              <div className="registro-grid">
                <div className="registro-campo-grupo">
                  <label htmlFor="especialidad">Especialidad *</label>
                  <div className="registro-campo">
                    <BriefcaseMedical size={18} aria-hidden="true" />
                    <select
                      id="especialidad"
                      name="especialidad"
                      value={datos.especialidad}
                      onChange={manejarCambio}
                      required
                    >
                      <option value="">
                        Selecciona una especialidad
                      </option>
                      <option value="Fisioterapia general">
                        Fisioterapia general
                      </option>
                      <option value="Fisioterapia deportiva">
                        Fisioterapia deportiva
                      </option>
                      <option value="Fisioterapia traumatológica">
                        Fisioterapia traumatológica
                      </option>
                      <option value="Fisioterapia neurológica">
                        Fisioterapia neurológica
                      </option>
                      <option value="Fisioterapia pediátrica">
                        Fisioterapia pediátrica
                      </option>
                      <option value="Fisioterapia geriátrica">
                        Fisioterapia geriátrica
                      </option>
                      <option value="Fisioterapia respiratoria">
                        Fisioterapia respiratoria
                      </option>
                      <option value="Otra">Otra</option>
                    </select>
                  </div>
                </div>
                <div className="registro-campo-grupo">
                  <label htmlFor="matricula">
                    Matrícula profesional
                    <span className="registro-opcional">
                      Opcional
                    </span>
                  </label>
                  <div className="registro-campo">
                    <Award size={18} aria-hidden="true" />
                    <input
                      id="matricula"
                      name="matricula"
                      type="text"
                      placeholder="Número de matrícula"
                      value={datos.matricula}
                      onChange={manejarCambio}
                      maxLength={80}
                    />
                  </div>
                </div>
                <div className="registro-campo-grupo registro-campo-completo">
                  <label htmlFor="biografia">
                    Biografía profesional
                    <span className="registro-opcional">
                      Opcional
                    </span>
                  </label>
                  <div className="registro-campo">
                    <BriefcaseMedical size={18} aria-hidden="true" />
                    <textarea
                      id="biografia"
                      name="biografia"
                      placeholder="Cuéntanos brevemente sobre tu experiencia y actividad profesional..."
                      value={datos.biografia}
                      onChange={manejarCambio}
                      maxLength={255}
                      rows={4}
                    />
                  </div>
                </div>
              </div>
            </div>
            {}
            <div className="registro-seccion">
              <div className="registro-seccion-titulo">
                <div className="registro-seccion-icono">
                  <Building2 size={19} />
                </div>
                <div>
                  <h3>Consultorio</h3>
                  <p>
                    Selecciona el consultorio al que perteneces.
                  </p>
                </div>
              </div>
              <div className="registro-grid">
                <div className="registro-campo-grupo registro-campo-completo">
                  <label htmlFor="consultorioId">
                    Consultorio
                    <span className="registro-opcional">
                      Opcional
                    </span>
                  </label>
                  <div className="registro-campo">
                    <Building2 size={18} aria-hidden="true" />
                    <select
                      id="consultorioId"
                      name="consultorioId"
                      value={datos.consultorioId}
                      onChange={manejarCambio}
                      disabled={cargandoConsultorios}
                    >
                      <option value="">
                        {cargandoConsultorios
                          ? 'Cargando consultorios...'
                          : 'Selecciona un consultorio'}
                      </option>
                      {consultorios.map((consultorio) => (
                        <option
                          key={consultorio.id}
                          value={consultorio.id}
                        >
                          {consultorio.nombre}
                        </option>
                      ))}
                    </select>
                  </div>
                  {errorConsultorios && (
                    <span className="registro-opcional">
                      {errorConsultorios}
                    </span>
                  )}
                  {!cargandoConsultorios &&
                    !errorConsultorios &&
                    consultorios.length === 0 && (
                      <span className="registro-opcional">
                        No hay consultorios activos registrados.
                        Puedes continuar sin seleccionar uno.
                      </span>
                    )}
                </div>
              </div>
            </div>
            {}
            <div className="registro-seccion">
              <div className="registro-seccion-titulo">
                <div className="registro-seccion-icono">
                  <LockKeyhole size={19} />
                </div>
                <div>
                  <h3>Seguridad de la cuenta</h3>
                  <p>
                    Establece una contraseña para proteger tu acceso.
                  </p>
                </div>
              </div>
              <div className="registro-grid">
                <div className="registro-campo-grupo">
                  <label htmlFor="password">Contraseña *</label>
                  <div className="registro-campo">
                    <LockKeyhole size={18} aria-hidden="true" />
                    <input
                      id="password"
                      name="password"
                      type={mostrarPassword ? 'text' : 'password'}
                      placeholder="Crea una contraseña"
                      value={datos.password}
                      onChange={manejarCambio}
                      autoComplete="new-password"
                      minLength={8}
                      maxLength={72}
                      required
                    />
                    <button
                      type="button"
                      className="registro-boton-ojo"
                      onClick={() =>
                        setMostrarPassword((actual) => !actual)
                      }
                      aria-label={
                        mostrarPassword
                          ? 'Ocultar contraseña'
                          : 'Mostrar contraseña'
                      }
                      aria-pressed={mostrarPassword}
                    >
                      {mostrarPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                  {datos.password && (
                    <div
                      className={`registro-fortaleza ${fortaleza.clase}`}
                    >
                      <div className="registro-fortaleza-barras">
                        {[1, 2, 3].map((barra) => (
                          <span
                            key={barra}
                            className={
                              barra <= fortaleza.nivel ? 'activa' : ''
                            }
                          />
                        ))}
                      </div>
                      <span>
                        Seguridad: {fortaleza.texto}
                      </span>
                    </div>
                  )}
                  <div className="registro-requisitos">
                    <span
                      className={
                        requisitosPassword.longitud ? 'cumplido' : ''
                      }
                    >
                      {requisitosPassword.longitud ? '✓' : '○'} Mínimo
                      8 caracteres
                    </span>
                    <span
                      className={
                        requisitosPassword.mayuscula ? 'cumplido' : ''
                      }
                    >
                      {requisitosPassword.mayuscula ? '✓' : '○'} Una
                      mayúscula
                    </span>
                    <span
                      className={
                        requisitosPassword.minuscula ? 'cumplido' : ''
                      }
                    >
                      {requisitosPassword.minuscula ? '✓' : '○'} Una
                      minúscula
                    </span>
                    <span
                      className={
                        requisitosPassword.numero ? 'cumplido' : ''
                      }
                    >
                      {requisitosPassword.numero ? '✓' : '○'} Un número
                    </span>
                    <span
                      className={
                        requisitosPassword.simbolo ? 'cumplido' : ''
                      }
                    >
                      {requisitosPassword.simbolo ? '✓' : '○'} Un
                      símbolo especial
                    </span>
                  </div>
                </div>
                <div className="registro-campo-grupo">
                  <label htmlFor="confirmarPassword">
                    Confirmar contraseña *
                  </label>
                  <div className="registro-campo">
                    <LockKeyhole size={18} aria-hidden="true" />
                    <input
                      id="confirmarPassword"
                      name="confirmarPassword"
                      type={
                        mostrarConfirmacion ? 'text' : 'password'
                      }
                      placeholder="Repite tu contraseña"
                      value={datos.confirmarPassword}
                      onChange={manejarCambio}
                      autoComplete="new-password"
                      maxLength={72}
                      required
                    />
                    <button
                      type="button"
                      className="registro-boton-ojo"
                      onClick={() =>
                        setMostrarConfirmacion((actual) => !actual)
                      }
                      aria-label={
                        mostrarConfirmacion
                          ? 'Ocultar contraseña'
                          : 'Mostrar contraseña'
                      }
                      aria-pressed={mostrarConfirmacion}
                    >
                      {mostrarConfirmacion ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                  {datos.confirmarPassword && (
                    <span
                      className={
                        datos.password === datos.confirmarPassword
                          ? 'registro-coincidencia correcta'
                          : 'registro-coincidencia incorrecta'
                      }
                    >
                      {datos.password === datos.confirmarPassword
                        ? 'Las contraseñas coinciden'
                        : 'Las contraseñas no coinciden'}
                    </span>
                  )}
                </div>
              </div>
            </div>
            {}
            <label className="registro-terminos">
              <input
                type="checkbox"
                checked={aceptaTerminos}
                onChange={(e) => {
                  setAceptaTerminos(e.target.checked);
                  setMensaje('');
                }}
                required
              />
              <span>
                He leído y acepto los términos y condiciones y la
                política de privacidad de FisioControl.
              </span>
            </label>
            {mensaje && (
              <div
                className="registro-mensaje"
                role="status"
                aria-live="polite"
              >
                {mensaje}
              </div>
            )}
            <button
              className="registro-boton"
              type="submit"
              disabled={cargando || cargandoConsultorios}
            >
              {cargando
                ? 'Creando cuenta...'
                : 'Crear cuenta profesional'}
            </button>
          </form>
          <div className="registro-login-enlace">
            <span>¿Ya tienes una cuenta?</span>
            <Link to="/login">Iniciar sesión</Link>
          </div>
          <div className="registro-seguridad">
            <ShieldCheck size={16} />
            <span>Tu información estará protegida</span>
          </div>
        </div>
      </section>
    </main>
  );
}
export default Registro;
