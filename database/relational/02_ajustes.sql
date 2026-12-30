-- 02_ajustes.sql
-- Completar el modelo de baseSaludNFC.sql con lo que falta del proyecto.
-- Verificar si se crean tablas nuevas: siguen siendo 15.
--
-- Cómo ejecutar:
--   1. Crear la base nfc_salud.
--   2. Ejecutar baseSaludNFC.sql desde la línea 9.
--   3. Ejecutar este archivo completo.
--
-- Si algo da error, no se aplica ningún cambio.

begin;

-- 1. Roles: se agregan paciente y tutor
alter table usuarios drop constraint if exists ck_usuarios_rol;
alter table usuarios add constraint ck_usuarios_rol
check (rol in ('administrador', 'profesional', 'lector', 'paciente', 'tutor'));

-- 2. Centros de salud verificados (nadie está verificado hasta que se apruebe)
alter table centros_salud add column if not exists verificado boolean not null default false;

-- 3. Pacientes: privacidad, tutor y límite de ediciones
alter table pacientes add column if not exists nivel_privacidad varchar(20) not null default 'privado';
alter table pacientes add column if not exists tutor_persona_id bigint;
alter table pacientes add column if not exists tutor_parentesco varchar(50);
alter table pacientes add column if not exists ediciones_periodo smallint not null default 0;
alter table pacientes add column if not exists inicio_periodo_ediciones timestamptz not null default current_timestamp;

alter table pacientes drop constraint if exists ck_pacientes_nivel_privacidad;
alter table pacientes add constraint ck_pacientes_nivel_privacidad
check (nivel_privacidad in ('privado', 'emergencia_abierta'));

alter table pacientes drop constraint if exists fk_pacientes_tutor;
alter table pacientes add constraint fk_pacientes_tutor
foreign key (tutor_persona_id) references personas (persona_id);

-- Nadie puede ser su propio tutor
alter table pacientes drop constraint if exists ck_pacientes_tutor;
alter table pacientes add constraint ck_pacientes_tutor
check (tutor_persona_id is null or tutor_persona_id <> persona_id);

alter table pacientes drop constraint if exists ck_pacientes_ediciones;
alter table pacientes add constraint ck_pacientes_ediciones
check (ediciones_periodo >= 0);

-- 4. Tarjetas: contador de lecturas sospechosas y vencimiento
-- El uid queda opcional porque primero se trabaja con URL o QR, sin tarjeta física
alter table tarjetas_nfc alter column uid drop not null;
alter table tarjetas_nfc add column if not exists lecturas_sospechosas smallint not null default 0;
alter table tarjetas_nfc add column if not exists fecha_ultima_sospecha timestamptz;
alter table tarjetas_nfc add column if not exists fecha_vencimiento timestamptz;

alter table tarjetas_nfc drop constraint if exists ck_tarjetas_nfc_sospechosas;
alter table tarjetas_nfc add constraint ck_tarjetas_nfc_sospechosas
check (lecturas_sospechosas >= 0);

-- Una sola tarjeta activa por paciente (puede tener otras bloqueadas, vencidas o anuladas)
create unique index if not exists uq_tarjetas_nfc_activa_paciente
on tarjetas_nfc (paciente_id) where estado = 'activa';

-- 5. Lecturas: medio usado, sospecha y aviso al paciente
alter table lecturas_nfc add column if not exists medio varchar(10) not null default 'enlace';
alter table lecturas_nfc add column if not exists sospechosa boolean not null default false;
alter table lecturas_nfc add column if not exists aviso_estado varchar(20) not null default 'pendiente';
alter table lecturas_nfc add column if not exists aviso_fecha timestamptz;

alter table lecturas_nfc drop constraint if exists ck_lecturas_nfc_medio;
alter table lecturas_nfc add constraint ck_lecturas_nfc_medio
check (medio in ('nfc', 'qr', 'enlace'));

alter table lecturas_nfc drop constraint if exists ck_lecturas_nfc_aviso;
alter table lecturas_nfc add constraint ck_lecturas_nfc_aviso
check (aviso_estado in ('pendiente', 'enviado', 'fallido', 'no_aplica'));

-- Una lectura sin tarjeta solo se acepta si el token no existe.
-- En ese caso el backend guarda aviso_estado = 'no_aplica', porque no hay a quién avisar.
alter table lecturas_nfc alter column tarjeta_nfc_id drop not null;
alter table lecturas_nfc drop constraint if exists ck_lecturas_nfc_tarjeta;
alter table lecturas_nfc add constraint ck_lecturas_nfc_tarjeta
check (tarjeta_nfc_id is not null or resultado = 'no_encontrada');

-- 6. Medicamentos: evita repetidos también cuando no se indica la concentración
alter table medicamentos drop constraint if exists uq_medicamentos_datos;
alter table medicamentos add constraint uq_medicamentos_datos
unique nulls not distinct (nombre_generico, presentacion, concentracion);

-- 7. Índices para las búsquedas más usadas
create index if not exists idx_lecturas_nfc_tarjeta_fecha on lecturas_nfc (tarjeta_nfc_id, fecha_lectura desc);
create index if not exists idx_pacientes_medicamentos_paciente on pacientes_medicamentos (paciente_id);
create index if not exists idx_pacientes_tutor on pacientes (tutor_persona_id);

-- 8. Advertencia guardada en la propia base
comment on view vista_pacientes_tarjetas is
'Uso interno: junta identidad y token. No usar en la lectura pública de emergencia.';

commit;
