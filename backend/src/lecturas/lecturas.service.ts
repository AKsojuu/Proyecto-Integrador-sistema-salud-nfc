import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TarjetaNfc } from '../tarjetas/entities/tarjeta-nfc.entity';
import {
  EstadoAviso,
  LecturaNfc,
  MedioLectura,
  ResultadoLectura,
} from './entities/lectura-nfc.entity';

export interface DatosLectura {
  tarjeta: TarjetaNfc | null;
  resultado: ResultadoLectura;
  medio: MedioLectura;
  ip: string | null;
  observacion?: string;
}

@Injectable()
export class LecturasService {
  constructor(
    @InjectRepository(LecturaNfc)
    private readonly lecturasRepository: Repository<LecturaNfc>,
  ) {}

  async registrar(datos: DatosLectura): Promise<void> {
    const lectura = this.lecturasRepository.create({
      tarjeta: datos.tarjeta,
      resultado: datos.resultado,
      medio: datos.medio,
      direccionIp: datos.ip,
      observacion: datos.observacion ?? null,
      // Si el token no existe, no hay paciente a quien avisar
      avisoEstado: datos.tarjeta
        ? EstadoAviso.PENDIENTE
        : EstadoAviso.NO_APLICA,
    });
    await this.lecturasRepository.save(lectura);
  }
}
