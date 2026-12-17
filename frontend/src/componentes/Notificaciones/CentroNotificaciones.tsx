import { useEffect, useRef, useState } from 'react';
import {
  Bell,
  CalendarClock,
  CalendarPlus,
  Check,
  CheckCheck,
  ClipboardCheck,
  Clock,
  X,
  LoaderCircle,
  RefreshCw,
} from 'lucide-react';
import { api } from '../../servicios/api';
import './CentroNotificaciones.css';
type Notificacion = {
  id: number;
  titulo: string;
  mensaje: string;
  creadoEn: string;
  leida: boolean;
  tipo: 'cita' | 'tratamiento' | 'nueva';
};
type NotificacionBackend = {
  id: number;
  titulo: string;
  mensaje: string;
  creadoEn: string;
  leida: boolean;
  leidaEn: string | null;
};
function obtenerTiempo(fecha: string): string {
  const fechaNotificacion = new Date(fecha);
  const ahora = new Date();
  if (Number.isNaN(fechaNotificacion.getTime())) {
    return 'Fecha no disponible';
  }
  const diferencia = Math.max(
    0,
    ahora.getTime() - fechaNotificacion.getTime()
  );
  const minutos = Math.floor(diferencia / 60000);
  const horas = Math.floor(minutos / 60);
  const dias = Math.floor(horas / 24);
  if (minutos < 1) return 'Ahora mismo';
  if (minutos < 60) return `Hace ${minutos} min`;
  if (horas < 24) return `Hace ${horas} ${horas === 1 ? 'hora' : 'horas'}`;
  if (dias === 1) return 'Ayer';
  return `Hace ${dias} días`;
}
function obtenerTipo(titulo: string): Notificacion['tipo'] {
  const texto = titulo.toLowerCase();
  if (texto.includes('tratamiento') || texto.includes('seguimiento')) {
    return 'tratamiento';
  }
  if (texto.includes('nueva') || texto.includes('registrada')) {
    return 'nueva';
  }
  return 'cita';
}

