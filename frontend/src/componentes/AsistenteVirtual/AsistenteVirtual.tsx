import { useState, type FormEvent } from "react";
import "./AsistenteVirtual.css";
interface Mensaje {
    id: number;
    texto: string;
    tipo: "usuario" | "asistente";
}
const preguntasFrecuentes = [
    "¿Cómo registro un paciente?",
    "¿Cómo programo una cita?",
    "¿Cómo asigno un tratamiento?",
    "¿Cómo genero un reporte?",
];
function generarRespuesta(pregunta: string): string {
    const texto = pregunta.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    if (
    texto.includes("hola") ||
    texto.includes("buenos dias") ||
    texto.includes("buenas tardes") ||
    texto.includes("buenas noches")
    ) {
    return "¡Hola! 👋 Soy el asistente virtual de FisioControl. Estoy aquí para ayudarte a utilizar el sistema. ¿Qué necesitas saber?";
    }
    if (texto.includes("paciente") || texto.includes("registrar")) {
    return "Para registrar un paciente:\n\n1. Ingresa al módulo Pacientes desde el menú lateral.\n2. Selecciona el botón para agregar un nuevo paciente.\n3. Completa el formulario con sus datos.\n4. Guarda el registro.\n\n¡Así podrás incorporar un nuevo paciente a FisioControl!";
    }
    if (texto.includes("cita") || texto.includes("agenda") || texto.includes("programar")) {
    return "Para gestionar tus citas:\n\n1. Ingresa al módulo Citas.\n2. Selecciona la opción para crear una cita.\n3. Selecciona el paciente correspondiente.\n4. Introduce la fecha, hora y demás datos solicitados.\n5. Guarda la cita.\n\nPodrás consultar las citas desde el mismo módulo.";
    }
    if (texto.includes("tratamiento") || texto.includes("terapia")) {
    return "Para gestionar tratamientos:\n\n1. Accede al módulo Tratamientos.\n2. Selecciona la opción para crear un tratamiento.\n3. Busca y selecciona al paciente.\n4. Completa la información solicitada.\n5. Guarda el tratamiento.\n\nPuedes consultar los tratamientos registrados desde este módulo.";
    }
    if (texto.includes("reporte") || texto.includes("pdf")) {
    return "Para generar reportes:\n\n1. Ingresa al módulo Reportes.\n2. Selecciona el tipo de reporte disponible.\n3. Completa los filtros solicitados, si corresponde.\n4. Utiliza la opción de generar o descargar el reporte.\n\nPodrás obtener información organizada de tu gestión.";
}
    if (texto.includes("estadistica") || texto.includes("grafico")) {
    return "En el módulo Estadísticas puedes consultar información resumida de la actividad de FisioControl mediante indicadores y gráficos. Ingresa desde el menú lateral para visualizar los datos disponibles.";
}

if (texto.includes("configuracion")) {
    return "En el módulo Configuración puedes acceder a las opciones de personalización y administración del sistema, según los permisos habilitados para tu cuenta.";
}
if (texto.includes("perfil") || texto.includes("contraseña")) {
    return "Desde el módulo Perfil puedes consultar y gestionar la información personal de tu cuenta. Para cambiar tu contraseña, utiliza las opciones disponibles en tu perfil o en seguridad, según la configuración del sistema.";
}
if (texto.includes("funcion") || texto.includes("que hace") || texto.includes("que es fisiocontrol")) {
    return "FisioControl es un sistema de gestión para fisioterapeutas. Permite administrar:\n\n• Pacientes.\n• Citas.\n• Tratamientos.\n• Estadísticas.\n• Reportes.\n• Configuración y perfil de usuario.\n\nSu objetivo es facilitar la organización y gestión de la atención fisioterapéutica.";
}
if (texto.includes("ayuda") || texto.includes("puedes hacer")) {
    return "Puedo orientarte sobre el funcionamiento de FisioControl. Puedes preguntarme cómo registrar pacientes, programar citas, gestionar tratamientos, consultar estadísticas o generar reportes.";
}
return "No estoy seguro de haber entendido tu pregunta. 🤔\n\nPuedo ayudarte con:\n\n• Registro de pacientes.\n• Gestión de citas.\n• Tratamientos.\n• Estadísticas.\n• Reportes.\n• Configuración y perfil.\n\nIntenta preguntarme sobre alguno de estos módulos.";
}
function AsistenteVirtual() {
    const [abierto, setAbierto] = useState(false);
    const [pregunta, setPregunta] = useState("");
    const [escribiendo, setEscribiendo] = useState(false);
    const [mensajes, setMensajes] = useState<Mensaje[]>([
    {
    id: 1,
    tipo: "asistente",
    texto: "¡Hola! 👋 Soy el asistente virtual de FisioControl.\n\nEstoy aquí para ayudarte a utilizar el sistema. ¿Qué necesitas saber?",
    },
]);
const enviarMensaje = (textoPersonalizado?: string) => {
    const texto = (textoPersonalizado ?? pregunta).trim();
    if (!texto || escribiendo) return;
    const nuevoMensaje: Mensaje = {
        id: Date.now(),
        texto,
        tipo: "usuario",
    };
    setMensajes((anteriores) => [...anteriores, nuevoMensaje]);
    setPregunta("");
    setEscribiendo(true);

    window.setTimeout(() => {
        const respuesta: Mensaje = {
        id: Date.now() + 1,
        texto: generarRespuesta(texto),
        tipo: "asistente",
        };
        setMensajes((anteriores) => [...anteriores, respuesta]);
        setEscribiendo(false);
    }, 500);
};
    const manejarEnvio = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    enviarMensaje();
    };
    const reiniciarChat = () => {
    setMensajes([
        {
        id: Date.now(),
        tipo: "asistente",
        texto: "¡Hola nuevamente! 👋 ¿En qué puedo ayudarte?",
        },
    ]);
    };
    return (
    <div className="asistente-contenedor">
        {abierto && (
        <section
            className="asistente-ventana"
            aria-label="Asistente virtual de FisioControl"
        >
            <header className="asistente-encabezado">
            <div className="asistente-identidad">
                <div className="asistente-avatar">🤖</div>
                <div>
                <h3>FisioControl AI</h3>
                <span>
                    <i className="asistente-indicador" />
                    Asistente virtual
                </span>
                </div>
            </div>
            <div className="asistente-acciones">
                <button
                type="button"
                onClick={reiniciarChat}
                title="Reiniciar conversación"
                aria-label="Reiniciar conversación"
                >
                ↻
                </button>
                <button
                type="button"
                onClick={() => setAbierto(false)}
                title="Cerrar asistente"
                aria-label="Cerrar asistente"
                >
                ×
                </button>
            </div>
            </header>
            <div className="asistente-mensajes" aria-live="polite">
            {mensajes.map((mensaje) => (
            <div
                key={mensaje.id}
                className={`asistente-mensaje ${
                mensaje.tipo === "usuario" ? "mensaje-usuario" : "mensaje-bot"
                }`}
            >
                {mensaje.tipo === "asistente" && (
                <div className="mensaje-avatar">🤖</div>
                )}
                <div className="mensaje-contenido">
                {mensaje.texto.split("\n").map((linea, index) => (
                    <span key={index}>
                    {linea}
                    <br />
                    </span>
                ))}
                </div>
            </div>
            ))}
            {escribiendo && (
            <div className="asistente-escribiendo">
                El asistente está respondiendo...
            </div>
            )}
        </div>
        {mensajes.length === 1 && (
            <div className="asistente-sugerencias">
            <p>Preguntas frecuentes:</p>
            {preguntasFrecuentes.map((item) => (
                <button
                key={item}
                type="button"
                onClick={() => enviarMensaje(item)}
                disabled={escribiendo}
                >
                    {item}
                </button>
                ))}
            </div>
            )}
            <form className="asistente-formulario" onSubmit={manejarEnvio}>
            <input
                type="text"
                value={pregunta}
                onChange={(e) => setPregunta(e.target.value)}
                placeholder="Escribe tu pregunta..."
                aria-label="Escribe tu pregunta"
                disabled={escribiendo}
            />
            <button
                type="submit"
                disabled={!pregunta.trim() || escribiendo}
                aria-label="Enviar mensaje"
            >
            ➤
            </button>
            </form>
            <footer className="asistente-pie">
            Asistente virtual de FisioControl
            </footer>
        </section>
    )}
    <button
        type="button"
        className="asistente-boton-flotante"
        onClick={() => setAbierto(!abierto)}
        aria-label={abierto ? "Cerrar asistente" : "Abrir asistente"}
        title="Asistente virtual"
        >
        {abierto ? "×" : "🤖"}
        </button>
    </div>
    );
}
export default AsistenteVirtual;