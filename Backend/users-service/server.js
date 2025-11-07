require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Importar middleware de seguridad
const { 
    helmetConfig, 
    loginLimiter, 
    registerLimiter, 
    apiLimiter,
    verifyToken,
    corsOptions 
} = require('./middleware/security');

const {
    validateRegister,
    validateLogin,
    validateUpdateProfile,
    sanitizeInput
} = require('./middleware/validators');

const app = express();
const PORT = process.env.PORT || 3001;

// Configuración de seguridad
app.use(helmetConfig);
app.use(cors(corsOptions));
app.use(express.json({ limit: '10mb' })); // Limitar tamaño de payload
app.use(sanitizeInput);

// Configuración de base de datos
const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
    max: 20, // máximo de conexiones
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
});

// Verificar conexión a DB
pool.on('error', (err) => {
    console.error('Error inesperado en el cliente de PostgreSQL', err);
});

// JWT Secret (usar variable de entorno en producción)
const JWT_SECRET = process.env.JWT_SECRET || 'tu-secreto-super-seguro-cambiame';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// ==================== RUTAS ====================

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', service: 'users-service' });
});

// REGISTRO - con validación y rate limiting
app.post('/api/users/register', registerLimiter, validateRegister, async (req, res) => {
    const { nombre, email, password } = req.body;

    try {
        // Verificar si el usuario ya existe
        const userExists = await pool.query(
            'SELECT id FROM usuarios WHERE email = $1',
            [email]
        );

        if (userExists.rows.length > 0) {
            return res.status(409).json({ error: 'El email ya está registrado' });
        }

        // Hash de contraseña
        const saltRounds = 12;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        // Insertar usuario
        const result = await pool.query(
            'INSERT INTO usuarios (nombre, email, password) VALUES ($1, $2, $3) RETURNING id, nombre, email, created_at',
            [nombre, email, hashedPassword]
        );

        const newUser = result.rows[0];

        // Generar token
        const token = jwt.sign(
            { userId: newUser.id, email: newUser.email },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        res.status(201).json({
            message: 'Usuario registrado exitosamente',
            user: {
                id: newUser.id,
                nombre: newUser.nombre,
                email: newUser.email
            },
            token
        });

    } catch (error) {
        console.error('Error en registro:', error);
        res.status(500).json({ error: 'Error al registrar usuario' });
    }
});

// LOGIN - con validación y rate limiting
app.post('/api/users/login', loginLimiter, validateLogin, async (req, res) => {
    const { email, password } = req.body;

    try {
        // Buscar usuario
        const result = await pool.query(
            'SELECT id, nombre, email, password FROM usuarios WHERE email = $1',
            [email]
        );

        if (result.rows.length === 0) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        const user = result.rows[0];

        // Verificar contraseña
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({ error: 'Credenciales inválidas' });
        }

        // Generar token
        const token = jwt.sign(
            { userId: user.id, email: user.email },
            JWT_SECRET,
            { expiresIn: JWT_EXPIRES_IN }
        );

        res.json({
            message: 'Login exitoso',
            user: {
                id: user.id,
                nombre: user.nombre,
                email: user.email
            },
            token
        });

    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ error: 'Error al iniciar sesión' });
    }
});

// OBTENER PERFIL - protegido con token
app.get('/api/users/profile', apiLimiter, verifyToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, nombre, email, created_at FROM usuarios WHERE id = $1',
            [req.userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        res.json({ user: result.rows[0] });

    } catch (error) {
        console.error('Error al obtener perfil:', error);
        res.status(500).json({ error: 'Error al obtener perfil' });
    }
});

// ACTUALIZAR PERFIL - protegido
app.put('/api/users/profile', apiLimiter, verifyToken, validateUpdateProfile, async (req, res) => {
    const { nombre, email } = req.body;

    try {
        // Verificar si el nuevo email ya existe (si se está cambiando)
        if (email) {
            const emailExists = await pool.query(
                'SELECT id FROM usuarios WHERE email = $1 AND id != $2',
                [email, req.userId]
            );

            if (emailExists.rows.length > 0) {
                return res.status(409).json({ error: 'El email ya está en uso' });
            }
        }

        // Construir query dinámicamente
        const updates = [];
        const values = [];
        let paramCount = 1;

        if (nombre) {
            updates.push(`nombre = $${paramCount}`);
            values.push(nombre);
            paramCount++;
        }

        if (email) {
            updates.push(`email = $${paramCount}`);
            values.push(email);
            paramCount++;
        }

        if (updates.length === 0) {
            return res.status(400).json({ error: 'No hay datos para actualizar' });
        }

        values.push(req.userId);

        const query = `
            UPDATE usuarios 
            SET ${updates.join(', ')}, updated_at = CURRENT_TIMESTAMP 
            WHERE id = $${paramCount} 
            RETURNING id, nombre, email, updated_at
        `;

        const result = await pool.query(query, values);

        res.json({
            message: 'Perfil actualizado exitosamente',
            user: result.rows[0]
        });

    } catch (error) {
        console.error('Error al actualizar perfil:', error);
        res.status(500).json({ error: 'Error al actualizar perfil' });
    }
});

// LISTAR USUARIOS - solo para admin (ejemplo)
app.get('/api/users', apiLimiter, verifyToken, async (req, res) => {
    try {
        const result = await pool.query(
            'SELECT id, nombre, email, created_at FROM usuarios ORDER BY created_at DESC'
        );

        res.json({ users: result.rows });

    } catch (error) {
        console.error('Error al listar usuarios:', error);
        res.status(500).json({ error: 'Error al listar usuarios' });
    }
});

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' });
});

// Manejo global de errores
app.use((err, req, res, next) => {
    console.error('Error global:', err);
    res.status(500).json({ error: 'Error interno del servidor' });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`✅ Users Service ejecutándose en puerto ${PORT}`);
    console.log(`🔒 Seguridad activada: Helmet, Rate Limiting, Validaciones`);
});