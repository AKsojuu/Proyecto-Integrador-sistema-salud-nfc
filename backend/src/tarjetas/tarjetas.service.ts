import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Raw, Repository } from 'typeorm';
import {
  MedioLectura,
  ResultadoLectura,
} from '../lecturas/entities/lectura-nfc.entity';
import { LecturasService } from '../lecturas/lecturas.service';
import { PacienteAlergia } from '../pacientes/entities/paciente-alergia.entity';
import { PacienteMedicamento } from '../pacientes/entities/paciente-medicamento.entity';
import {
  NivelPrivacidad,
  Paciente,
} from '../pacientes/entities/paciente.entity';
import {
  DatosEmergenciaDto,
  PerfilPrivadoDto,
} from './dto/lectura-emergencia.dto';
import { EstadoTarjeta, TarjetaNfc } from './entities/tarjeta-nfc.entity';

@Injectable()
export class TarjetasService {
  constructor(
    @InjectRepository(TarjetaNfc)
    private readonly tarjetasRepository: Repository<TarjetaNfc>,
    @InjectRepository(PacienteAlergia)
    private readonly alergiasRepository: Repository<PacienteAlergia>,
    @InjectRepository(PacienteMedicamento)
    private readonly medicamentosRepository: Repository<PacienteMedicamento>,
    private readonly lecturasService: LecturasService,
  ) {}

  // Lectura pública, sin iniciar sesión.
  // Siempre se registra la lectura ANTES de responder: si no se puede
  // guardar en la bitácora, tampoco se entregan los datos.
  async leerPorToken(
    token: string,
    medio: MedioLectura,
    ip: string | null,
  ): Promise<DatosEmergenciaDto | PerfilPrivadoDto> {
    const tarjeta = await this.tarjetasRepository.findOne({
      where: { tokenPublico: token },
      relations: { paciente: { persona: true } },
    });

    if (!tarjeta) {
      await this.lecturasService.registrar({
        tarjeta: null,
        resultado: ResultadoLectura.NO_ENCONTRADA,
        medio,
        ip,
      });
      throw new NotFoundException('Tarjeta no encontrada');
    }

    if (tarjeta.estado === EstadoTarjeta.BLOQUEADA) {
      await this.lecturasService.registrar({
        tarjeta,
        resultado: ResultadoLectura.BLOQUEADA,
        medio,
        ip,
      });
      throw new ForbiddenException('La tarjeta está bloqueada');
    }

    if (!this.estaVigente(tarjeta)) {
      await this.lecturasService.registrar({
        tarjeta,
        resultado: ResultadoLectura.DENEGADA,
        medio,
        ip,
        observacion: 'Tarjeta vencida, anulada o paciente inactivo',
      });
      throw new ForbiddenException('La tarjeta no está vigente');
    }

    const { paciente } = tarjeta;

    // Se pregunta por "distinto de abierta" para que, ante cualquier valor
    // inesperado, el perfil se trate como privado.
    if (paciente.nivelPrivacidad !== NivelPrivacidad.EMERGENCIA_ABIERTA) {
      await this.lecturasService.registrar({
        tarjeta,
        resultado: ResultadoLectura.DENEGADA,
        medio,
        ip,
        observacion: 'Perfil privado, lectura sin sesión',
      });
      return {
        nivelPrivacidad: NivelPrivacidad.PRIVADO,
        mensaje: 'Este perfil es privado. Inicia sesión para ver más datos.',
      };
    }

    const datos = await this.armarDatosEmergencia(paciente);
    await this.lecturasService.registrar({
      tarjeta,
      resultado: ResultadoLectura.AUTORIZADA,
      medio,
      ip,
    });
    return datos;
  }

  private estaVigente(tarjeta: TarjetaNfc): boolean {
    const vencida =
      tarjeta.fechaVencimiento !== null &&
      tarjeta.fechaVencimiento.getTime() <= Date.now();

    return (
      tarjeta.estado === EstadoTarjeta.ACTIVA &&
      !vencida &&
      tarjeta.paciente.activo &&
      tarjeta.paciente.persona.activo
    );
  }

  private async armarDatosEmergencia(
    paciente: Paciente,
  ): Promise<DatosEmergenciaDto> {
    const [alergias, medicamentos] = await Promise.all([
      this.alergiasRepository.find({
        where: { pacienteId: paciente.id },
        relations: { alergia: true },
        order: { alergiaId: 'ASC' },
      }),
      // Medicamentos activos: sin fecha de fin o con fecha de fin no cumplida
      this.medicamentosRepository.find({
        where: [
          {
            paciente: { id: paciente.id },
            activo: true,
            fechaFin: IsNull(),
          },
          {
            paciente: { id: paciente.id },
            activo: true,
            fechaFin: Raw((columna) => `${columna} >= CURRENT_DATE`),
          },
        ],
        relations: { medicamento: true },
        order: { id: 'ASC' },
      }),
    ]);

    // Se copia campo por campo para no devolver la entidad completa por error
    return {
      nivelPrivacidad: NivelPrivacidad.EMERGENCIA_ABIERTA,
      nombres: paciente.persona.nombres,
      apellidos: paciente.persona.apellidos,
      grupoSanguineo: paciente.grupoSanguineo,
      alergias: alergias.map((fila) => ({
        nombre: fila.alergia.nombre,
        severidad: fila.severidad,
        reaccion: fila.reaccionConocida,
      })),
      medicamentos: medicamentos.map((fila) => ({
        nombre: fila.medicamento.nombreGenerico,
        concentracion: fila.medicamento.concentracion,
        dosis: fila.dosis,
        frecuencia: fila.frecuencia,
      })),
      contactoEmergencia: {
        nombre: paciente.contactoEmergenciaNombre,
        telefono: paciente.contactoEmergenciaTelefono,
      },
    };
  }
}
