import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import {
  Activity,
  LayoutDashboard,
  Users,
  CalendarDays,
  ClipboardList,
  ChartNoAxesColumn,
  FileText,
  Settings,
  LogOut,
  Ellipsis,
  X,
} from "lucide-react";
import "./MenuLateral.css";
interface UsuarioMenu {
  nombre: string;
  apellido: string;
  rol: string;
}
interface MenuLateralProps {
  usuario?: UsuarioMenu;
  onCerrarSesion?: () => void;
}
const opcionesPrincipales = [
  {
    nombre: "Inicio",
    ruta: "/dashboard",
    icono: LayoutDashboard,
  },
  {
    nombre: "Pacientes",
    ruta: "/pacientes",
    icono: Users,
  },
  {
    nombre: "Citas",
    ruta: "/citas",
    icono: CalendarDays,
  },
  {
    nombre: "Tratamientos",
    ruta: "/tratamientos",
    icono: ClipboardList,
  },
];
const opcionesSecundarias = [
  {
    nombre: "Estadísticas",
    ruta: "/estadisticas",
    icono: ChartNoAxesColumn,
  },
  {
    nombre: "Reportes",
    ruta: "/reportes",
    icono: FileText,
  },
  {
    nombre: "Configuración",
    ruta: "/configuracion",
    icono: Settings,
  },
];
function MenuLateral({
  usuario = {
    nombre: "Nombre",
    apellido: "Apellido",
    rol: "Fisioterapeuta",
  },
  onCerrarSesion,
}: MenuLateralProps) {
  const [masAbierto, setMasAbierto] = useState(false);
  const nombreCompleto = `${usuario.nombre} ${usuario.apellido}`;
  const iniciales = `${usuario.nombre.charAt(0)}${usuario.apellido.charAt(0)}`.toUpperCase();
  const cerrarMas = () => {
    setMasAbierto(false);
  };
  const manejarCerrarSesion = () => {
    cerrarMas();
    onCerrarSesion?.();
  };

  useEffect(() => {
    if (!masAbierto) return;
    const manejarTecla = (evento: KeyboardEvent) => {
      if (evento.key === "Escape") {
        cerrarMas();
      }
    };
    window.addEventListener("keydown", manejarTecla);
    return () => {
      window.removeEventListener("keydown", manejarTecla);
    };
  }, [masAbierto]);
  return (
    <>

      <aside className="menu-lateral">
        <div className="menu-logo">
          <div className="logo-icono">
            <Activity size={25} />
          </div>
          <div>
            <h2>FisioControl</h2>
            <span>GESTIÓN PROFESIONAL</span>
          </div>
        </div>
        <div className="menu-seccion">
          <span className="menu-titulo">MENÚ PRINCIPAL</span>
          <nav
            className="menu-navegacion"
            aria-label="Navegación principal"
          >
            {opcionesPrincipales.map((opcion) => {
              const Icono = opcion.icono;
              return (
                <NavLink
                  key={opcion.ruta}
                  to={opcion.ruta}
                  end={opcion.ruta === "/dashboard"}
                  className={({ isActive }) =>
                    `menu-opcion ${isActive ? "activo" : ""}`
                  }
                >
                  <Icono size={19} />
                  <span>{opcion.nombre}</span>
                </NavLink>
              );
            })}
            {opcionesSecundarias.map((opcion) => {
              const Icono = opcion.icono;
              return (
                <NavLink
                  key={opcion.ruta}
                  to={opcion.ruta}
                  className={({ isActive }) =>
                    `menu-opcion ${isActive ? "activo" : ""}`
                  }
                >
                  <Icono size={19} />
                  <span>{opcion.nombre}</span>
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="menu-inferior">
          <NavLink
            to="/perfil"
            className="menu-perfil"
            title="Ver mi perfil"
          >
            <div className="perfil-avatar">{iniciales}</div>
            <div className="perfil-info">
              <strong>{nombreCompleto}</strong>
              <span>{usuario.rol}</span>
            </div>
          </NavLink>
          <button
            type="button"
            className="menu-cerrar"
            onClick={manejarCerrarSesion}
            disabled={!onCerrarSesion}
            title={
              !onCerrarSesion
                ? "Disponible cuando conectemos el inicio de sesión"
                : "Cerrar sesión"
            }
          >
            <LogOut size={18} />
            <span>Cerrar sesión</span>
          </button>
        </div>
      </aside>
      <nav
        className="menu-movil"
        aria-label="Navegación móvil"
      >
        {opcionesPrincipales.map((opcion) => {
          const Icono = opcion.icono;
          return (
            <NavLink
              key={opcion.ruta}
              to={opcion.ruta}
              end={opcion.ruta === "/dashboard"}
              onClick={cerrarMas}
              className={({ isActive }) =>
                `menu-movil-opcion ${isActive ? "activo" : ""}`
              }
            >
              <Icono size={21} />
              <span>{opcion.nombre}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          className={`menu-movil-opcion ${masAbierto ? "activo" : ""}`}
          onClick={() => setMasAbierto((actual) => !actual)}
          aria-expanded={masAbierto}
          aria-controls="panel-mas-opciones"
          aria-label="Más opciones"
        >
          {masAbierto ? <X size={21} /> : <Ellipsis size={23} />}
          <span>Más</span>
        </button>
      </nav>
      {masAbierto && (
        <>
          <button
            className="menu-movil-fondo"
            type="button"
            aria-label="Cerrar menú"
            onClick={cerrarMas}
          />
          <section
            id="panel-mas-opciones"
            className="menu-mas-panel"
            aria-label="Más opciones de navegación"
          >
            <div className="menu-mas-encabezado">
              <div>
                <strong>Más opciones</strong>
                <span>Administración del centro</span>
              </div>
              <button
                type="button"
                onClick={cerrarMas}
                aria-label="Cerrar"
              >
                <X size={20} />
              </button>
            </div>
            {opcionesSecundarias.map((opcion) => {
              const Icono = opcion.icono;
              return (
                <NavLink
                  key={opcion.ruta}
                  to={opcion.ruta}
                  onClick={cerrarMas}
                  className={({ isActive }) =>
                    `menu-mas-opcion ${isActive ? "activo" : ""}`
                  }
                >
                  <Icono size={19} />
                  <span>{opcion.nombre}</span>
                </NavLink>
              );
            })}
            <NavLink
              to="/perfil"
              className="menu-mas-perfil"
              onClick={cerrarMas}
              title="Ver mi perfil"
            >
              <div className="perfil-avatar">{iniciales}</div>
              <div className="perfil-info">
                <strong>{nombreCompleto}</strong>
                <span>{usuario.rol}</span>
              </div>
            </NavLink>
            <button
              type="button"
              className="menu-mas-cerrar"
              onClick={manejarCerrarSesion}
              disabled={!onCerrarSesion}
              title={
                !onCerrarSesion
                  ? "Disponible cuando conectemos el inicio de sesión"
                  : "Cerrar sesión"
              }
            >
              <LogOut size={18} />
              <span>Cerrar sesión</span>
            </button>
          </section>
        </>
      )}
    </>
  );
}
export default MenuLateral;