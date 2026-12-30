import { Controller, Get } from '@nestjs/common';
import { AppService } from './app.service';

@Controller('estado')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  obtenerEstado() {
    return this.appService.obtenerEstado();
  }
}