const express = require('express');
const rateLimit = require('express-rate-limit');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db');
const { authRequired } = require('../middleware/auth');

const router = express.Router();

const viewLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

// GET /api/personas/by-token/:qrToken
router.get('/by-token/:qrToken', authRequired, viewLimiter, async (req, res) => {
  const { qrToken } = req.params;

  try {
    const personaRes = await pool.query(
      `SELECT id, nombres, ape_paterno, ape_materno, fecha_nacimiento, sexo, tipo_sangre,
              nacionalidad, tipo_documento, nro_documento, foto_url, estado
       FROM persona WHERE qr_token = ? AND estado = TRUE`,
      [qrToken]
    );

    if (personaRes.rows.length === 0) {
      return res.status(404).json({ error: 'Código QR no válido o persona no encontrada.' });
    }

    const persona = personaRes.rows[0];
    const idPersona = persona.id;

    const [condiciones, alergias, medicamentos, contactos, documentos] = await Promise.all([
      pool.query(
        `SELECT id, nombre, cie10_codigo, descripcion, fecha_diagnostico, es_critica
         FROM condicion_medica WHERE id_persona = ? AND estado = TRUE ORDER BY fecha_diagnostico DESC`,
        [idPersona]
      ),
      pool.query(
        `SELECT id, agente, reaccion, severidad, fecha_deteccion
         FROM alergias WHERE id_persona = ? AND estado = TRUE ORDER BY severidad DESC`,
        [idPersona]
      ),
      pool.query(
        `SELECT id, nombre_comercial, nombre_generico, dosis, frecuencia, via_administracion, es_critico
         FROM medicamentos WHERE id_persona = ? AND estado = TRUE AND (fecha_fin IS NULL OR fecha_fin >= CURDATE())`,
        [idPersona]
      ),
      pool.query(
        `SELECT id, nombre_completo, relacion, telefono_principal, telefono_alternativo, correo
         FROM contacto_emergencia WHERE id_persona = ? AND estado = TRUE`,
        [idPersona]
      ),
      pool.query(
        `SELECT id, tipo, titulo, description, fecha_documento
         FROM documento_medico WHERE id_persona = ? AND estado = TRUE ORDER BY fecha_documento DESC`,
        [idPersona]
      ),
    ]);

    await pool.query(
      `INSERT INTO acceso_informacion (id, id_persona, id_usuario, ip_origen, user_agent)
       VALUES (?,?,?,?,?)`,
      [
        uuidv4(),
        idPersona,
        req.user.id,
        req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip,
        req.headers['user-agent'] || null,
      ]
    );

    res.json({
      persona,
      condiciones_medicas: condiciones.rows,
      alergias: alergias.rows,
      medicamentos: medicamentos.rows,
      contactos_emergencia: contactos.rows,
      documentos: documentos.rows,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

// GET /api/personas/:id/accesos -> auditoría (solo admin)
router.get('/:id/accesos', authRequired, async (req, res) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo administradores pueden ver la auditoría.' });
  }
  try {
    const result = await pool.query(
      `SELECT a.id, a.fecha_acceso, a.ip_origen, a.user_agent, u.usuario
       FROM acceso_informacion a
       LEFT JOIN usuario u ON u.id = a.id_usuario
       WHERE a.id_persona = ?
       ORDER BY a.fecha_acceso DESC
       LIMIT 100`,
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

module.exports = router;
