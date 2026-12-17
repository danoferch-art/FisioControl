import {
  useMemo,
  useState,
  type ChangeEvent,
  type FormEvent,
} from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  Mail,
  ArrowLeft,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  KeyRound,
} from "lucide-react";
import { api } from "../../servicios/api";
import "./Recuperar.css";
type Etapa = "correo" | "codigo";
type TipoMensaje = "error" | "exito" | "info";
interface RespuestaApi {
  mensaje?: string;
  message?: string;
}
function Recuperar() {
  const [etapa, setEtapa] = useState<Etapa>("correo");
  const [correo, setCorreo] = useState("");
  const [codigo, setCodigo] = useState("");
  const [password, setPassword] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmacion, setMostrarConfirmacion] = useState(false);
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState<TipoMensaje>("info");
  const [cargando, setCargando] = useState(false);
  const requisitos = useMemo(
    () => ({
      longitud: password.length >= 8,
      minuscula: /[a-z]/.test(password),
      mayuscula: /[A-Z]/.test(password),
      numero: /[0-9]/.test(password),
      simbolo: /[^A-Za-z0-9\s]/.test(password),
    }),
    [password]
  );
  const totalRequisitos = Object.values(requisitos).filter(Boolean).length;
  const passwordValida = totalRequisitos === 5;
  const fortaleza = useMemo(() => {
    if (!password) return { texto: "", clase: "", nivel: 0 };
    if (totalRequisitos <= 2) {
      return { texto: "Débil", clase: "debil", nivel: 1 };
    }
    if (totalRequisitos <= 4) {
      return { texto: "Intermedia", clase: "intermedia", nivel: 2 };
    }
    return { texto: "Fuerte", clase: "fuerte", nivel: 3 };
  }, [password, totalRequisitos]);
  const mostrarMensaje = (texto: string, tipo: TipoMensaje) => {
    setMensaje(texto);
    setTipoMensaje(tipo);
  };
  const manejarCorreo = (e: ChangeEvent<HTMLInputElement>) => {
    setCorreo(e.target.value);
    setMensaje("");
  };
  const manejarCodigo = (e: ChangeEvent<HTMLInputElement>) => {
    setCodigo(e.target.value.replace(/\D/g, "").slice(0, 6));
    setMensaje("");
  };
  const solicitarCodigo = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cargando) return;
    const correoNormalizado = correo.trim().toLowerCase();
    if (!correoNormalizado) {
      mostrarMensaje("Introduce tu correo electrónico.", "error");
      return;
    }
    setCargando(true);
    setMensaje("");
    try {
      const respuesta = await api<RespuestaApi>(
        "/recuperacion-password/solicitar",
        {
          method: "POST",
          body: JSON.stringify({
            correo: correoNormalizado,
          }),
        }
      );
      setCorreo(correoNormalizado);
      setEtapa("codigo");
      mostrarMensaje(
        respuesta?.mensaje ||
          respuesta?.message ||
          "Si el correo está registrado, recibirás un código de recuperación.",
        "exito"
      );
    } catch (error: unknown) {
      mostrarMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo enviar el código. Inténtalo nuevamente.",
        "error"
      );
    } finally {
      setCargando(false);
    }
  };
  const restablecerPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (cargando) return;
    if (codigo.length !== 6) {
      mostrarMensaje("El código debe contener 6 dígitos.", "error");
      return;
    }
    if (!passwordValida) {
      mostrarMensaje(
        "La contraseña todavía no cumple todos los requisitos.",
        "error"
      );
      return;
    }
    if (password !== confirmarPassword) {
      mostrarMensaje("Las contraseñas no coinciden.", "error");
      return;
    }
    setCargando(true);
    setMensaje("");
    try {
      const respuesta = await api<RespuestaApi>(
        "/recuperacion-password/restablecer",
        {
          method: "POST",
          body: JSON.stringify({
            correo: correo.trim().toLowerCase(),
            codigo,
            nuevaPassword: password,
          }),
        }
      );
      setEtapa("correo");
      setCodigo("");
      setPassword("");
      setConfirmarPassword("");
      setMostrarPassword(false);
      setMostrarConfirmacion(false);
      mostrarMensaje(
        respuesta?.mensaje ||
          respuesta?.message ||
          "Tu contraseña se restableció correctamente. Ya puedes iniciar sesión.",
        "exito"
      );
    } catch (error: unknown) {
      mostrarMensaje(
        error instanceof Error
          ? error.message
          : "No se pudo restablecer la contraseña.",
        "error"
      );
    } finally {
      setCargando(false);
    }
  };
  const volverAlCorreo = () => {
    if (cargando) return;
    setEtapa("correo");
    setCodigo("");
    setPassword("");
    setConfirmarPassword("");
    setMostrarPassword(false);
    setMostrarConfirmacion(false);
    setMensaje("");
  };
  return (
    <main className="recuperar-container">
      <section className="recuperar-presentacion">
        <div className="recuperar-marca">
          <div className="recuperar-logo">
            <Activity size={27} strokeWidth={2.5} />
          </div>
          <span>FisioControl</span>
        </div>
        <div className="recuperar-presentacion-contenido">
          <span className="recuperar-etiqueta">
            SEGURIDAD DE TU CUENTA
          </span>
          <h1>
            Recupera el acceso
            <br />
            a tu cuenta.
          </h1>
          <p>
            Te ayudamos a recuperar tu acceso de forma segura para que puedas
            continuar gestionando tu actividad profesional.
          </p>
          <div className="recuperar-beneficio">
            <CheckCircle2 size={19} />
            <span>Proceso de recuperación seguro</span>
          </div>
          <div className="recuperar-beneficio">
            <CheckCircle2 size={19} />
            <span>Verificación mediante código temporal</span>
          </div>
        </div>
        <div className="recuperar-pie">
          <span>FisioControl</span>
          <span>Bienestar y movimiento.</span>
        </div>
      </section>
      <section className="recuperar-formulario-panel">
        <div className="recuperar-formulario-contenido">
          <Link to="/login" className="recuperar-volver">
            <ArrowLeft size={17} />
            Volver al inicio de sesión
          </Link>
          <div className="recuperar-encabezado">
            <span className="recuperar-subtitulo">
              {etapa === "correo" ? "RECUPERACIÓN DE CUENTA" : "VERIFICACIÓN"}
            </span>
            <h2>
              {etapa === "correo"
                ? "¿Olvidaste tu contraseña?"
                : "Restablece tu contraseña"}
            </h2>
            <p>
              {etapa === "correo"
                ? "Introduce el correo electrónico asociado a tu cuenta. Te enviaremos un código para recuperar el acceso."
                : `Ingresa el código de 6 dígitos enviado a ${correo} y crea una nueva contraseña.`}
            </p>
          </div>
          {etapa === "correo" ? (
            <form className="recuperar-form" onSubmit={solicitarCodigo}>
              <div className="recuperar-campo">
                <label htmlFor="recuperar-correo">
                  Correo electrónico
                </label>
                <div className="recuperar-input-contenedor">
                  <Mail size={19} />
                  <input
                    id="recuperar-correo"
                    type="email"
                    placeholder="ejemplo@correo.com"
                    value={correo}
                    onChange={manejarCorreo}
                    autoComplete="email"
                    maxLength={150}
                    required
                    disabled={cargando}
                  />
                </div>
              </div>
              {mensaje && (
                <div
                  className={`recuperar-mensaje ${tipoMensaje}`}
                  role="alert"
                >
                  {mensaje}
                </div>
              )}
              <button
                type="submit"
                className="recuperar-boton"
                disabled={cargando}
              >
                {cargando ? "Enviando código..." : "Continuar"}
                {!cargando && (
                  <ArrowLeft className="recuperar-flecha" size={18} />
                )}
              </button>
            </form>
          ) : (
            <form className="recuperar-form" onSubmit={restablecerPassword}>
              <div className="recuperar-campo">
                <label htmlFor="recuperar-codigo">
                  Código de verificación
                </label>
                <div className="recuperar-input-contenedor">
                  <KeyRound size={19} />
                  <input
                    id="recuperar-codigo"
                    type="text"
                    inputMode="numeric"
                    placeholder="Ingresa los 6 dígitos"
                    value={codigo}
                    onChange={manejarCodigo}
                    maxLength={6}
                    required
                    disabled={cargando}
                  />
                </div>
                <small>
                  El código enviado a tu correo tiene una duración de 10 minutos.
                </small>
              </div>
              <div className="recuperar-campo">
                <label htmlFor="nueva-password">
                  Nueva contraseña
                </label>
                <div className="recuperar-input-contenedor">
                  <LockKeyhole size={19} />
                  <input
                    id="nueva-password"
                    type={mostrarPassword ? "text" : "password"}
                    placeholder="Crea una contraseña segura"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setMensaje("");
                    }}
                    autoComplete="new-password"
                    minLength={8}
                    maxLength={64}
                    required
                    disabled={cargando}
                  />
                  <button
                    type="button"
                    className="recuperar-mostrar-password"
                    onClick={() => setMostrarPassword(!mostrarPassword)}
                    aria-label={
                      mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    disabled={cargando}
                  >
                    {mostrarPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>
              {password && (
                <div className="recuperar-seguridad">
                  <div className="recuperar-seguridad-cabecera">
                    <span>Seguridad de la contraseña</span>
                    <strong className={fortaleza.clase}>
                      {fortaleza.texto}
                    </strong>
                  </div>
                  <div className="recuperar-barras">
                    {[1, 2, 3].map((nivel) => (
                      <span
                        key={nivel}
                        className={
                          nivel <= fortaleza.nivel ? fortaleza.clase : ""
                        }
                      />
                    ))}
                  </div>
                  <div className="recuperar-requisitos">
                    <span className={requisitos.longitud ? "cumplido" : ""}>
                      8 caracteres
                    </span>
                    <span className={requisitos.minuscula ? "cumplido" : ""}>
                      Una minúscula
                    </span>
                    <span className={requisitos.mayuscula ? "cumplido" : ""}>
                      Una mayúscula
                    </span>
                    <span className={requisitos.numero ? "cumplido" : ""}>
                      Un número
                    </span>
                    <span className={requisitos.simbolo ? "cumplido" : ""}>
                      Un símbolo
                    </span>
                  </div>
                </div>
              )}
              <div className="recuperar-campo">
                <label htmlFor="confirmar-password">
                  Confirmar contraseña
                </label>
                <div className="recuperar-input-contenedor">
                  <LockKeyhole size={19} />
                  <input
                    id="confirmar-password"
                    type={mostrarConfirmacion ? "text" : "password"}
                    placeholder="Repite tu nueva contraseña"
                    value={confirmarPassword}
                    onChange={(e) => {
                      setConfirmarPassword(e.target.value);
                      setMensaje("");
                    }}
                    autoComplete="new-password"
                    maxLength={64}
                    required
                    disabled={cargando}
                  />
                  <button
                    type="button"
                    className="recuperar-mostrar-password"
                    onClick={() =>
                      setMostrarConfirmacion(!mostrarConfirmacion)
                    }
                    aria-label={
                      mostrarConfirmacion
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                    disabled={cargando}
                  >
                    {mostrarConfirmacion ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
                {confirmarPassword && (
                  <small
                    className={
                      password === confirmarPassword
                        ? "recuperar-coincide"
                        : "recuperar-no-coincide"
                    }
                  >
                    {password === confirmarPassword
                      ? "Las contraseñas coinciden."
                      : "Las contraseñas no coinciden."}
                  </small>
                )}
              </div>
              {mensaje && (
                <div
                  className={`recuperar-mensaje ${tipoMensaje}`}
                  role="alert"
                >
                  {mensaje}
                </div>
              )}
              <button
                type="submit"
                className="recuperar-boton"
                disabled={cargando}
              >
                {cargando
                  ? "Restableciendo contraseña..."
                  : "Restablecer contraseña"}
                {!cargando && <ShieldCheck size={18} />}
              </button>
              <button
                type="button"
                className="recuperar-cambiar-correo"
                onClick={volverAlCorreo}
                disabled={cargando}
              >
                <ArrowLeft size={16} />
                Cambiar correo electrónico
              </button>
            </form>
          )}
          <div className="recuperar-ayuda">
            ¿Recordaste tu contraseña?{" "}
            <Link to="/login">Inicia sesión</Link>
          </div>
          <div className="recuperar-seguridad-pie">
            <ShieldCheck size={16} />
            <span>Tu información se mantiene protegida.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
export default Recuperar;
