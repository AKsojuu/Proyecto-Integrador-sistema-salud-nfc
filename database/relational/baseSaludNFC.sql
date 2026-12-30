create database nfc_salud
with
owner = current_user
encoding = 'utf8'
template = template0;

\connect nfc_salud

set client_encoding = 'utf8';
set timezone = 'utc';

create table personas (
persona_id bigint generated always as identity,
identificacion varchar(30) not null,
nombres varchar(100) not null,
apellidos varchar(100) not null,
fecha_nacimiento date,
sexo char(1),
telefono varchar(25),
correo varchar(150),
direccion varchar(250),
fecha_registro timestamptz not null default current_timestamp,
activo boolean not null default true,
constraint pk_personas primary key (persona_id),
constraint uq_personas_identificacion unique (identificacion),
constraint ck_personas_sexo check (sexo is null or sexo in ('f', 'm', 'o')),
constraint ck_personas_fecha_nacimiento check (fecha_nacimiento is null or fecha_nacimiento <= current_date)
);

create table usuarios (
usuario_id bigint generated always as identity,
persona_id bigint not null,
rol varchar(60) not null,
nombre_usuario varchar(80) not null,
contrasena_hash varchar(255) not null,
ultimo_acceso timestamptz,
fecha_creacion timestamptz not null default current_timestamp,
activo boolean not null default true,
constraint pk_usuarios primary key (usuario_id),
constraint uq_usuarios_persona unique (persona_id),
constraint uq_usuarios_nombre unique (nombre_usuario),
constraint fk_usuarios_persona foreign key (persona_id) references personas (persona_id),
constraint ck_usuarios_rol check (rol in ('administrador', 'profesional', 'lector'))
);

create table centros_salud (
centro_salud_id bigint generated always as identity,
nombre varchar(150) not null,
codigo varchar(30) not null,
telefono varchar(25),
correo varchar(150),
direccion varchar(250) not null,
ciudad varchar(100) not null,
provincia varchar(100),
activo boolean not null default true,
constraint pk_centros_salud primary key (centro_salud_id),
constraint uq_centros_salud_codigo unique (codigo)
);

create table especialidades (
especialidad_id bigint generated always as identity,
nombre varchar(100) not null,
descripcion varchar(250),
activo boolean not null default true,
constraint pk_especialidades primary key (especialidad_id),
constraint uq_especialidades_nombre unique (nombre)
);

create table profesionales (
profesional_id bigint generated always as identity,
persona_id bigint not null,
centro_salud_id bigint not null,
especialidad_id bigint not null,
registro_profesional varchar(50) not null,
fecha_ingreso date not null default current_date,
activo boolean not null default true,
constraint pk_profesionales primary key (profesional_id),
constraint uq_profesionales_persona unique (persona_id),
constraint uq_profesionales_registro unique (registro_profesional),
constraint fk_profesionales_persona foreign key (persona_id) references personas (persona_id),
constraint fk_profesionales_centro foreign key (centro_salud_id) references centros_salud (centro_salud_id),
constraint fk_profesionales_especialidad foreign key (especialidad_id) references especialidades (especialidad_id)
);

create table pacientes (
paciente_id bigint generated always as identity,
persona_id bigint not null,
numero_historia varchar(30) not null,
grupo_sanguineo varchar(3),
contacto_emergencia_nombre varchar(150),
contacto_emergencia_telefono varchar(25),
fecha_alta timestamptz not null default current_timestamp,
activo boolean not null default true,
constraint pk_pacientes primary key (paciente_id),
constraint uq_pacientes_persona unique (persona_id),
constraint uq_pacientes_historia unique (numero_historia),
constraint fk_pacientes_persona foreign key (persona_id) references personas (persona_id),
constraint ck_pacientes_grupo_sanguineo check (grupo_sanguineo is null or grupo_sanguineo in ('a+', 'a-', 'b+', 'b-', 'ab+', 'ab-', 'o+', 'o-'))
);

