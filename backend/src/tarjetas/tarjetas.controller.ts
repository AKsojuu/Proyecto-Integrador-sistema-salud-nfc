import { Controller, Get, Header, Ip, Param, Query } from '@nestjs/common';
import { MedioLectura } from '../lecturas/entities/lectura-nfc.entity';
import { LeerTarjetaQueryDto, TokenTarjetaDto } from './dto/leer-tarjeta.dto';
import { TarjetasService } from './tarjetas.service';

@Controller('tarjetas')
export class TarjetasController {
  constructor(private readonly tarjetasService: TarjetasService) {}

  // GET /api/tarjetas/:token
  // no-store evita que el navegador guarde una copia de los datos de salud
  @Get(':token')
  @Header('Cache-Control', 'no-store')
  leer(
    @Param() params: TokenTarjetaDto,
    @Query() query: LeerTarjetaQueryDto,
    @Ip() ip: string,
  ) {
    return this.tarjetasService.leerPorToken(
      params.token,
      query.medio ?? MedioLectura.ENLACE,
      ip ?? null,
    );
  }
}
