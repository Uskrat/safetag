const express = require('express');
const crypto = require('crypto');
const QRCode = require('qrcode');
const { v4: uuidv4 } = require('uuid');
const { body, validationResult } = require('express-validator');
const { pool } = require('../db');
const { authRequired, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post(
  '/',
  authRequired,
  requireRole('admin'),
  [
    body('nombres').trim().notEmpty(),
    body('nro_documento').trim().notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Datos inválidos', detalles: errors.array() });
    }

    const {
      nombres, ape_paterno, ape_materno, fecha_nacimiento, sexo,
      tipo_sangre, nacionalidad, tipo_documento, nro_documento,
    } = req.body;

    const id = uuidv4();
    const qrToken = crypto.randomBytes(24).toString('hex');

    try {
      await pool.query(
        `INSERT INTO persona (id, nombres, ape_paterno, ape_materno, fecha_nacimiento, sexo,
           tipo_sangre, nacionalidad, tipo_documento, nro_documento, qr_token)
         VALUES (?,?,?,?,?,?,?,?,?,?,?)`,
        [id, nombres, ape_paterno, ape_materno, fecha_nacimiento, sexo,
         tipo_sangre, nacionalidad, tipo_documento, nro_documento, qrToken]
      );

      res.status(201).json({ id, qr_token: qrToken });
    } catch (err) {
      // MySQL: código de entrada duplicada (constraint UNIQUE)
      if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Ya existe una persona con ese número de documento.' });
      }
      console.error(err);
      res.status(500).json({ error: 'Error interno del servidor.' });
    }
  }
);

// GET /api/qr/:idPersona -> devuelve PNG del QR (solo admin)
router.get('/:idPersona', authRequired, requireRole('admin'), async (req, res) => {
  try {
    const result = await pool.query(`SELECT qr_token FROM persona WHERE id = ?`, [req.params.idPersona]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Persona no encontrada.' });
    }
    const { qr_token } = result.rows[0];
    const url = `${process.env.QR_BASE_URL}/${qr_token}`;

    const pngBuffer = await QRCode.toBuffer(url, { width: 400, margin: 2 });
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `inline; filename="qr-${req.params.idPersona}.png"`);
    res.send(pngBuffer);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Error interno del servidor.' });
  }
});

module.exports = router;