function CentroNotificaciones() {
  const [abierto, setAbierto] = useState(false);
  const [notificaciones, setNotificaciones] = useState<Notificacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');
  const contenedorRef = useRef<HTMLDivElement>(null);
  const noLeidas = notificaciones.filter(
    (notificacion) => !notificacion.leida
  ).length;
  const cargarNotificaciones = async () => {
    try {
      setError('');
      const respuesta = await api<NotificacionBackend[]>(
        '/notificaciones'
      );
      const datos = Array.isArray(respuesta) ? respuesta : [];
      setNotificaciones(
        datos.map((notificacion) => ({
          id: notificacion.id,
          titulo: notificacion.titulo,
          mensaje: notificacion.mensaje,
          creadoEn: notificacion.creadoEn,
          leida: Boolean(notificacion.leida),
          tipo: obtenerTipo(notificacion.titulo),
        }))
      );
    } catch (error) {
      console.error('Error al cargar notificaciones:', error);
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudieron cargar las notificaciones.'
      );
    } finally {
      setCargando(false);
    }
  };
  useEffect(() => {
    cargarNotificaciones();
  }, []);

  useEffect(() => {
    const cerrarAlHacerClickFuera = (evento: MouseEvent) => {
      if (
        contenedorRef.current &&
        !contenedorRef.current.contains(evento.target as Node)
      ) {
        setAbierto(false);
      }
    };
    const cerrarConEscape = (evento: KeyboardEvent) => {
      if (evento.key === 'Escape') {
        setAbierto(false);
      }
    };
    document.addEventListener('mousedown', cerrarAlHacerClickFuera);
    document.addEventListener('keydown', cerrarConEscape);
    return () => {
      document.removeEventListener(
        'mousedown',
        cerrarAlHacerClickFuera
      );
      document.removeEventListener('keydown', cerrarConEscape);
    };
  }, []);

  const marcarComoLeida = async (id: number) => {
    try {
      setError('');
      await api(`/notificaciones/${id}/leida`, {
        method: 'PATCH',
      });
      setNotificaciones((actuales) =>
        actuales.map((notificacion) =>
          notificacion.id === id
            ? { ...notificacion, leida: true }
            : notificacion
        )
      );
    } catch (error) {
      console.error('Error al marcar como leída:', error);
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudo marcar la notificación.'
      );
    }
  };

  const marcarTodasComoLeidas = async () => {
    try {
      setActualizando(true);
      setError('');
      await api('/notificaciones/leer-todas', {
        method: 'PATCH',
      });
      setNotificaciones((actuales) =>
        actuales.map((notificacion) => ({
          ...notificacion,
          leida: true,
        }))
      );
    } catch (error) {
      console.error('Error al marcar todas:', error);
      setError(
        error instanceof Error
          ? error.message
          : 'No se pudieron actualizar las notificaciones.'
      );
    } finally {
      setActualizando(false);
    }
  };

  const obtenerIcono = (tipo: Notificacion['tipo']) => {
    switch (tipo) {
      case 'cita':
        return CalendarClock;
      case 'tratamiento':
        return ClipboardCheck;
      case 'nueva':
        return CalendarPlus;
      default:
        return Bell;
    }
  };
  return (
    <div className="notificaciones-contenedor" ref={contenedorRef}>
      <button
        className={`boton-notificacion ${abierto ? 'activo' : ''}`}
        type="button"
        aria-label={`Notificaciones${
          noLeidas > 0 ? `, ${noLeidas} nuevas` : ''
        }`}
        aria-expanded={abierto}
        onClick={() => setAbierto((actual) => !actual)}
      >
        <Bell size={20} />
        {noLeidas > 0 && (
          <span className="notificacion-indicador">
            {noLeidas > 9 ? '9+' : noLeidas}
          </span>
        )}
      </button>
      {abierto && (
        <div className="notificaciones-panel">
          <div className="notificaciones-cabecera">
            <div>
              <h3>Notificaciones</h3>
              <p>
                {noLeidas > 0
                  ? `Tienes ${noLeidas} notificaciones nuevas`
                  : 'Estás al día'}
              </p>
            </div>
            <button
              className="notificaciones-cerrar"
              type="button"
              aria-label="Cerrar notificaciones"
              onClick={() => setAbierto(false)}
            >
              <X size={18} />
            </button>
          </div>
          {noLeidas > 0 && (
            <button
              className="notificaciones-marcar-todas"
              type="button"
              onClick={marcarTodasComoLeidas}
              disabled={actualizando}
            >
              {actualizando ? (
                <LoaderCircle size={16} className="girando" />
              ) : (
                <CheckCheck size={16} />
              )}
              {actualizando
                ? 'Actualizando...'
                : 'Marcar todas como leídas'}
            </button>
          )}
          <div className="notificaciones-lista">
            {cargando ? (
              <div className="notificaciones-vacias">
                <LoaderCircle size={28} className="girando" />
                <h4>Cargando notificaciones</h4>
                <p>Consultando tus notificaciones.</p>
              </div>
            ) : error && notificaciones.length === 0 ? (
              <div className="notificaciones-vacias">
                <Bell size={28} />
                <h4>No se pudieron cargar</h4>
                <p>{error}</p>
                <button type="button" onClick={cargarNotificaciones}>
                  <RefreshCw size={14} />
                  Reintentar
                </button>
              </div>
            ) : notificaciones.length > 0 ? (
              notificaciones.map((notificacion) => {
                const Icono = obtenerIcono(notificacion.tipo);
                return (
                  <button
                    key={notificacion.id}
                    type="button"
                    className={`notificacion-item ${
                      !notificacion.leida ? 'no-leida' : ''
                    }`}
                    onClick={() =>
                      !notificacion.leida &&
                      marcarComoLeida(notificacion.id)
                    }
                  >
                    <div
                      className={`notificacion-icono ${notificacion.tipo}`}
                    >
                      <Icono size={19} />
                    </div>
                    <div className="notificacion-contenido">
                      <div className="notificacion-titulo">
                        <h4>{notificacion.titulo}</h4>
                        {!notificacion.leida && (
                          <span className="notificacion-punto" />
                        )}
                      </div>
                      <p>{notificacion.mensaje}</p>
                      <span className="notificacion-tiempo">
                        <Clock size={12} />
                        {obtenerTiempo(notificacion.creadoEn)}
                      </span>
                    </div>
                    {!notificacion.leida && (
                      <span className="notificacion-check">
                        <Check size={14} />
                      </span>
                    )}
                  </button>
                );
              })
            ) : (
              <div className="notificaciones-vacias">
                <Bell size={28} />
                <h4>No tienes notificaciones</h4>
                <p>Cuando haya novedades aparecerán aquí.</p>
              </div>
            )}
          </div>
          <div className="notificaciones-pie">
            <span>FisioControl</span>
            <span>Centro de notificaciones</span>
          </div>
        </div>
      )}
    </div>
  );
}
export default CentroNotificaciones;