create table tarjetas_nfc (
tarjeta_nfc_id bigint generated always as identity,
paciente_id bigint not null,
uid varchar(80) not null,
token_publico varchar(120) not null,
estado varchar(20) not null default 'activa',
fecha_emision timestamptz not null default current_timestamp,
fecha_bloqueo timestamptz,
motivo_bloqueo varchar(250),
constraint pk_tarjetas_nfc primary key (tarjeta_nfc_id),
constraint uq_tarjetas_nfc_uid unique (uid),
constraint uq_tarjetas_nfc_token unique (token_publico),
constraint fk_tarjetas_nfc_paciente foreign key (paciente_id) references pacientes (paciente_id),
constraint ck_tarjetas_nfc_estado check (estado in ('activa', 'bloqueada', 'vencida', 'anulada')),
constraint ck_tarjetas_nfc_bloqueo check ((estado = 'bloqueada' and fecha_bloqueo is not null) or estado <> 'bloqueada')
);

create table historias_clinicas (
historia_clinica_id bigint generated always as identity,
paciente_id bigint not null,
antecedentes_personales text,
antecedentes_familiares text,
antecedentes_quirurgicos text,
observaciones text,
fecha_apertura timestamptz not null default current_timestamp,
fecha_actualizacion timestamptz not null default current_timestamp,
constraint pk_historias_clinicas primary key (historia_clinica_id),
constraint uq_historias_clinicas_paciente unique (paciente_id),
constraint fk_historias_clinicas_paciente foreign key (paciente_id) references pacientes (paciente_id)
);

create table alergias (
alergia_id bigint generated always as identity,
nombre varchar(120) not null,
descripcion varchar(250),
activo boolean not null default true,
constraint pk_alergias primary key (alergia_id),
constraint uq_alergias_nombre unique (nombre)
);

create table pacientes_alergias (
paciente_id bigint not null,
alergia_id bigint not null,
severidad varchar(20) not null default 'desconocida',
reaccion_conocida varchar(250),
fecha_registro timestamptz not null default current_timestamp,
constraint pk_pacientes_alergias primary key (paciente_id, alergia_id),
constraint fk_pacientes_alergias_paciente foreign key (paciente_id) references pacientes (paciente_id),
constraint fk_pacientes_alergias_alergia foreign key (alergia_id) references alergias (alergia_id),
constraint ck_pacientes_alergias_severidad check (severidad in ('leve', 'moderada', 'grave', 'desconocida'))
);

create table medicamentos (
medicamento_id bigint generated always as identity,
nombre_generico varchar(150) not null,
presentacion varchar(100) not null,
concentracion varchar(80),
via_administracion varchar(50),
activo boolean not null default true,
constraint pk_medicamentos primary key (medicamento_id),
constraint uq_medicamentos_datos unique (nombre_generico, presentacion, concentracion)
);

create table pacientes_medicamentos (
paciente_medicamento_id bigint generated always as identity,
paciente_id bigint not null,
medicamento_id bigint not null,
dosis varchar(100) not null,
frecuencia varchar(100) not null,
fecha_inicio date not null,
fecha_fin date,
indicaciones varchar(300),
activo boolean not null default true,
constraint pk_pacientes_medicamentos primary key (paciente_medicamento_id),
constraint fk_pacientes_medicamentos_paciente foreign key (paciente_id) references pacientes (paciente_id),
constraint fk_pacientes_medicamentos_medicamento foreign key (medicamento_id) references medicamentos (medicamento_id),
constraint ck_pacientes_medicamentos_fechas check (fecha_fin is null or fecha_fin >= fecha_inicio)
);

