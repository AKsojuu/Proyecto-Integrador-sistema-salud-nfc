import { IsEnum, IsOptional, Matches } from 'class-validator';
import { MedioLectura } from '../../lecturas/entities/lectura-nfc.entity';

// Lo que viene en la ruta: /api/tarjetas/:token
export class TokenTarjetaDto {
  @Matches(/^[A-Za-z0-9_-]{1,120}$/, {
    message: 'El token no tiene un formato válido',
  })
  token: string;
}

// Lo que viene después del signo ?: /api/tarjetas/:token?medio=qr
export class LeerTarjetaQueryDto {
  @IsOptional()
  @IsEnum(MedioLectura, { message: 'El medio debe ser nfc, qr o enlace' })
  medio?: MedioLectura;
}
