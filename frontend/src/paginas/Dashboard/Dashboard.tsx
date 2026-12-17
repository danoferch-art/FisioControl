import { Navigate, Outlet, useNavigate } from "react-router-dom";
import MenuLateral from "../../componentes/MenuLateral/MenuLateral";
import Encabezado from "../../componentes/Encabezado/Encabezado";
import AsistenteVirtual from "../../componentes/AsistenteVirtual/AsistenteVirtual";
import "./Dashboard.css";
interface Usuario {
  nombre: string;
  apellido: string;
  rol: string;
}
function Dashboard() {
  const navigate = useNavigate();
  const accessToken =
    localStorage.getItem("access_token") ||
    sessionStorage.getItem("access_token");
  let usuario: Usuario | null = null;
  try {
    const usuarioGuardado =
      localStorage.getItem("usuario") ||
      sessionStorage.getItem("usuario");
    usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  } catch {
    usuario = null;
  }
  if (!accessToken || !usuario) {
    return <Navigate to="/login" replace />;
  }
  const manejarCerrarSesion = () => {
    localStorage.removeItem("access_token");
    sessionStorage.removeItem("access_token");
    localStorage.removeItem("usuario");
    sessionStorage.removeItem("usuario");
    navigate("/login", { replace: true });
  };
  return (
    <div className="dashboard-layout">
      <MenuLateral
        usuario={usuario}
        onCerrarSesion={manejarCerrarSesion}
      />
      <main className="dashboard-principal">
        <Encabezado />
        <div className="dashboard-contenido">
          <Outlet />
        </div>
      </main>
      <AsistenteVirtual />
    </div>
  );
}
export default Dashboard;