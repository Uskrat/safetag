const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const { body, validationResult } = require('express-validator');
const { pool } = require('../db');

const router = express.Router();

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { error: 'Demasiados intentos de inicio de sesión. Intenta más tarde.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.post(
  '/login',
  loginLimiter,
  [
    body('usuario').trim().notEmpty().withMessage('Usuario requerido'),
    body('clave').notEmpty().withMessage('Clave requerida'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ error: 'Datos inválidos', detalles: errors.array() });
    }

    const { usuario, clave } = req.body;

    try {
      const result = await pool.query(
        `SELECT u.id, u.usuario, u.clave, u.estado, r.nombre AS rol
         FROM usuario u
         JOIN rol r ON r.id = u.id_rol
         WHERE u.usuario = ?`,
        [usuario]
      );

      const generic = () => res.status(401).json({ error: 'Credenciales inválidas.' });

      if (result.rows.length === 0) return generic();

      const user = result.rows[0];
      if (!user.estado) return res.status(403).json({ error: 'Usuario inhabilitado.' });

      const match = await bcrypt.compare(clave, user.clave);
      if (!match) return generic();

      const token = jwt.sign(
        { id: user.id, usuario: user.usuario, rol: user.rol },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
      );

      res.json({
        token,
        usuario: { id: user.id, usuario: user.usuario, rol: user.rol },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Error interno del servidor.' });
    }
  }
);

module.exports = router;
