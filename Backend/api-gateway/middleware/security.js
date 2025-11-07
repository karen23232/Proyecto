const helmet = require('helmet');
const rateLimit = require('express-rate-limit');

// Configuración de Helmet para headers de seguridad
const helmetConfig = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
        },
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    },
    noSniff: true,
    xssFilter: true,
    hidePoweredBy: true
});

// Rate limiting para login (prevenir fuerza bruta)
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 5, // máximo 5 intentos
    message: {
        error: 'Demasiados intentos de login. Por favor intenta más tarde.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limiting para registro
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hora
    max: 3, // máximo 3 registros por hora
    message: {
        error: 'Demasiados intentos de registro. Por favor intenta más tarde.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Rate limiting general para API
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // máximo 100 peticiones por ventana
    message: {
        error: 'Demasiadas peticiones. Por favor intenta más tarde.'
    },
    standardHeaders: true,
    legacyHeaders: false,
});

// Middleware para verificar token JWT
const verifyToken = (req, res, next) => {
    const token = req.headers['authorization']?.split(' ')[1];
    
    if (!token) {
        return res.status(401).json({ error: 'Token no proporcionado' });
    }

    try {
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'tu-secreto-super-seguro-cambiame');
        req.userId = decoded.userId;
        next();
    } catch (error) {
        return res.status(401).json({ error: 'Token inválido o expirado' });
    }
};

// CORS configurado de forma segura
const corsOptions = {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    credentials: true,
    optionsSuccessStatus: 200,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization']
};

module.exports = {
    helmetConfig,
    loginLimiter,
    registerLimiter,
    apiLimiter,
    verifyToken,
    corsOptions
};