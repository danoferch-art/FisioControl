const API_URL = "/api";
export function obtenerToken(): string | null {
  return (
    localStorage.getItem("access_token") ||
    sessionStorage.getItem("access_token")
  );
}
export async function api<T = any>(
  endpoint: string,
  opciones: RequestInit = {}
): Promise<T> {
  const token = obtenerToken();
  const headers = new Headers(opciones.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  const esFormData =
    typeof FormData !== "undefined" &&
    opciones.body instanceof FormData;
  if (
    opciones.body &&
    !esFormData &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }
  const ruta = endpoint.startsWith("/api/")
    ? endpoint
    : `${API_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;
  let respuesta: Response;
  try {
    respuesta = await fetch(ruta, {
      ...opciones,
      headers,
    });
  } catch {
    throw new Error(
      "No se pudo conectar con el servidor. Verifica tu conexión."
    );
  }
  const texto = await respuesta.text();
  let datos: any = null;
  if (texto) {
    try {
      datos = JSON.parse(texto);
    } catch {
      datos = texto;
    }
  }
    if (!respuesta.ok) {
    let mensaje = "";
    if (datos?.message) {
      mensaje = Array.isArray(datos.message)
        ? datos.message.join(", ")
        : String(datos.message);
    } else if (typeof datos === "string" && datos.trim()) {
      mensaje = datos;
    }
    if (respuesta.status === 401 && token) {
      throw new Error(
        "Tu sesión no es válida o ha expirado. Inicia sesión nuevamente."
      );
    }
    if (!mensaje) {
      mensaje =
        respuesta.status === 403
          ? "No tienes permisos para realizar esta acción."
          : "Ocurrió un error al comunicarse con el servidor.";
    }
    throw new Error(mensaje);
  }
  return datos as T;
}