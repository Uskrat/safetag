const bcrypt = require('bcrypt');
const crypto = require('crypto');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('./db');

const ROL_MEDICO_ID = '22222222-2222-2222-2222-222222222222'; // definido en schema.sql

async function seed() {
  try {
    const hash = await bcrypt.hash('Medico123!', 12);
    const idUsuario = uuidv4();

    await pool.query(
      `INSERT INTO usuario (id, usuario, correo, clave, id_rol)
       VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE clave = VALUES(clave)`,
      [idUsuario, 'dra.lopez', 'dra.lopez@demo.cl', hash, ROL_MEDICO_ID]
    );

    const idPersona = uuidv4();
    const qrToken = crypto.randomBytes(24).toString('hex');

    await pool.query(
      `INSERT INTO persona (id, nombres, ape_paterno, ape_materno, fecha_nacimiento, sexo, tipo_sangre,
        nacionalidad, tipo_documento, nro_documento, qr_token)
       VALUES (?,?,?,?,?,?,?,?,?,?,?)
       ON DUPLICATE KEY UPDATE qr_token = VALUES(qr_token)`,
      [idPersona, 'Juan', 'Pérez', 'Gómez', '1990-05-12', 'Masculino', 'O+', 'Peruana', 'DNI', '12345678', qrToken]
    );

    await pool.query(
      `INSERT INTO condicion_medica (id, id_persona, nombre, cie10_codigo, descripcion, fecha_diagnostico, es_critica)
       VALUES (?,?,?,?,?,?,?)`,
      [uuidv4(), idPersona, 'Diabetes tipo 2', 'E11', 'Diagnóstico controlado con metformina', '2018-03-01', true]
    );

    await pool.query(
      `INSERT INTO alergias (id, id_persona, agente, reaccion, severidad, fecha_deteccion)
       VALUES (?,?,?,?,?,?)`,
      [uuidv4(), idPersona, 'Penicilina', 'Erupción cutánea / dificultad respiratoria', 'Alta', '2010-07-20']
    );

    await pool.query(
      `INSERT INTO medicamentos (id, id_persona, nombre_comercial, nombre_generico, dosis, frecuencia, via_administracion, es_critico, fecha_inicio)
       VALUES (?,?,?,?,?,?,?,?,?)`,
      [uuidv4(), idPersona, 'Glucophage', 'Metformina', '850mg', 'Cada 12 horas', 'Oral', true, '2018-03-15']
    );

    await pool.query(
      `INSERT INTO contacto_emergencia (id, id_persona, nombre_completo, relacion, telefono_principal, correo)
       VALUES (?,?,?,?,?,?)`,
      [uuidv4(), idPersona, 'María Gómez', 'Esposa', '+51 987654321', 'maria.gomez@demo.cl']
    );

    console.log('✅ Datos demo insertados.');
    console.log('-----------------------------------------');
    console.log('Usuario médico:  dra.lopez');
    console.log('Contraseña:      Medico123!');
    console.log('ID Persona:      ', idPersona);
    console.log('QR Token:        ', qrToken);
    console.log('-----------------------------------------');
  } catch (err) {
    console.error('❌ Error en seed:', err.message);
  } finally {
    await pool.raw.end();
  }
}

seed();
