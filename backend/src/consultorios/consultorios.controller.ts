import { Controller, Get } from '@nestjs/common';
import { ConsultoriosService } from './consultorios.service';
@Controller('consultorios')
export class ConsultoriosController {
  constructor(
    private readonly consultoriosService: ConsultoriosService,
  ) {}
  @Get()
  listarConsultorios() {
    return this.consultoriosService.listarConsultorios();
  }
}