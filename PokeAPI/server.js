// Importación de módulos necesarios
require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const teamRoutes = require('./src/routes/teams.routes');
const { centralErrorHandler } = require('./src/middleware/errorHandler');
const { syncDatabase } = require('./src/db/db'); // Importa la función de sincronización

// Creación de la aplicación Express
const app = express();
const PORT = process.env.PORT || 3000;

// --- Middlewares ---

// 1. Middleware de seguridad básica
app.use(helmet());

// 2. Limitador de peticiones para prevenir ataques de fuerza bruta
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 100, // Limita cada IP a 100 peticiones por ventana
    standardHeaders: true,
    legacyHeaders: false,
});
app.use(limiter);

// 3. Middleware para parsear cuerpos de petición en formato JSON
app.use(express.json());

// --- Rutas de la API ---

// Ruta de bienvenida
app.get('/', (req, res) => {
    res.send('PokeDex API está funcionando!');
});

// Rutas para el recurso 'teams'
app.use('/teams', teamRoutes);

// --- Manejo de Errores ---

// Middleware de manejo de errores centralizado (debe ir después de las rutas)
app.use(centralErrorHandler);

// --- Arranque del Servidor ---

// Función para sincronizar la base de datos y luego iniciar el servidor
const startServer = async () => {
    try {
        // Sincroniza los modelos con la base de datos (crea las tablas si no existen)
        await syncDatabase();
        
        // Inicia el servidor para que escuche en el puerto especificado
        app.listen(PORT, () => {
            console.log(`Servidor corriendo en http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error('No se pudo iniciar el servidor:', error);
        process.exit(1); // Detiene la aplicación si no se puede conectar a la DB
    }
};

// Llama a la función para arrancar el servidor
startServer();

// Exporta la aplicación para que pueda ser utilizada en los tests
module.exports = app;