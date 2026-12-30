import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Alergia } from '../alergias/entities/alergia.entity';
import { LecturasModule } from '../lecturas/lecturas.module';
import { Medicamento } from '../medicamentos/entities/medicamento.entity';
import { PacienteAlergia } from '../pacientes/entities/paciente-alergia.entity';
import { PacienteMedicamento } from '../pacientes/entities/paciente-medicamento.entity';
import { Paciente } from '../pacientes/entities/paciente.entity';
import { Persona } from '../personas/entities/persona.entity';
import { TarjetaNfc } from './entities/tarjeta-nfc.entity';
import { TarjetasController } from './tarjetas.controller';
import { TarjetasService } from './tarjetas.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      TarjetaNfc,
      Persona,
      Paciente,
      PacienteAlergia,
      PacienteMedicamento,
      Alergia,
      Medicamento,
    ]),
    LecturasModule,
  ],
  controllers: [TarjetasController],
  providers: [TarjetasService],
})
export class TarjetasModule {}
