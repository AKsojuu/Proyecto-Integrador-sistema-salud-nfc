import { NivelPrivacidad } from '../../pacientes/entities/paciente.entity';

// Respuesta cuando el perfil es privado: ningún dato personal ni de salud
export class PerfilPrivadoDto {
  nivelPrivacidad: NivelPrivacidad.PRIVADO;
  mensaje: string;
}

// Respuesta cuando el perfil está en emergencia abierta.
// Si un dato no está en esta clase, no debe salir en la lectura pública.
export class DatosEmergenciaDto {
  nivelPrivacidad: NivelPrivacidad.EMERGENCIA_ABIERTA;
  nombres: string;
  apellidos: string;
  grupoSanguineo: string | null;
  alergias: {
    nombre: string;
    severidad: string;
    reaccion: string | null;
  }[];
  medicamentos: {
    nombre: string;
    concentracion: string | null;
    dosis: string;
    frecuencia: string;
  }[];
  contactoEmergencia: {
    nombre: string | null;
    telefono: string | null;
  };
}
