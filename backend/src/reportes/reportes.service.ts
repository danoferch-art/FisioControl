import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import PDFDocument = require('pdfkit');
import { Paciente } from '../database/entities/paciente.entity';
import { Fisioterapeuta } from '../database/entities/fisioterapeuta.entity';
import { AntecedenteMedico } from '../database/entities/antecedente-medico.entity';
import { Evaluacion } from '../database/entities/evaluacion.entity';
import { PacienteTratamiento } from '../database/entities/paciente-tratamiento.entity';
import { Sesion } from '../database/entities/sesion.entity';
import { Cita } from '../database/entities/cita.entity';
@Injectable()
export class ReportesService {
  constructor(
    @InjectRepository(Paciente)
    private readonly pacienteRepository: Repository<Paciente>,
    @InjectRepository(Fisioterapeuta)
    private readonly fisioterapeutaRepository: Repository<Fisioterapeuta>,
    @InjectRepository(AntecedenteMedico)
    private readonly antecedenteRepository: Repository<AntecedenteMedico>,

    @InjectRepository(Evaluacion)
    private readonly evaluacionRepository: Repository<Evaluacion>,

    @InjectRepository(PacienteTratamiento)
    private readonly pacienteTratamientoRepository: Repository<PacienteTratamiento>,

    @InjectRepository(Sesion)
    private readonly sesionRepository: Repository<Sesion>,

    @InjectRepository(Cita)
    private readonly citaRepository: Repository<Cita>,
  ) {}

  private async obtenerFisioterapeuta(usuarioId: number): Promise<Fisioterapeuta> {
    const fisioterapeuta = await this.fisioterapeutaRepository.findOne({
      where: {
        usuarioId,
        activo: true,
      },
    });
    if (!fisioterapeuta) {
      throw new ForbiddenException(
        'No tienes un perfil de fisioterapeuta activo.',
      );
    }
    return fisioterapeuta;
  }

  private async obtenerPaciente(
    pacienteId: number,
    fisioterapeutaId: number,
  ): Promise<Paciente> {
    const paciente = await this.pacienteRepository.findOne({
      where: {
        id: pacienteId,
        fisioterapeutaId,
      },
    });
    if (!paciente) {
      throw new NotFoundException(
        'Paciente no encontrado o no pertenece a tu consultorio.',
      );
    }
    return paciente;
  }

