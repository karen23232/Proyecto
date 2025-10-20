
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('./db');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

/** Ensure required tables exist */
async function ensureSchema() {
  // users
  await pool.query(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY,
      cedula VARCHAR(40),
      nombre VARCHAR(120) NOT NULL,
      correo VARCHAR(160) UNIQUE NOT NULL,
      contrasena VARCHAR(200) NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );
  `);

  // productos CRUD example
  await pool.query(`
    CREATE TABLE IF NOT EXISTS productos (
      id SERIAL PRIMARY KEY,
      nombre VARCHAR(120) NOT NULL,
      precio NUMERIC(12,2) NOT NULL DEFAULT 0,
      stock INTEGER NOT NULL DEFAULT 0,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    );
  `);
}
ensureSchema().catch(err => {
  console.error('Error creando esquema:', err);
  process.exit(1);
});

/** Auth middleware */
function authMiddleware(req, res, next) {
  const header = req.headers['authorization'] || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Token requerido' });
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Token inválido' });
  }
}

app.get('/health', (_req, res) => res.json({ ok: true, service: 'users' }));

/** Registro de usuario (hash de contraseña) */
app.post('/api/registrar', async (req, res) => {
  try {
    let { cedula, nombre, correo, contrasena } = req.body || {};
    if (!nombre || !correo || !contrasena) {
      return res.status(400).json({ error: 'nombre, correo y contrasena son requeridos' });
    }
    const hashed = await bcrypt.hash(contrasena, 10);
    const result = await pool.query(
      `INSERT INTO usuarios (cedula, nombre, correo, contrasena) VALUES ($1,$2,$3,$4) RETURNING id, cedula, nombre, correo`,
      [cedula || null, nombre, correo.toLowerCase(), hashed]
    );
    return res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err && err.code === '23505') { // unique violation
      return res.status(409).json({ error: 'El correo ya está registrado' });
    }
    console.error(err);
    return res.status(500).json({ error: 'Error registrando usuario' });
  }
});

/** Login → JWT */
app.post('/api/login', async (req, res) => {
  try {
    const { correo, contrasena } = req.body || {};
    if (!correo || !contrasena) return res.status(400).json({ error: 'correo y contrasena son requeridos' });
    const { rows } = await pool.query(`SELECT id, nombre, correo, contrasena FROM usuarios WHERE correo=$1`, [correo.toLowerCase()]);
    if (!rows.length) return res.status(401).json({ error: 'Credenciales inválidas' });
    const user = rows[0];
    const ok = await bcrypt.compare(contrasena, user.contrasena);
    if (!ok) return res.status(401).json({ error: 'Credenciales inválidas' });
    const token = jwt.sign({ sub: user.id, correo: user.correo, nombre: user.nombre }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    return res.json({ access_token: token, token_type: 'Bearer' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Error en login' });
  }
});

/** Perfil protegido */
app.get('/api/profile', authMiddleware, async (req, res) => {
  const { rows } = await pool.query(`SELECT id, nombre, correo, cedula FROM usuarios WHERE id=$1`, [req.user.sub]);
  return res.json(rows[0] || null);
});

/** CRUD Productos (protegido con JWT) */
app.get('/api/productos', authMiddleware, async (_req, res) => {
  const { rows } = await pool.query(`SELECT id, nombre, precio, stock, created_at, updated_at FROM productos ORDER BY id DESC`);
  res.json(rows);
});

app.get('/api/productos/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { rows } = await pool.query(`SELECT id, nombre, precio, stock, created_at, updated_at FROM productos WHERE id=$1`, [id]);
  if (!rows.length) return res.status(404).json({ error: 'No encontrado' });
  res.json(rows[0]);
});

app.post('/api/productos', authMiddleware, async (req, res) => {
  const { nombre, precio, stock } = req.body || {};
  if (!nombre) return res.status(400).json({ error: 'nombre es requerido' });
  const { rows } = await pool.query(
    `INSERT INTO productos (nombre, precio, stock) VALUES ($1,$2,$3) RETURNING id, nombre, precio, stock, created_at, updated_at`,
    [nombre, Number(precio||0), parseInt(stock||0,10)]
  );
  res.status(201).json(rows[0]);
});

app.put('/api/productos/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { nombre, precio, stock } = req.body || {};
  const { rows } = await pool.query(
    `UPDATE productos SET nombre=COALESCE($1,nombre), precio=COALESCE($2,precio), stock=COALESCE($3,stock), updated_at=NOW() WHERE id=$4 RETURNING id, nombre, precio, stock, created_at, updated_at`,
    [nombre ?? null, (precio===undefined? null: Number(precio)), (stock===undefined? null: parseInt(stock,10)), id]
  );
  if (!rows.length) return res.status(404).json({ error: 'No encontrado' });
  res.json(rows[0]);
});

app.delete('/api/productos/:id', authMiddleware, async (req, res) => {
  const { id } = req.params;
  const { rowCount } = await pool.query(`DELETE FROM productos WHERE id=$1`, [id]);
  if (!rowCount) return res.status(404).json({ error: 'No encontrado' });
  res.status(204).end();
});

// Servir frontend estático (si lo hay en esta carpeta)
app.use(express.static(path.join(__dirname, "frontend")));
app.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "frontend", "index.html"));
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`users-service escuchando en :${PORT}`));
