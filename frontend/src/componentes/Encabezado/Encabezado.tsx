import { useEffect } from 'react';
import { Search, ChevronRight } from 'lucide-react';
import {
  Link,
  useLocation,
  useSearchParams,
} from 'react-router-dom';
import CentroNotificaciones from '../Notificaciones/CentroNotificaciones';
import './Encabezado.css';
interface Pagina {
  ruta: string;
  titulo: string;
  descripcion: string;
  buscador: boolean;
  placeholder: string;
}
interface Usuario {
  nombre?: string;
  apellido?: string;
  correo?: string;
  rol?: string;
}
const paginas: Pagina[] = [
  {
    ruta: '/dashboard',
    titulo: 'Panel principal',
    descripcion: 'Resumen general de tu consultorio',
    buscador: true,
    placeholder: 'Buscar pacientes...',
  },
  {
    ruta: '/pacientes',
    titulo: 'Pacientes',
    descripcion: 'Administra y consulta la información de tus pacientes',
    buscador: true,
    placeholder: 'Buscar pacientes...',
  },
  {
    ruta: '/citas',
    titulo: 'Citas',
    descripcion: 'Organiza y consulta las citas de tu consultorio',
    buscador: true,
    placeholder: 'Buscar citas...',
  },
  {
    ruta: '/tratamientos',
    titulo: 'Tratamientos',
    descripcion: 'Gestiona los tratamientos y el seguimiento de tus pacientes',
    buscador: true,
    placeholder: 'Buscar tratamientos...',
  },
  {
    ruta: '/estadisticas',
    titulo: 'Estadísticas',
    descripcion: 'Analiza el rendimiento y la actividad de tu consultorio',
    buscador: false,
    placeholder: '',
  },
  {
    ruta: '/reportes',
    titulo: 'Reportes',
    descripcion: 'Consulta y genera informes de tu actividad',
    buscador: false,
    placeholder: '',
  },
  {
    ruta: '/configuracion',
    titulo: 'Configuración',
    descripcion: 'Personaliza las preferencias de FisioControl',
    buscador: false,
    placeholder: '',
  },
  {
    ruta: '/perfil',
    titulo: 'Mi perfil',
    descripcion: 'Administra tu información personal y profesional',
    buscador: false,
    placeholder: '',
  },
];
function obtenerUsuario(): Usuario | null {
  try {
    const usuarioGuardado =
      localStorage.getItem('usuario') ||
      sessionStorage.getItem('usuario');
    return usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  } catch {
    return null;
  }
}
function obtenerIniciales(usuario: Usuario | null): string {
  if (!usuario) return 'FC';
  const nombre = usuario.nombre?.trim() || '';
  const apellido = usuario.apellido?.trim() || '';
  return (
    `${nombre.charAt(0)}${apellido.charAt(0)}`.toUpperCase() || 'FC'
  );
}
function Encabezado() {
  const { pathname } = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const rutaActual = pathname.replace(/\/+$/, '') || '/dashboard';
  const paginaActual =
    paginas.find(
      (pagina) =>
        rutaActual === pagina.ruta ||
        rutaActual.startsWith(`${pagina.ruta}/`)
    ) ?? paginas[0];
  const terminoBusqueda = searchParams.get('buscar') || '';
  useEffect(() => {
    if (searchParams.has('buscar')) {
      const nuevosParametros = new URLSearchParams(searchParams);
      nuevosParametros.delete('buscar');
      setSearchParams(nuevosParametros, { replace: true });
    }
  }, [pathname]);
  const manejarBusqueda = (valor: string) => {
    const nuevosParametros = new URLSearchParams(searchParams);
    if (valor.trim()) {
      nuevosParametros.set('buscar', valor);
    } else {
      nuevosParametros.delete('buscar');
    }
    setSearchParams(nuevosParametros, { replace: true });
  };
  const usuario = obtenerUsuario();
  const nombreCompleto = usuario
    ? `${usuario.nombre || ''} ${usuario.apellido || ''}`.trim()
    : '';
  return (
    <header className="encabezado">
      <div className="encabezado-informacion">
        <nav
          className="encabezado-migajas"
          aria-label="Ruta de navegación"
        >
          <span>FisioControl</span>
          <ChevronRight size={14} aria-hidden="true" />
          <span className="migaja-activa" aria-current="page">
            {paginaActual.titulo}
          </span>
        </nav>
        <div className="encabezado-titulo">
          <h2>{paginaActual.titulo}</h2>
          <p>{paginaActual.descripcion}</p>
        </div>
      </div>
      <div className="encabezado-acciones">
        {paginaActual.buscador && (
          <div className="buscador" role="search">
            <Search size={18} aria-hidden="true" />
            <input
              type="search"
              value={terminoBusqueda}
              onChange={(evento) =>
                manejarBusqueda(evento.target.value)
              }
              placeholder={paginaActual.placeholder}
              aria-label={paginaActual.placeholder}
            />
          </div>
        )}
        <CentroNotificaciones />
        <div
          className="encabezado-separador"
          aria-hidden="true"
        />
        <Link
          to="/perfil"
          className="encabezado-perfil"
          aria-label="Ir a mi perfil"
          title="Mi perfil"
        >
          <div className="encabezado-avatar" aria-hidden="true">
            {obtenerIniciales(usuario)}
          </div>
          <div className="encabezado-perfil-info">
            <span className="perfil-nombre">
              {nombreCompleto || 'Mi cuenta'}
            </span>
            <span className="perfil-descripcion">
              {usuario?.rol || 'Ver perfil'}
            </span>
          </div>
        </Link>
      </div>
    </header>
  );
}
export default Encabezado;