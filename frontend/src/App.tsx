import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./paginas/login/Login";
import Dashboard from "./paginas/Dashboard/Dashboard";
import InicioDashboard from "./paginas/Dashboard/Inicio";
import Pacientes from "./paginas/Pacientes/Pacientes";
import Citas from "./paginas/Citas/Citas";
import Tratamientos from "./paginas/Tratamientos/Tratamientos";
import Estadisticas from "./paginas/Estadisticas/Estadisticas";
import Reportes from "./paginas/Reportes/Reportes";
import Configuracion from "./paginas/Configuracion/Configuracion";
import Perfil from "./paginas/Perfil/Perfil";
import Registro from "./paginas/Registro/Registro";
import Recuperar from "./paginas/Recuperar/Recuperar";
import "./App.css";
function App() {
  const token =
    localStorage.getItem("access_token") ||
    sessionStorage.getItem("access_token");
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/recuperar" element={<Recuperar />} />
        <Route
          path="/"
          element={
            token ? <Dashboard /> : <Navigate to="/login" replace />
          }
        >
          <Route index element={<Navigate to="/login" replace />} />
          <Route path="dashboard" element={<InicioDashboard />} />
          <Route path="pacientes" element={<Pacientes />} />
          <Route path="citas" element={<Citas />} />
          <Route path="tratamientos" element={<Tratamientos />} />
          <Route path="estadisticas" element={<Estadisticas />} />
          <Route path="reportes" element={<Reportes />} />
          <Route path="configuracion" element={<Configuracion />} />
          <Route path="perfil" element={<Perfil />} />
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
export default App;