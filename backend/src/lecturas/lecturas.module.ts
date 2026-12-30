import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LecturaNfc } from './entities/lectura-nfc.entity';
import { LecturasService } from './lecturas.service';

@Module({
  imports: [TypeOrmModule.forFeature([LecturaNfc])],
  providers: [LecturasService],
  exports: [LecturasService], // para que TarjetasModule lo pueda usar
})
export class LecturasModule {}
