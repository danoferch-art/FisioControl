import { useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from 'lucide-react';
import { Turnstile, type TurnstileInstance } from '@marsidev/react-turnstile';
import { api } from '../../servicios/api';
import './Login.css';
interface RespuestaLogin {
  mensaje: string;
  access_token: string;
  usuario: {
    id: number;
    nombre: string;
    apellido: string;
    correo: string;
    rol: string;
  };
}
function Login() {
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [recordar, setRecordar] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');
  const [captchaToken, setCaptchaToken] = useState('');
  const [mostrarCaptcha, setMostrarCaptcha] = useState(false);
  const turnstileRef = useRef<TurnstileInstance>(null);
  const manejarLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    if (mostrarCaptcha && !captchaToken) {
      setError('Completa la verificación de seguridad.');
      return;
    }
    setCargando(true);
    try {
      const datos = await api<RespuestaLogin>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          correo: correo.trim().toLowerCase(),
          password,
          ...(mostrarCaptcha ? { captchaToken } : {}),
        }),
      });
      if (!datos.access_token || !datos.usuario) {
        throw new Error('La respuesta del servidor no es válida.');
      }
      localStorage.removeItem('access_token');
      sessionStorage.removeItem('access_token');
      localStorage.removeItem('usuario');
      sessionStorage.removeItem('usuario');
      const almacenamiento = recordar ? localStorage : sessionStorage;
      almacenamiento.setItem('access_token', datos.access_token);
      almacenamiento.setItem('usuario', JSON.stringify(datos.usuario));
      window.location.replace('/dashboard');
    } catch (err) {
      const mensaje =
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con el servidor.';
      setError(mensaje);
      if (
        mensaje.includes('Intento 2 de 3') ||
        mensaje.includes('Debes completar la verificación CAPTCHA')
      ) {
        setMostrarCaptcha(true);
      }
      if (mostrarCaptcha) {
        turnstileRef.current?.reset();
        setCaptchaToken('');
      }
    } finally {
      setCargando(false);
    }
  };
  return (
    <main className="login-container">
      <section className="login-presentacion">
        <div className="marca">
          <div className="marca-icono">
            <Activity size={27} />
          </div>
          <span>FisioControl</span>
        </div>
        <div className="presentacion-contenido">
          <span className="etiqueta">
            GESTIÓN PROFESIONAL DE FISIOTERAPIA
          </span>
          <h1>Tu salud en movimiento.</h1>
          <p>
            Administra tus pacientes, organiza tus citas y
            realiza el seguimiento de tratamientos desde
            una plataforma sencilla y profesional.
          </p>
        </div>
        <div className="presentacion-pie">
          <span>Gestión inteligente de fisioterapia</span>
          <span>© 2026 FisioControl</span>
        </div>
      </section>
      <section className="login-formulario">
        <div className="formulario-contenido">
          <div className="bienvenida">
            <div className="icono-movil">
              <Activity size={28} />
            </div>
            <span className="subtitulo">ACCESO PROFESIONAL</span>
            <h2>Iniciar sesión</h2>
            <p>
              Ingresa tus credenciales para acceder a tu espacio de trabajo.
            </p>
          </div>
          <form onSubmit={manejarLogin}>
            <label htmlFor="correo">Correo electrónico</label>
            <div className="campo">
              <Mail size={19} aria-hidden="true" />
              <input
                id="correo"
                name="correo"
                type="email"
                placeholder="correo@ejemplo.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
            <label htmlFor="password">Contraseña</label>
            <div className="campo">
              <LockKeyhole size={19} aria-hidden="true" />
              <input
                id="password"
                name="password"
                type={mostrarPassword ? 'text' : 'password'}
                placeholder="Ingresa tu contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="boton-ojo"
                onClick={() => setMostrarPassword((actual) => !actual)}
                aria-label={
                  mostrarPassword
                    ? 'Ocultar contraseña'
                    : 'Mostrar contraseña'
                }
                aria-pressed={mostrarPassword}
              >
                {mostrarPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <div className="opciones">
              <label className="recordar">
                <input
                  type="checkbox"
                  checked={recordar}
                  onChange={(e) => setRecordar(e.target.checked)}
                />
                Recordarme
              </label>
              <Link to="/recuperar">¿Olvidaste tu contraseña?</Link>
            </div>
            {mostrarCaptcha && (
              <div className="captcha">
                <Turnstile
                  ref={turnstileRef}
                  siteKey={import.meta.env.VITE_TURNSTILE_SITE_KEY}
                  onSuccess={setCaptchaToken}
                  onExpire={() => setCaptchaToken('')}
                  onError={() => setCaptchaToken('')}
                />
              </div>
            )}
            {error && (
              <p className="mensaje-error" role="alert">
                {error}
              </p>
            )}
            <button
              className="boton-ingresar"
              type="submit"
              disabled={cargando || (mostrarCaptcha && !captchaToken)}
            >
              {cargando ? 'Ingresando...' : 'Ingresar al sistema'}
            </button>
          </form>
          <div className="registro-enlace">
            <span>¿Todavía no tienes una cuenta?</span>
            <Link to="/registro">Crear cuenta</Link>
          </div>
          <div className="seguridad">
            <LockKeyhole size={15} />
            <span>Acceso protegido al sistema</span>
          </div>
        </div>
      </section>
    </main>
  );
}
export default Login;
