-- 03_datos_prueba.sql
-- Datos INVENTADOS para probar GET /api/tarjetas/:token.
-- Ninguna persona, cédula ni teléfono es real.
-- No ejecutar en producción: los tokens son fáciles de adivinar a propósito.
--
-- Ejecutar después de baseSaludNFC.sql y 02_ajustes.sql.
-- Se puede ejecutar más de una vez sin duplicar datos.

begin;

insert into personas (identificacion, nombres, apellidos, correo) values
('PRUEBA-001', 'Paciente Abierto', 'De Prueba', 'abierto@example.com'),
('PRUEBA-002', 'Paciente Privado', 'De Prueba', 'privado@example.com')
on conflict (identificacion) do nothing;

insert into pacientes (persona_id, numero_historia, grupo_sanguineo, contacto_emergencia_nombre, contacto_emergencia_telefono, nivel_privacidad)
select persona_id, 'HC-PRUEBA-001', 'o+', 'Contacto De Prueba', '0000000000', 'emergencia_abierta'
from personas where identificacion = 'PRUEBA-001'
on conflict (persona_id) do nothing;

insert into pacientes (persona_id, numero_historia, grupo_sanguineo, contacto_emergencia_nombre, contacto_emergencia_telefono, nivel_privacidad)
select persona_id, 'HC-PRUEBA-002', 'a-', 'Contacto De Prueba', '0000000000', 'privado'
from personas where identificacion = 'PRUEBA-002'
on conflict (persona_id) do nothing;

-- Tarjetas: una por cada caso que se quiere probar
insert into tarjetas_nfc (paciente_id, token_publico, estado, fecha_bloqueo, motivo_bloqueo)
select p.paciente_id, t.token, t.estado, t.fecha_bloqueo, t.motivo
from (values
('HC-PRUEBA-001', 'prueba-abierta', 'activa', null::timestamptz, null),
('HC-PRUEBA-002', 'prueba-privada', 'activa', null, null),
('HC-PRUEBA-001', 'prueba-bloqueada', 'bloqueada', current_timestamp, 'bloqueo de prueba'),
('HC-PRUEBA-001', 'prueba-vencida', 'vencida', null, null)
) as t (historia, token, estado, fecha_bloqueo, motivo)
inner join pacientes as p on p.numero_historia = t.historia
on conflict do nothing;

insert into pacientes_alergias (paciente_id, alergia_id, severidad, reaccion_conocida)
select p.paciente_id, a.alergia_id, 'grave', 'reacción de prueba'
from pacientes as p, alergias as a
where p.numero_historia = 'HC-PRUEBA-001' and a.nombre = 'penicilina'
on conflict do nothing;

insert into medicamentos (nombre_generico, presentacion, concentracion, via_administracion) values
('medicamento de prueba a', 'tableta', '10 mg', 'oral'),
('medicamento de prueba b', 'tableta', '20 mg', 'oral')
on conflict do nothing;

-- El a sigue en uso. El b ya terminó, así que NO debe salir en la lectura.
insert into pacientes_medicamentos (paciente_id, medicamento_id, dosis, frecuencia, fecha_inicio, fecha_fin)
select p.paciente_id, m.medicamento_id, '1 tableta', 'cada 24 horas', date '2026-01-01',
case when m.nombre_generico = 'medicamento de prueba b' then date '2026-01-31' end
from pacientes as p, medicamentos as m
where p.numero_historia = 'HC-PRUEBA-001'
and m.nombre_generico in ('medicamento de prueba a', 'medicamento de prueba b')
and not exists (
select 1 from pacientes_medicamentos as pm
where pm.paciente_id = p.paciente_id and pm.medicamento_id = m.medicamento_id
);

commit;