  private generarPDF(
    contenido: (doc: PDFKit.PDFDocument) => void,
  ): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const doc = new PDFDocument({
        size: 'A4',
        margins: {
          top: 50,
          bottom: 50,
          left: 50,
          right: 50,
        },
        bufferPages: true,
      });
      const fragmentos: Buffer[] = [];
      doc.on('data', (fragmento: Buffer) => {
        fragmentos.push(fragmento);
      });
      doc.on('end', () => {
        resolve(Buffer.concat(fragmentos));
      });
      doc.on('error', reject);
      try {
        contenido(doc);
        doc.end();
      } catch (error) {
        reject(error);
      }
    });
  }
  private fecha(valor: Date | string | null | undefined): string {
    if (!valor) return 'No registrado';
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return 'No registrado';
    return fecha.toLocaleDateString('es-BO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  }
  private fechaHora(valor: Date | string | null | undefined): string {
    if (!valor) return 'No registrado';
    const fecha = new Date(valor);
    if (Number.isNaN(fecha.getTime())) return 'No registrado';
    return fecha.toLocaleString('es-BO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }
  private texto(valor: string | null | undefined): string {
    return valor?.trim() || 'No registrado';
  }
  private encabezado(
    doc: PDFKit.PDFDocument,
    titulo: string,
    subtitulo: string,
  ): void {
    doc
      .font('Helvetica-Bold')
      .fontSize(20)
      .text('FisioControl', { align: 'center' });
    doc
      .moveDown(0.3)
      .font('Helvetica-Bold')
      .fontSize(15)
      .text(titulo, { align: 'center' });
    doc
      .moveDown(0.3)
      .font('Helvetica')
      .fontSize(9)
      .text(subtitulo, { align: 'center' });
    doc.moveDown(1);
    doc.moveTo(50, doc.y).lineTo(545, doc.y).stroke();
    doc.moveDown(1);
  }
  private seccion(doc: PDFKit.PDFDocument, titulo: string): void {
    if (doc.y > 700) {
      doc.addPage();
    }
    doc
      .moveDown(0.5)
      .font('Helvetica-Bold')
      .fontSize(12)
      .text(titulo);
    doc.moveDown(0.4);
  }
  private campo(
    doc: PDFKit.PDFDocument,
    etiqueta: string,
    valor: string,
  ): void {
    if (doc.y > 735) {
      doc.addPage();
    }
    doc
      .font('Helvetica-Bold')
      .fontSize(9)
      .text(`${etiqueta}: `, { continued: true });
    doc
      .font('Helvetica')
      .fontSize(9)
      .text(valor);
  }
  private finalizar(doc: PDFKit.PDFDocument): void {
    doc.moveDown(2);
    if (doc.y > 730) {
      doc.addPage();
    }
    doc
      .font('Helvetica')
      .fontSize(8)
      .text(
        `Documento generado por FisioControl - ${this.fechaHora(new Date())}`,
        { align: 'center' },
      );
  }

  async generarReportePaciente(
    usuarioId: number,
    pacienteId: number,
  ): Promise<Buffer> {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const paciente = await this.obtenerPaciente(
      pacienteId,
      fisioterapeuta.id,
    );
    const antecedentes = await this.antecedenteRepository.find({
      where: { pacienteId: paciente.id },
      order: { fechaRegistro: 'DESC' },
    });
    return this.generarPDF((doc) => {
      this.encabezado(
        doc,
        'Ficha del paciente',
        'Reporte de información personal y antecedentes médicos',
      );
      this.seccion(doc, 'Datos personales');
      this.campo(
        doc,
        'Nombre completo',
        `${paciente.nombres} ${paciente.apellidos}`,
      );
      this.campo(doc, 'Documento de identidad', paciente.ci);
      this.campo(doc, 'Fecha de nacimiento', this.fecha(paciente.fechaNacimiento));
      this.campo(doc, 'Sexo', paciente.sexo);
      this.campo(doc, 'Teléfono', this.texto(paciente.telefono));
      this.campo(doc, 'Correo electrónico', this.texto(paciente.correo));
      this.campo(doc, 'Dirección', this.texto(paciente.direccion));
      this.seccion(doc, 'Contacto de emergencia');
      this.campo(
        doc,
        'Nombre',
        this.texto(paciente.contactoEmergencia),
      );
      this.campo(
        doc,
        'Teléfono',
        this.texto(paciente.telefonoEmergencia),
      );
      this.seccion(doc, 'Observaciones generales');
      doc
        .font('Helvetica')
        .fontSize(9)
        .text(this.texto(paciente.observaciones), {
          align: 'justify',
        });
      this.seccion(doc, 'Antecedentes médicos');
      if (antecedentes.length === 0) {
        doc
          .font('Helvetica')
          .fontSize(9)
          .text('No existen antecedentes médicos registrados.');
      } else {
        antecedentes.forEach((antecedente, index) => {
          this.campo(
            doc,
            `Antecedente ${index + 1}`,
            this.texto(antecedente.tipo),
          );
          this.campo(
            doc,
            'Descripción',
            antecedente.descripcion,
          );
          this.campo(
            doc,
            'Fecha de registro',
            this.fecha(antecedente.fechaRegistro),
          );
          doc.moveDown(0.5);
        });
      }
      this.finalizar(doc);
    });
  }

  async generarHistorialClinico(
    usuarioId: number,
    pacienteId: number,
  ): Promise<Buffer> {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const paciente = await this.obtenerPaciente(
      pacienteId,
      fisioterapeuta.id,
    );
    const [
      antecedentes,
      evaluaciones,
      tratamientos,
      sesiones,
      citas,
    ] = await Promise.all([
      this.antecedenteRepository.find({
        where: { pacienteId: paciente.id },
        order: { fechaRegistro: 'DESC' },
      }),
      this.evaluacionRepository.find({
        where: {
          pacienteId: paciente.id,
          fisioterapeutaId: fisioterapeuta.id,
        },
        order: { fechaEvaluacion: 'DESC' },
      }),
      this.pacienteTratamientoRepository.find({
        where: {
          pacienteId: paciente.id,
          fisioterapeutaId: fisioterapeuta.id,
        },
        relations: {
          tratamiento: true,
        },
        order: { fechaInicio: 'DESC' },
      }),
      this.sesionRepository.find({
        where: {
          pacienteId: paciente.id,
          fisioterapeutaId: fisioterapeuta.id,
        },
        relations: {
          pacienteTratamiento: {
            tratamiento: true,
          },
        },
        order: { fechaSesion: 'DESC' },
      }),
      this.citaRepository.find({
        where: {
          pacienteId: paciente.id,
          fisioterapeutaId: fisioterapeuta.id,
        },
        order: { fechaHoraInicio: 'DESC' },
      }),
    ]);
    return this.generarPDF((doc) => {
      this.encabezado(
        doc,
        'Historial clínico',
        'Registro de antecedentes, evaluaciones, tratamientos, sesiones y citas',
      );
      this.seccion(doc, 'Información del paciente');
      this.campo(
        doc,
        'Nombre completo',
        `${paciente.nombres} ${paciente.apellidos}`,
      );
      this.campo(doc, 'Documento de identidad', paciente.ci);
      this.campo(doc, 'Fecha de nacimiento', this.fecha(paciente.fechaNacimiento));
      this.seccion(doc, 'Antecedentes médicos');
      if (antecedentes.length === 0) {
        doc.font('Helvetica').fontSize(9).text('Sin antecedentes registrados.');
      } else {
        antecedentes.forEach((antecedente, index) => {
          this.campo(doc, `Antecedente ${index + 1}`, this.texto(antecedente.tipo));
          this.campo(doc, 'Descripción', antecedente.descripcion);
          this.campo(doc, 'Fecha', this.fecha(antecedente.fechaRegistro));
          doc.moveDown(0.5);
        });
      }
      this.seccion(doc, 'Evaluaciones');
      if (evaluaciones.length === 0) {
        doc.font('Helvetica').fontSize(9).text('Sin evaluaciones registradas.');
      } else {
        evaluaciones.forEach((evaluacion, index) => {
          this.campo(
            doc,
            `Evaluación ${index + 1}`,
            this.fecha(evaluacion.fechaEvaluacion),
          );
          this.campo(doc, 'Motivo de consulta', this.texto(evaluacion.motivoConsulta));
          this.campo(doc, 'Diagnóstico', this.texto(evaluacion.diagnostico));
          this.campo(doc, 'Evaluación física', this.texto(evaluacion.evaluacionFisica));
          this.campo(doc, 'Observaciones', this.texto(evaluacion.observaciones));
          doc.moveDown(0.5);
        });
      }
      this.seccion(doc, 'Tratamientos asignados');
      if (tratamientos.length === 0) {
        doc.font('Helvetica').fontSize(9).text('Sin tratamientos asignados.');
      } else {
        tratamientos.forEach((asignacion, index) => {
          this.campo(
            doc,
            `Tratamiento ${index + 1}`,
            asignacion.tratamiento?.nombre ?? 'Tratamiento no disponible',
          );
          this.campo(doc, 'Estado', asignacion.estado);
          this.campo(doc, 'Fecha de inicio', this.fecha(asignacion.fechaInicio));
          this.campo(doc, 'Fecha de finalización', this.fecha(asignacion.fechaFin));
          this.campo(doc, 'Objetivos', this.texto(asignacion.objetivos));
          this.campo(doc, 'Observaciones', this.texto(asignacion.observaciones));
          if (asignacion.tratamiento) {
            this.campo(
              doc,
              'Descripción del tratamiento',
              this.texto(asignacion.tratamiento.descripcion),
            );
            this.campo(
              doc,
              'Duración (minutos)',
              String(asignacion.tratamiento.duracionMinutos),
            );
          }
          doc.moveDown(0.5);
        });
      }
      this.seccion(doc, 'Sesiones realizadas');
      if (sesiones.length === 0) {
        doc.font('Helvetica').fontSize(9).text('Sin sesiones registradas.');
      } else {
        sesiones.forEach((sesion, index) => {
          this.campo(doc, `Sesión ${index + 1}`, this.fecha(sesion.fechaSesion));
          this.campo(
            doc,
            'Tratamiento',
            sesion.pacienteTratamiento?.tratamiento?.nombre ?? 'No disponible',
          );
          this.campo(
            doc,
            'Número de sesión',
            sesion.numeroSesion !== null ? String(sesion.numeroSesion) : 'No registrado',
          );
          this.campo(doc, 'Procedimientos', this.texto(sesion.procedimientos));
          this.campo(doc, 'Evolución', this.texto(sesion.evolucion));
          this.campo(doc, 'Observaciones', this.texto(sesion.observaciones));
          doc.moveDown(0.5);
        });
      }
      this.seccion(doc, 'Citas');
      if (citas.length === 0) {
        doc.font('Helvetica').fontSize(9).text('Sin citas registradas.');
      } else {
        citas.forEach((cita, index) => {
          this.campo(doc, `Cita ${index + 1}`, this.fechaHora(cita.fechaHoraInicio));
          this.campo(doc, 'Estado', cita.estado);
          this.campo(doc, 'Motivo', this.texto(cita.motivo));
          this.campo(doc, 'Observaciones', this.texto(cita.observaciones));
          doc.moveDown(0.5);
        });
      }
      this.finalizar(doc);
    });
  }

  async generarReporteCitas(
    usuarioId: number,
    fechaInicio: string,
    fechaFin: string,
  ): Promise<Buffer> {
    const fisioterapeuta = await this.obtenerFisioterapeuta(usuarioId);
    const validarFecha = (valor: string): boolean => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
      const fecha = new Date(`${valor}T00:00:00`);
      return (
        !Number.isNaN(fecha.getTime()) &&
        fecha.toISOString().slice(0, 10) === valor
      );
    };
    if (!validarFecha(fechaInicio) || !validarFecha(fechaFin)) {
      throw new BadRequestException(
        'Las fechas deben tener el formato YYYY-MM-DD y ser válidas.',
      );
    }
    if (fechaInicio > fechaFin) {
      throw new BadRequestException(
        'La fecha inicial no puede ser posterior a la fecha final.',
      );
    }
    const inicio = new Date(`${fechaInicio}T00:00:00`);
    const finExclusivo = new Date(`${fechaFin}T00:00:00`);
    finExclusivo.setDate(finExclusivo.getDate() + 1);
    const citas = await this.citaRepository
      .createQueryBuilder('cita')
      .leftJoinAndSelect('cita.paciente', 'paciente')
      .where('cita.fisioterapeutaId = :fisioterapeutaId', {
        fisioterapeutaId: fisioterapeuta.id,
      })
      .andWhere('cita.fechaHoraInicio >= :inicio', { inicio })
      .andWhere('cita.fechaHoraInicio < :fin', {
        fin: finExclusivo,
      })
      .orderBy('cita.fechaHoraInicio', 'ASC')
      .getMany();
    return this.generarPDF((doc) => {
      this.encabezado(
        doc,
        'Reporte de citas',
        `Período: ${this.fecha(inicio)} al ${this.fecha(fechaFin)}`,
      );
      this.seccion(doc, 'Resumen');
      this.campo(doc, 'Total de citas', String(citas.length));
      const estados = [
        'pendiente',
        'confirmada',
        'completada',
        'cancelada',
        'no_asistio',
      ];
      estados.forEach((estado) => {
        const cantidad = citas.filter((cita) => cita.estado === estado).length;
        this.campo(doc, `Citas ${estado.replace('_', ' ')}`, String(cantidad));
      });
      this.seccion(doc, 'Detalle de citas');
      if (citas.length === 0) {
        doc
          .font('Helvetica')
          .fontSize(9)
          .text('No existen citas registradas en el período seleccionado.');
      } else {
        citas.forEach((cita, index) => {
          if (doc.y > 700) {
            doc.addPage();
          }
          this.campo(doc, `Cita ${index + 1}`, this.fechaHora(cita.fechaHoraInicio));
          this.campo(
            doc,
            'Paciente',
            cita.paciente
              ? `${cita.paciente.nombres} ${cita.paciente.apellidos}`
              : 'No disponible',
          );
          this.campo(doc, 'Estado', cita.estado);
          this.campo(doc, 'Motivo', this.texto(cita.motivo));
          this.campo(doc, 'Observaciones', this.texto(cita.observaciones));
          doc.moveDown(0.7);
        });
      }
      this.finalizar(doc);
    });
  }
}