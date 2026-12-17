-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Servidor: 127.0.0.1
-- Tiempo de generación: 17-12-2026 a las 06:28:17
-- Versión del servidor: 10.4.32-MariaDB
-- Versión de PHP: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `fisiocontrol`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `antecedentes_medicos`
--

CREATE TABLE `antecedentes_medicos` (
  `id` int(10) UNSIGNED NOT NULL,
  `paciente_id` int(10) UNSIGNED NOT NULL,
  `tipo` varchar(80) DEFAULT NULL,
  `descripcion` text NOT NULL,
  `fecha_registro` datetime NOT NULL DEFAULT current_timestamp(),
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `antecedentes_medicos`
--

INSERT INTO `antecedentes_medicos` (`id`, `paciente_id`, `tipo`, `descripcion`, `fecha_registro`, `eliminado_en`, `creado_en`) VALUES
(1, 2, 'Antecedentes quirúrgicos y traumatológicos', 'Paciente refiere cirugía de rodilla hace tres años. Actualmente presenta molestias leves al realizar actividad física.', '2026-12-14 12:58:27', '2026-12-14 13:04:03', '2026-12-14 16:58:27');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `citas`
--

CREATE TABLE `citas` (
  `id` int(10) UNSIGNED NOT NULL,
  `paciente_id` int(10) UNSIGNED NOT NULL,
  `fisioterapeuta_id` int(10) UNSIGNED NOT NULL,
  `fecha_hora_inicio` datetime NOT NULL,
  `fecha_hora_fin` datetime NOT NULL,
  `estado` enum('pendiente','confirmada','completada','cancelada','no_asistio') NOT NULL DEFAULT 'pendiente',
  `motivo` varchar(255) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Volcado de datos para la tabla `citas`
--

INSERT INTO `citas` (`id`, `paciente_id`, `fisioterapeuta_id`, `fecha_hora_inicio`, `fecha_hora_fin`, `estado`, `motivo`, `observaciones`, `eliminado_en`, `creado_en`, `actualizado_en`) VALUES
(1, 2, 1, '2026-12-15 10:00:00', '2026-12-15 11:00:00', 'confirmada', 'Dolor lumbar - control', 'Paciente confirmó su asistencia', '2026-12-14 19:55:47', '2026-12-14 23:52:10', '2026-12-14 23:55:47'),
(2, 7, 3, '2026-12-25 12:30:00', '2026-12-25 13:00:00', 'cancelada', 'Masoterapia', 'hacerle masoterapia', '2026-12-15 21:22:49', '2026-12-15 13:47:44', '2026-12-16 02:08:31'),
(3, 6, 3, '2026-12-15 10:30:00', '2026-12-15 11:00:00', 'cancelada', 'Rehabilitación deportiva', 'rehabilitacion\n', NULL, '2026-12-15 13:49:52', '2026-12-16 02:08:40'),
(4, 10, 3, '2026-12-15 22:30:00', '2026-12-15 23:00:00', 'completada', 'Electroterapia', 'dolor', NULL, '2026-12-16 02:09:51', '2026-12-16 02:25:44'),
(5, 8, 3, '2027-12-25 12:30:00', '2027-12-25 12:45:00', 'confirmada', 'Electroterapia', 'dolor lumbar xd\n', NULL, '2026-12-16 02:27:10', '2026-12-16 18:20:48');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuraciones`
--

CREATE TABLE `configuraciones` (
  `id` int(10) UNSIGNED NOT NULL,
  `clave` varchar(100) NOT NULL,
  `valor` text DEFAULT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `configuraciones`
--

INSERT INTO `configuraciones` (`id`, `clave`, `valor`, `descripcion`, `actualizado_en`) VALUES
(1, 'intentos_maximos_login', '3', 'Cantidad máxima de intentos fallidos de inicio de sesión', '2026-12-14 04:01:36'),
(2, 'minutos_bloqueo_login', '15', 'Tiempo de bloqueo después de superar los intentos permitidos', '2026-12-14 04:01:36'),
(3, 'duracion_token_recuperacion_minutos', '30', 'Validez del enlace de recuperación de contraseña', '2026-12-14 04:01:36');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `consultorios`
--

CREATE TABLE `consultorios` (
  `id` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(120) NOT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `correo` varchar(150) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `consultorios`
--

INSERT INTO `consultorios` (`id`, `nombre`, `direccion`, `telefono`, `correo`, `activo`, `eliminado_en`, `creado_en`, `actualizado_en`) VALUES
(1, 'camacho', 'camacho', '846864564', NULL, 1, NULL, '2026-12-15 06:43:36', '2026-12-15 06:43:36'),
(2, 'Centro de Fisioterapia Integral', 'Av. 6 de Agosto #1250, Zona Central', '71234567', 'contacto@fisioterapiaintegral.com', 1, NULL, '2026-12-15 08:22:33', '2026-12-15 08:22:33'),
(3, 'Clínica de Rehabilitación San Miguel', 'Calle 21 de Calacoto #450', '76543210', 'info@rehabilitacionsanmiguel.com', 1, NULL, '2026-12-15 08:22:33', '2026-12-15 08:22:33'),
(4, 'Consultorio Físico Vital', 'Av. Busch #890, Miraflores', '78901234', 'fisicovital@gmail.com', 1, NULL, '2026-12-15 08:22:33', '2026-12-15 08:22:33'),
(5, 'Centro de Rehabilitación Vida Activa', 'Calle Comercio #320, Zona Norte', '69874521', 'vidaactiva@gmail.com', 1, NULL, '2026-12-15 08:22:33', '2026-12-15 08:22:33');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `evaluaciones`
--

CREATE TABLE `evaluaciones` (
  `id` int(10) UNSIGNED NOT NULL,
  `paciente_id` int(10) UNSIGNED NOT NULL,
  `fisioterapeuta_id` int(10) UNSIGNED NOT NULL,
  `fecha_evaluacion` datetime NOT NULL DEFAULT current_timestamp(),
  `motivo_consulta` text DEFAULT NULL,
  `diagnostico` text DEFAULT NULL,
  `evaluacion_fisica` text DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `evaluaciones`
--

INSERT INTO `evaluaciones` (`id`, `paciente_id`, `fisioterapeuta_id`, `fecha_evaluacion`, `motivo_consulta`, `diagnostico`, `evaluacion_fisica`, `observaciones`, `eliminado_en`, `creado_en`) VALUES
(1, 2, 1, '2026-12-14 19:09:07', 'Dolor persistente en la rodilla derecha', 'Sobrecarga muscular en miembro inferior derecho', 'Se observa limitación moderada durante la flexión de rodilla', 'Se recomienda continuar con seguimiento fisioterapéutico', '2026-12-14 19:12:47', '2026-12-14 23:09:07');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `fisioterapeutas`
--

CREATE TABLE `fisioterapeutas` (
  `id` int(10) UNSIGNED NOT NULL,
  `usuario_id` int(10) UNSIGNED NOT NULL,
  `consultorio_id` int(10) UNSIGNED DEFAULT NULL,
  `especialidad` varchar(120) DEFAULT NULL,
  `matricula` varchar(80) DEFAULT NULL,
  `telefono_profesional` varchar(30) DEFAULT NULL,
  `biografia` text DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `experiencia` varchar(100) DEFAULT NULL,
  `formacion` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `fisioterapeutas`
--

INSERT INTO `fisioterapeutas` (`id`, `usuario_id`, `consultorio_id`, `especialidad`, `matricula`, `telefono_profesional`, `biografia`, `activo`, `eliminado_en`, `creado_en`, `actualizado_en`, `experiencia`, `formacion`) VALUES
(1, 1, NULL, 'Fisioterapia deportiva', 'FIS-2026-001', '70011223', 'Especialista en rehabilitación deportiva', 1, NULL, '2026-12-14 15:34:14', '2026-12-15 04:05:30', NULL, NULL),
(2, 2, NULL, 'Fisioterapia deportiva', 'FISIO-TEST-002', '76543210', 'Cuenta de prueba para verificar el aislamiento de pacientes', 1, NULL, '2026-12-14 16:25:47', '2026-12-14 16:25:47', NULL, NULL),
(3, 3, 1, 'Fisioterapia general', '98484', '73216519', NULL, 1, NULL, '2026-12-15 06:43:36', '2026-12-15 06:43:36', '5', 'lic nose'),
(4, 4, 2, 'Fisioterapia neurológica', 'asddada', '77558844', 'asdasdadsa', 1, NULL, '2026-12-15 08:24:49', '2026-12-15 08:24:49', NULL, NULL),
(5, 5, 5, 'Fisioterapia deportiva', '5465465132', '75212747', 'noseeee', 1, NULL, '2026-12-15 16:30:50', '2026-12-15 16:30:50', NULL, NULL);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `notificaciones`
--

CREATE TABLE `notificaciones` (
  `id` int(10) UNSIGNED NOT NULL,
  `fisioterapeuta_id` int(10) UNSIGNED NOT NULL,
  `cita_id` int(10) UNSIGNED NOT NULL,
  `titulo` varchar(150) NOT NULL,
  `mensaje` text NOT NULL,
  `leida` tinyint(1) NOT NULL DEFAULT 0,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `leida_en` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `pacientes`
--

CREATE TABLE `pacientes` (
  `id` int(10) UNSIGNED NOT NULL,
  `fisioterapeuta_id` int(10) UNSIGNED NOT NULL,
  `nombres` varchar(100) NOT NULL,
  `apellidos` varchar(100) NOT NULL,
  `ci` varchar(30) NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `fecha_nacimiento` date DEFAULT NULL,
  `sexo` enum('masculino','femenino','otro','no_especificado') NOT NULL DEFAULT 'no_especificado',
  `telefono` varchar(30) DEFAULT NULL,
  `correo` varchar(150) DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL,
  `contacto_emergencia` varchar(150) DEFAULT NULL,
  `telefono_emergencia` varchar(30) DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `pacientes`
--

INSERT INTO `pacientes` (`id`, `fisioterapeuta_id`, `nombres`, `apellidos`, `ci`, `activo`, `fecha_nacimiento`, `sexo`, `telefono`, `correo`, `direccion`, `contacto_emergencia`, `telefono_emergencia`, `observaciones`, `eliminado_en`, `creado_en`, `actualizado_en`) VALUES
(1, 1, 'Carlos Alberto', 'Mendoza Rojas', '98765432', 1, '1995-06-15', 'masculino', '70011223', 'carlos.mendoza@gmail.com', 'La Paz, Bolivia', 'María Rojas', '76543210', 'Paciente actualizado correctamente desde EchoAPI', '2026-12-14 12:21:54', '2026-12-14 16:17:08', '2026-12-14 16:21:54'),
(2, 1, 'Paciente', 'Prueba Aislamiento', '12345678', 1, NULL, 'masculino', '70000001', NULL, NULL, NULL, NULL, NULL, NULL, '2026-12-14 16:40:11', '2026-12-14 16:40:11'),
(3, 3, 'juan', 'mamani', '242343', 0, '2011-11-11', 'masculino', '234234234', NULL, 'el alto', NULL, NULL, NULL, NULL, '2026-12-15 07:30:42', '2026-12-16 01:36:40'),
(4, 1, 'camilo', 'alvarez', '89451321', 1, '2007-12-11', 'masculino', '6433242', NULL, 'la paz', NULL, NULL, NULL, '2026-12-15 03:32:00', '2026-12-15 07:31:46', '2026-12-15 07:32:00'),
(5, 1, 'asdasd', 'juan', '435345s', 1, '2003-09-05', 'masculino', 'sdf', NULL, 'la paz', NULL, NULL, NULL, NULL, '2026-12-15 07:32:43', '2026-12-15 07:32:43'),
(6, 3, 'Chacalito', 'Chacalon', '8855226644', 0, '2004-05-05', 'masculino', '75296458', 'chaca@gmail.com', 'Cochayork', 'PapaChacalon', '54698312', 'sin observaciones', NULL, '2026-12-15 07:43:00', '2026-12-16 18:19:42'),
(7, 3, 'karina', 'monte', '515165151', 1, '2006-11-11', 'femenino', '234123131', NULL, 'el alto', NULL, NULL, NULL, NULL, '2026-12-15 07:54:08', '2026-12-16 18:17:08'),
(8, 3, 'jhamil', 'Aru', '7788441122', 1, '2002-05-14', 'masculino', '77665239', 'bebe@gmail.com', 'av buenos aires', 'mami bebe', '8498454651', 'es muy bebe', NULL, '2026-12-15 15:01:39', '2026-12-16 01:43:19'),
(9, 3, 'Angela Magdiel', 'Fernandez Chipana', '9925265', 1, '2001-09-29', 'femenino', '7352565', 'angiemag@gmail.com', 'agustin iturricha', 'Danilo Fernandez', '73216519', 'Lesión muscular', NULL, '2026-12-16 01:39:36', '2026-12-16 01:40:01'),
(10, 3, 'Sonia', 'Chipana', '5511231', 1, '1979-05-30', 'femenino', '60142428', 'SoniaCHip@gmail.com', 'Agustin Iturricha', 'Angie', '54654665465', 'Dolor articular', NULL, '2026-12-16 01:42:30', '2026-12-16 01:42:30');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `paciente_tratamientos`
--

CREATE TABLE `paciente_tratamientos` (
  `id` int(10) UNSIGNED NOT NULL,
  `paciente_id` int(10) UNSIGNED NOT NULL,
  `tratamiento_id` int(10) UNSIGNED NOT NULL,
  `fisioterapeuta_id` int(10) UNSIGNED NOT NULL,
  `fecha_inicio` date NOT NULL,
  `fecha_fin` date DEFAULT NULL,
  `estado` enum('planificado','en_curso','finalizado','suspendido') NOT NULL DEFAULT 'planificado',
  `objetivos` text DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ;

--
-- Volcado de datos para la tabla `paciente_tratamientos`
--

INSERT INTO `paciente_tratamientos` (`id`, `paciente_id`, `tratamiento_id`, `fisioterapeuta_id`, `fecha_inicio`, `fecha_fin`, `estado`, `objetivos`, `observaciones`, `eliminado_en`, `creado_en`, `actualizado_en`) VALUES
(1, 2, 2, 1, '2026-12-15', '2027-01-05', 'en_curso', 'Mejorar la movilidad y recuperar fuerza muscular.', 'Se observa evolución favorable.', '2026-12-14 21:02:49', '2026-12-15 01:00:37', '2026-12-15 01:02:49'),
(2, 6, 2, 3, '2026-12-15', '2026-12-25', 'en_curso', 'disminuir dolecias', 'ninguna', '2026-12-15 22:49:20', '2026-12-15 14:12:00', '2026-12-16 02:49:20'),
(3, 7, 2, 3, '2026-12-15', '2026-12-30', 'en_curso', 'jghj', NULL, '2026-12-15 22:51:40', '2026-12-15 14:51:02', '2026-12-16 02:51:40'),
(4, 8, 5, 3, '2026-12-16', '2026-12-25', 'planificado', 'fortalecer los musculos', 'con cuidado ñose', '2026-12-16 00:02:23', '2026-12-16 04:00:54', '2026-12-16 04:02:23'),
(5, 9, 5, 3, '2026-12-16', '2027-12-17', 'planificado', 'ñsoeeeeee', 'añaaa', '2026-12-16 14:21:41', '2026-12-16 04:12:35', '2026-12-16 18:21:41'),
(6, 7, 6, 3, '2026-12-16', '2027-12-11', 'en_curso', 'sin objetivos', 'sin observaciones', NULL, '2026-12-16 18:22:22', '2026-12-16 18:22:22');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `permisos`
--

CREATE TABLE `permisos` (
  `id` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `permisos`
--

INSERT INTO `permisos` (`id`, `nombre`, `descripcion`, `creado_en`) VALUES
(1, 'dashboard.ver', 'Consultar el panel principal', '2026-12-14 04:01:36'),
(2, 'pacientes.ver', 'Consultar pacientes propios', '2026-12-14 04:01:36'),
(3, 'pacientes.crear', 'Registrar pacientes', '2026-12-14 04:01:36'),
(4, 'pacientes.editar', 'Editar pacientes propios', '2026-12-14 04:01:36'),
(5, 'pacientes.eliminar', 'Eliminar logicamente pacientes propios', '2026-12-14 04:01:36'),
(6, 'citas.ver', 'Consultar citas propias', '2026-12-14 04:01:36'),
(7, 'citas.crear', 'Crear citas propias', '2026-12-14 04:01:36'),
(8, 'citas.editar', 'Modificar citas propias', '2026-12-14 04:01:36'),
(9, 'citas.eliminar', 'Cancelar o eliminar logicamente citas propias', '2026-12-14 04:01:36'),
(10, 'tratamientos.ver', 'Consultar catalogo de tratamientos', '2026-12-14 04:01:36'),
(11, 'tratamientos.gestionar', 'Administrar tratamientos asignados', '2026-12-14 04:01:36'),
(12, 'evaluaciones.gestionar', 'Registrar evaluaciones', '2026-12-14 04:01:36'),
(13, 'sesiones.gestionar', 'Registrar sesiones', '2026-12-14 04:01:36'),
(14, 'reportes.ver_propios', 'Consultar reportes propios', '2026-12-14 04:01:36'),
(15, 'reportes.ver_globales', 'Consultar reportes generales', '2026-12-14 04:01:36'),
(16, 'usuarios.gestionar', 'Administrar usuarios', '2026-12-14 04:01:36'),
(17, 'roles.gestionar', 'Administrar roles y permisos', '2026-12-14 04:01:36'),
(18, 'auditoria.ver', 'Consultar registros de acceso', '2026-12-14 04:01:36'),
(19, 'configuracion.gestionar', 'Administrar configuraciones', '2026-12-14 04:01:36');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `preferencias_usuario`
--

CREATE TABLE `preferencias_usuario` (
  `id` int(10) UNSIGNED NOT NULL,
  `usuario_id` int(10) UNSIGNED NOT NULL,
  `idioma` varchar(10) NOT NULL DEFAULT 'es',
  `formato_fecha` varchar(20) NOT NULL DEFAULT 'DD/MM/AAAA',
  `formato_hora` varchar(20) NOT NULL DEFAULT '24 horas',
  `zona_horaria` varchar(100) NOT NULL DEFAULT 'America/La_Paz',
  `tema` varchar(20) NOT NULL DEFAULT 'claro',
  `notificaciones_citas` tinyint(1) NOT NULL DEFAULT 1,
  `notificaciones_recordatorios` tinyint(1) NOT NULL DEFAULT 1,
  `notificaciones_tratamientos` tinyint(1) NOT NULL DEFAULT 0,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `preferencias_usuario`
--

INSERT INTO `preferencias_usuario` (`id`, `usuario_id`, `idioma`, `formato_fecha`, `formato_hora`, `zona_horaria`, `tema`, `notificaciones_citas`, `notificaciones_recordatorios`, `notificaciones_tratamientos`, `creado_en`, `actualizado_en`) VALUES
(1, 3, 'en', 'DD/MM/AAAA', '24 horas', 'America/La_Paz', 'claro', 1, 1, 0, '2026-12-15 15:21:00', '2026-12-15 15:24:25');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `recuperacion_password`
--

CREATE TABLE `recuperacion_password` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` int(10) UNSIGNED NOT NULL,
  `token_hash` varchar(255) NOT NULL,
  `expiracion` datetime NOT NULL,
  `utilizado` tinyint(1) NOT NULL DEFAULT 0,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `recuperacion_password`
--

INSERT INTO `recuperacion_password` (`id`, `usuario_id`, `token_hash`, `expiracion`, `utilizado`, `creado_en`) VALUES
(1, 5, '2517acf86a3bd126c028ad12d23e1238eb81c300b486d5a210dbcec9602cf84c', '2026-12-15 13:01:12', 1, '2026-12-15 16:31:12'),
(2, 5, '16fe21d0db35c9ee81e36ab532fab07be272711e0f825f06294f0aa96e4d3d3c', '2026-12-15 13:01:23', 1, '2026-12-15 16:31:23'),
(3, 5, '3d73444d9f474904c6fc0bbdc3a245e6176012be7255ebd698a6ce29d2cf8591', '2026-12-15 13:07:19', 1, '2026-12-15 16:37:19'),
(4, 5, '193cf299b0674d53a0b2ab00df2aaab5d871e0e23c227595127a947dadd1165a', '2026-12-15 13:19:57', 1, '2026-12-15 16:49:57'),
(5, 5, 'c272247ddcebb9b76dd45297f7d94cbdf527df837fdda24013dc1cc940a842a6', '2026-12-15 13:24:26', 1, '2026-12-15 16:54:26'),
(6, 5, 'd4af89ed503b9bb0f466823c37dc8de588c51bfa16795b19b4776d058049ff89', '2026-12-15 13:25:28', 0, '2026-12-15 16:55:28');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `registros_acceso`
--

CREATE TABLE `registros_acceso` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `usuario_id` int(10) UNSIGNED DEFAULT NULL,
  `correo_intentado` varchar(150) DEFAULT NULL,
  `ip` varchar(45) DEFAULT NULL,
  `navegador` varchar(500) DEFAULT NULL,
  `evento` enum('ingreso','salida','intento_fallido','bloqueo') NOT NULL,
  `fecha_hora` datetime NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `registros_acceso`
--

INSERT INTO `registros_acceso` (`id`, `usuario_id`, `correo_intentado`, `ip`, `navegador`, `evento`, `fecha_hora`) VALUES
(1, NULL, 'admin@test.com', '::1', 'EchoapiRuntime/1.1.0', 'intento_fallido', '2026-12-14 11:13:07'),
(2, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 11:40:19'),
(3, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 11:49:49'),
(4, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:14:32'),
(5, 2, 'andrea.prueba@gmail.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:27:03'),
(6, 2, 'andrea.prueba@gmail.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:27:31'),
(7, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:34:55'),
(8, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:37:44'),
(9, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:38:08'),
(10, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:38:36'),
(11, 2, 'andrea.prueba@gmail.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:41:58'),
(12, 2, 'andrea.prueba@gmail.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:42:13'),
(13, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:45:40'),
(14, 1, 'carlos.fisio@test.com', '::1', 'EchoapiRuntime/1.1.0', 'ingreso', '2026-12-14 12:46:22'),
(15, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:06:22'),
(16, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:15:24'),
(17, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:43:51'),
(18, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:44:32'),
(19, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:57:21'),
(20, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:57:33'),
(21, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:58:00'),
(22, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:58:13'),
(23, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 02:58:25'),
(24, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 03:13:15'),
(25, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 03:13:31'),
(26, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 03:18:08'),
(27, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 03:31:06'),
(28, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 03:33:06'),
(29, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 20:49:12'),
(30, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 21:02:55'),
(31, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'salida', '2026-12-15 21:03:44'),
(32, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 21:03:52'),
(33, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'salida', '2026-12-15 21:03:58'),
(34, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 21:12:46'),
(35, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'salida', '2026-12-15 21:15:41'),
(36, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'intento_fallido', '2026-12-15 21:15:49'),
(37, 1, 'carlos.fisio@test.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'intento_fallido', '2026-12-15 21:15:51'),
(38, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 21:22:11'),
(39, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 22:08:15'),
(40, NULL, 'danoferch@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'intento_fallido', '2026-12-15 22:24:17'),
(41, NULL, 'danoferch@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'intento_fallido', '2026-12-15 22:24:27'),
(42, NULL, 'danoferch@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'intento_fallido', '2026-12-15 22:24:33'),
(43, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 22:24:57'),
(44, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-15 23:58:58'),
(45, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-16 11:46:31'),
(46, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-16 12:31:21'),
(47, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-16 13:00:27'),
(48, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'salida', '2026-12-16 14:16:43'),
(49, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-16 14:16:58'),
(50, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-16 14:23:20'),
(51, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'intento_fallido', '2026-12-16 16:00:28'),
(52, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'intento_fallido', '2026-12-16 16:00:54'),
(53, 3, 'danoferh@gmail.com', '::1', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/159.0.0.0 Safari/537.36', 'ingreso', '2026-12-16 16:01:26');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `roles`
--

CREATE TABLE `roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(50) NOT NULL,
  `descripcion` varchar(255) DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `roles`
--

INSERT INTO `roles` (`id`, `nombre`, `descripcion`, `creado_en`, `actualizado_en`) VALUES
(1, 'administrador', 'Acceso administrativo al sistema', '2026-12-14 04:01:36', '2026-12-14 04:01:36'),
(2, 'fisioterapeuta', 'Acceso profesional a sus propios pacientes y atenciones', '2026-12-14 04:01:36', '2026-12-14 04:01:36');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `rol_permisos`
--

CREATE TABLE `rol_permisos` (
  `rol_id` int(10) UNSIGNED NOT NULL,
  `permiso_id` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `rol_permisos`
--

INSERT INTO `rol_permisos` (`rol_id`, `permiso_id`) VALUES
(1, 1),
(1, 2),
(1, 3),
(1, 4),
(1, 5),
(1, 6),
(1, 7),
(1, 8),
(1, 9),
(1, 10),
(1, 11),
(1, 12),
(1, 13),
(1, 14),
(1, 15),
(1, 16),
(1, 17),
(1, 18),
(1, 19),
(2, 1),
(2, 2),
(2, 3),
(2, 4),
(2, 5),
(2, 6),
(2, 7),
(2, 8),
(2, 9),
(2, 10),
(2, 11),
(2, 12),
(2, 13),
(2, 14),
(2, 19);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sesiones`
--

CREATE TABLE `sesiones` (
  `id` int(10) UNSIGNED NOT NULL,
  `paciente_tratamiento_id` int(10) UNSIGNED NOT NULL,
  `paciente_id` int(10) UNSIGNED NOT NULL,
  `fisioterapeuta_id` int(10) UNSIGNED NOT NULL,
  `cita_id` int(10) UNSIGNED DEFAULT NULL,
  `fecha_sesion` datetime NOT NULL DEFAULT current_timestamp(),
  `numero_sesion` smallint(5) UNSIGNED DEFAULT NULL,
  `procedimientos` text DEFAULT NULL,
  `observaciones` text DEFAULT NULL,
  `evolucion` text DEFAULT NULL,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `tratamientos`
--

CREATE TABLE `tratamientos` (
  `id` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(150) NOT NULL,
  `descripcion` text DEFAULT NULL,
  `duracion_minutos` smallint(5) UNSIGNED DEFAULT NULL,
  `recomendaciones` text DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `tratamientos`
--

INSERT INTO `tratamientos` (`id`, `nombre`, `descripcion`, `duracion_minutos`, `recomendaciones`, `activo`, `eliminado_en`, `creado_en`, `actualizado_en`) VALUES
(1, 'Masoterapia terapéutica', 'Técnica terapéutica mediante masajes.', 45, 'Mantener reposo relativo después de la sesión.', 1, '2026-12-14 20:08:06', '2026-12-15 00:06:17', '2026-12-15 00:08:06'),
(2, 'Masoterapia', 'Técnica terapéutica mediante masajes.', 35, 'Evitar esfuerzos físicos después de la sesión.', 1, '2026-12-15 22:48:57', '2026-12-15 00:59:26', '2026-12-16 02:48:57'),
(3, 'masoterapia', 'askjdakhsd', 30, 'con cuidado', 1, '2026-12-15 09:58:00', '2026-12-15 13:57:37', '2026-12-15 13:58:00'),
(4, 'Fisioterapita Deportiva', 'Correr y camina', 30, 'Calentamiento y correr', 1, '2026-12-15 22:51:08', '2026-12-16 02:31:16', '2026-12-16 02:51:08'),
(5, 'Fisioterapia Deportiva', 'Correr y trotar y tomar agua', 30, 'calentar y llevar agua', 0, '2026-12-16 11:46:44', '2026-12-16 03:59:26', '2026-12-16 15:46:44'),
(6, 'Fisio nasal', 'entrenamientos pesados', 30, 'sin recomendaciones', 1, NULL, '2026-12-16 18:21:26', '2026-12-16 18:21:26');

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `usuarios`
--

CREATE TABLE `usuarios` (
  `id` int(10) UNSIGNED NOT NULL,
  `rol_id` int(10) UNSIGNED NOT NULL,
  `nombre` varchar(100) NOT NULL,
  `apellido` varchar(100) NOT NULL,
  `correo` varchar(150) NOT NULL,
  `password_hash` varchar(255) NOT NULL,
  `telefono` varchar(30) DEFAULT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT 1,
  `intentos_fallidos` tinyint(3) UNSIGNED NOT NULL DEFAULT 0,
  `bloqueado_hasta` datetime DEFAULT NULL,
  `ultimo_acceso` datetime DEFAULT NULL,
  `eliminado_en` datetime DEFAULT NULL,
  `creado_en` timestamp NOT NULL DEFAULT current_timestamp(),
  `actualizado_en` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  `fecha_nacimiento` date DEFAULT NULL,
  `direccion` varchar(255) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Volcado de datos para la tabla `usuarios`
--

INSERT INTO `usuarios` (`id`, `rol_id`, `nombre`, `apellido`, `correo`, `password_hash`, `telefono`, `activo`, `intentos_fallidos`, `bloqueado_hasta`, `ultimo_acceso`, `eliminado_en`, `creado_en`, `actualizado_en`, `fecha_nacimiento`, `direccion`) VALUES
(1, 2, 'Carlos', 'Perez', 'carlos.fisio@test.com', '$2b$12$tYI3bBZqnF73Ph8czqzG2O04artDkq/EI9FGXd2mGBaOhHMrrKgJi', '70000000', 1, 2, NULL, '2026-12-15 21:03:52', NULL, '2026-12-14 15:34:14', '2026-12-16 01:15:51', NULL, NULL),
(2, 2, 'Ani', 'Fernandez', 'andrea.prueba@gmail.com', '$2b$12$lpb/9W16W9qT8pZdy/KmB.e54NM5ucDrsNtRfJqPgxw6eI.StV1bu', '76543210', 1, 0, NULL, '2026-12-14 12:42:13', NULL, '2026-12-14 16:25:47', '2026-12-14 16:42:13', NULL, NULL),
(3, 2, 'Danilo damian', 'Fernandez Chipana', 'danoferh@gmail.com', '$2b$12$MbOzvTnoejW2/m2qlhpdJuIW4CuZdqj3C4RAduXbCmvTC/hHy.b6u', '73216519', 1, 0, NULL, '2026-12-16 16:01:26', NULL, '2026-12-15 06:43:36', '2026-12-16 20:01:26', '2003-08-11', 'av bueno calle aires'),
(4, 2, 'Jazmine', 'Apaza', 'jazmine123@gmail.com', '$2b$12$iGUoe3/7poHNngPRZaIJUunOc0e9oVNbzifTuhmL6/IyktSPiaABm', '77558844', 1, 2, NULL, '2026-12-15 04:25:39', NULL, '2026-12-15 08:24:49', '2026-12-15 23:55:54', NULL, NULL),
(5, 2, 'Fernando', 'Fernandez', 'urbanvibecdj@gmail.com', '$2b$12$6jAgRiWiDG21T0ojkdA21ubiJwmoqzTRJ2EYxn67rFd8UukHp8M4C', '75212747', 1, 0, NULL, NULL, NULL, '2026-12-15 16:30:50', '2026-12-15 16:30:50', NULL, NULL);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `antecedentes_medicos`
--
ALTER TABLE `antecedentes_medicos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_antecedentes_paciente` (`paciente_id`,`eliminado_en`);

--
-- Indices de la tabla `citas`
--
ALTER TABLE `citas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_citas_id_paciente_fisio` (`id`,`paciente_id`,`fisioterapeuta_id`),
  ADD KEY `fk_citas_paciente_propietario` (`paciente_id`,`fisioterapeuta_id`),
  ADD KEY `idx_citas_agenda` (`fisioterapeuta_id`,`fecha_hora_inicio`,`estado`),
  ADD KEY `idx_citas_paciente` (`paciente_id`,`fecha_hora_inicio`),
  ADD KEY `idx_citas_estado` (`estado`,`fecha_hora_inicio`);

--
-- Indices de la tabla `configuraciones`
--
ALTER TABLE `configuraciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_configuraciones_clave` (`clave`);

--
-- Indices de la tabla `consultorios`
--
ALTER TABLE `consultorios`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_consultorios_activo` (`activo`,`eliminado_en`);

--
-- Indices de la tabla `evaluaciones`
--
ALTER TABLE `evaluaciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_evaluaciones_id_propietario` (`id`,`fisioterapeuta_id`),
  ADD KEY `fk_evaluaciones_paciente_propietario` (`paciente_id`,`fisioterapeuta_id`),
  ADD KEY `idx_evaluaciones_paciente` (`paciente_id`,`fecha_evaluacion`),
  ADD KEY `idx_evaluaciones_fisio` (`fisioterapeuta_id`,`fecha_evaluacion`);

--
-- Indices de la tabla `fisioterapeutas`
--
ALTER TABLE `fisioterapeutas`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_fisioterapeutas_usuario` (`usuario_id`),
  ADD UNIQUE KEY `uq_fisioterapeutas_matricula` (`matricula`),
  ADD KEY `idx_fisioterapeutas_consultorio` (`consultorio_id`),
  ADD KEY `idx_fisioterapeutas_estado` (`activo`,`eliminado_en`);

--
-- Indices de la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_notificacion_cita` (`cita_id`),
  ADD KEY `idx_notificaciones_fisioterapeuta` (`fisioterapeuta_id`,`creado_en`),
  ADD KEY `idx_notificaciones_leida` (`fisioterapeuta_id`,`leida`);

--
-- Indices de la tabla `pacientes`
--
ALTER TABLE `pacientes`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_pacientes_ci` (`ci`),
  ADD UNIQUE KEY `uq_pacientes_id_propietario` (`id`,`fisioterapeuta_id`),
  ADD KEY `idx_pacientes_propietario` (`fisioterapeuta_id`,`eliminado_en`),
  ADD KEY `idx_pacientes_apellidos` (`apellidos`,`nombres`);

--
-- Indices de la tabla `paciente_tratamientos`
--
ALTER TABLE `paciente_tratamientos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_paciente_tratamiento_id_prop` (`id`,`paciente_id`,`fisioterapeuta_id`),
  ADD KEY `fk_pt_paciente_propietario` (`paciente_id`,`fisioterapeuta_id`),
  ADD KEY `fk_pt_tratamiento` (`tratamiento_id`),
  ADD KEY `idx_pt_paciente` (`paciente_id`,`estado`),
  ADD KEY `idx_pt_fisio` (`fisioterapeuta_id`,`estado`);

--
-- Indices de la tabla `permisos`
--
ALTER TABLE `permisos`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_permisos_nombre` (`nombre`);

--
-- Indices de la tabla `preferencias_usuario`
--
ALTER TABLE `preferencias_usuario`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_preferencias_usuario` (`usuario_id`);

--
-- Indices de la tabla `recuperacion_password`
--
ALTER TABLE `recuperacion_password`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_recuperacion_token` (`token_hash`),
  ADD KEY `idx_recuperacion_usuario` (`usuario_id`,`utilizado`,`expiracion`);

--
-- Indices de la tabla `registros_acceso`
--
ALTER TABLE `registros_acceso`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_registros_usuario_fecha` (`usuario_id`,`fecha_hora`),
  ADD KEY `idx_registros_evento_fecha` (`evento`,`fecha_hora`);

--
-- Indices de la tabla `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_roles_nombre` (`nombre`);

--
-- Indices de la tabla `rol_permisos`
--
ALTER TABLE `rol_permisos`
  ADD PRIMARY KEY (`rol_id`,`permiso_id`),
  ADD KEY `fk_rol_permisos_permiso` (`permiso_id`);

--
-- Indices de la tabla `sesiones`
--
ALTER TABLE `sesiones`
  ADD PRIMARY KEY (`id`),
  ADD KEY `fk_sesiones_tratamiento_propietario` (`paciente_tratamiento_id`,`paciente_id`,`fisioterapeuta_id`),
  ADD KEY `fk_sesiones_cita_propietario` (`cita_id`,`paciente_id`,`fisioterapeuta_id`),
  ADD KEY `idx_sesiones_tratamiento` (`paciente_tratamiento_id`,`fecha_sesion`),
  ADD KEY `idx_sesiones_paciente` (`paciente_id`,`fecha_sesion`),
  ADD KEY `idx_sesiones_fisio` (`fisioterapeuta_id`,`fecha_sesion`);

--
-- Indices de la tabla `tratamientos`
--
ALTER TABLE `tratamientos`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_tratamientos_estado` (`activo`,`eliminado_en`),
  ADD KEY `idx_tratamientos_nombre` (`nombre`);

--
-- Indices de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_usuarios_correo` (`correo`),
  ADD KEY `idx_usuarios_rol` (`rol_id`),
  ADD KEY `idx_usuarios_estado` (`activo`,`eliminado_en`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `antecedentes_medicos`
--
ALTER TABLE `antecedentes_medicos`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `citas`
--
ALTER TABLE `citas`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `configuraciones`
--
ALTER TABLE `configuraciones`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT de la tabla `consultorios`
--
ALTER TABLE `consultorios`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `evaluaciones`
--
ALTER TABLE `evaluaciones`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `fisioterapeutas`
--
ALTER TABLE `fisioterapeutas`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT de la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `pacientes`
--
ALTER TABLE `pacientes`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- AUTO_INCREMENT de la tabla `paciente_tratamientos`
--
ALTER TABLE `paciente_tratamientos`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `permisos`
--
ALTER TABLE `permisos`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=20;

--
-- AUTO_INCREMENT de la tabla `preferencias_usuario`
--
ALTER TABLE `preferencias_usuario`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT de la tabla `recuperacion_password`
--
ALTER TABLE `recuperacion_password`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `registros_acceso`
--
ALTER TABLE `registros_acceso`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=54;

--
-- AUTO_INCREMENT de la tabla `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT de la tabla `sesiones`
--
ALTER TABLE `sesiones`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT de la tabla `tratamientos`
--
ALTER TABLE `tratamientos`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT de la tabla `usuarios`
--
ALTER TABLE `usuarios`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `antecedentes_medicos`
--
ALTER TABLE `antecedentes_medicos`
  ADD CONSTRAINT `fk_antecedentes_paciente` FOREIGN KEY (`paciente_id`) REFERENCES `pacientes` (`id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `citas`
--
ALTER TABLE `citas`
  ADD CONSTRAINT `fk_citas_paciente_propietario` FOREIGN KEY (`paciente_id`,`fisioterapeuta_id`) REFERENCES `pacientes` (`id`, `fisioterapeuta_id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `evaluaciones`
--
ALTER TABLE `evaluaciones`
  ADD CONSTRAINT `fk_evaluaciones_paciente_propietario` FOREIGN KEY (`paciente_id`,`fisioterapeuta_id`) REFERENCES `pacientes` (`id`, `fisioterapeuta_id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `fisioterapeutas`
--
ALTER TABLE `fisioterapeutas`
  ADD CONSTRAINT `fk_fisioterapeutas_consultorio` FOREIGN KEY (`consultorio_id`) REFERENCES `consultorios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_fisioterapeutas_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `notificaciones`
--
ALTER TABLE `notificaciones`
  ADD CONSTRAINT `fk_notificaciones_cita` FOREIGN KEY (`cita_id`) REFERENCES `citas` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_notificaciones_fisioterapeuta` FOREIGN KEY (`fisioterapeuta_id`) REFERENCES `fisioterapeutas` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `pacientes`
--
ALTER TABLE `pacientes`
  ADD CONSTRAINT `fk_pacientes_fisioterapeuta` FOREIGN KEY (`fisioterapeuta_id`) REFERENCES `fisioterapeutas` (`id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `paciente_tratamientos`
--
ALTER TABLE `paciente_tratamientos`
  ADD CONSTRAINT `fk_pt_paciente_propietario` FOREIGN KEY (`paciente_id`,`fisioterapeuta_id`) REFERENCES `pacientes` (`id`, `fisioterapeuta_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_pt_tratamiento` FOREIGN KEY (`tratamiento_id`) REFERENCES `tratamientos` (`id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `preferencias_usuario`
--
ALTER TABLE `preferencias_usuario`
  ADD CONSTRAINT `fk_preferencias_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `recuperacion_password`
--
ALTER TABLE `recuperacion_password`
  ADD CONSTRAINT `fk_recuperacion_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `registros_acceso`
--
ALTER TABLE `registros_acceso`
  ADD CONSTRAINT `fk_registros_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE SET NULL ON UPDATE CASCADE;

--
-- Filtros para la tabla `rol_permisos`
--
ALTER TABLE `rol_permisos`
  ADD CONSTRAINT `fk_rol_permisos_permiso` FOREIGN KEY (`permiso_id`) REFERENCES `permisos` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_rol_permisos_rol` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE CASCADE;

--
-- Filtros para la tabla `sesiones`
--
ALTER TABLE `sesiones`
  ADD CONSTRAINT `fk_sesiones_cita_propietario` FOREIGN KEY (`cita_id`,`paciente_id`,`fisioterapeuta_id`) REFERENCES `citas` (`id`, `paciente_id`, `fisioterapeuta_id`) ON UPDATE CASCADE,
  ADD CONSTRAINT `fk_sesiones_tratamiento_propietario` FOREIGN KEY (`paciente_tratamiento_id`,`paciente_id`,`fisioterapeuta_id`) REFERENCES `paciente_tratamientos` (`id`, `paciente_id`, `fisioterapeuta_id`) ON UPDATE CASCADE;

--
-- Filtros para la tabla `usuarios`
--
ALTER TABLE `usuarios`
  ADD CONSTRAINT `fk_usuarios_rol` FOREIGN KEY (`rol_id`) REFERENCES `roles` (`id`) ON UPDATE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