create table consultas (
consulta_id bigint generated always as identity,
paciente_id bigint not null,
profesional_id bigint not null,
centro_salud_id bigint not null,
fecha_consulta timestamptz not null default current_timestamp,
motivo varchar(300) not null,
diagnostico text,
tratamiento text,
observaciones text,
estado varchar(20) not null default 'abierta',
constraint pk_consultas primary key (consulta_id),
constraint fk_consultas_paciente foreign key (paciente_id) references pacientes (paciente_id),
constraint fk_consultas_profesional foreign key (profesional_id) references profesionales (profesional_id),
constraint fk_consultas_centro foreign key (centro_salud_id) references centros_salud (centro_salud_id),
constraint ck_consultas_estado check (estado in ('abierta', 'cerrada', 'cancelada'))
);

create table signos_vitales (
signo_vital_id bigint generated always as identity,
consulta_id bigint not null,
temperatura_c numeric(4, 1),
presion_sistolica smallint,
presion_diastolica smallint,
frecuencia_cardiaca smallint,
frecuencia_respiratoria smallint,
saturacion_oxigeno numeric(5, 2),
peso_kg numeric(6, 2),
talla_m numeric(4, 2),
observaciones varchar(300),
constraint pk_signos_vitales primary key (signo_vital_id),
constraint uq_signos_vitales_consulta unique (consulta_id),
constraint fk_signos_vitales_consulta foreign key (consulta_id) references consultas (consulta_id),
constraint ck_signos_vitales_temperatura check (temperatura_c is null or temperatura_c between 25 and 45),
constraint ck_signos_vitales_presion check ((presion_sistolica is null or presion_sistolica between 40 and 300) and (presion_diastolica is null or presion_diastolica between 20 and 200)),
constraint ck_signos_vitales_saturacion check (saturacion_oxigeno is null or saturacion_oxigeno between 0 and 100),
constraint ck_signos_vitales_peso check (peso_kg is null or peso_kg > 0),
constraint ck_signos_vitales_talla check (talla_m is null or talla_m > 0)
);

create table lecturas_nfc (
lectura_nfc_id bigint generated always as identity,
tarjeta_nfc_id bigint not null,
centro_salud_id bigint,
usuario_id bigint,
fecha_lectura timestamptz not null default current_timestamp,
resultado varchar(20) not null,
direccion_ip inet,
observacion varchar(300),
constraint pk_lecturas_nfc primary key (lectura_nfc_id),
constraint fk_lecturas_nfc_tarjeta foreign key (tarjeta_nfc_id) references tarjetas_nfc (tarjeta_nfc_id),
constraint fk_lecturas_nfc_centro foreign key (centro_salud_id) references centros_salud (centro_salud_id),
constraint fk_lecturas_nfc_usuario foreign key (usuario_id) references usuarios (usuario_id),
constraint ck_lecturas_nfc_resultado check (resultado in ('autorizada', 'denegada', 'bloqueada', 'no_encontrada'))
);

create index idx_personas_apellidos on personas (apellidos, nombres);
create index idx_profesionales_centro on profesionales (centro_salud_id);
create index idx_pacientes_activos on pacientes (activo);
create index idx_tarjetas_nfc_paciente on tarjetas_nfc (paciente_id);
create index idx_consultas_paciente_fecha on consultas (paciente_id, fecha_consulta desc);
create index idx_lecturas_nfc_fecha on lecturas_nfc (fecha_lectura desc);

create view vista_pacientes_tarjetas as
select
p.paciente_id,
per.identificacion,
per.nombres,
per.apellidos,
p.numero_historia,
p.grupo_sanguineo,
t.tarjeta_nfc_id,
t.uid,
t.token_publico,
t.estado as estado_tarjeta
from pacientes as p
inner join personas as per on per.persona_id = p.persona_id
left join tarjetas_nfc as t on t.paciente_id = p.paciente_id;

insert into especialidades (nombre, descripcion) values
('medicina general', 'atención médica general'),
('enfermería', 'cuidados y seguimiento de enfermería'),
('pediatría', 'atención médica de niñas y niños');

insert into alergias (nombre, descripcion) values
('penicilina', 'alergia a antibióticos del grupo de las penicilinas'),
('polen', 'reacción alérgica relacionada con polen'),
('mariscos', 'reacción alérgica relacionada con mariscos');
