// Middleware de manejo de errores central [cite: 35]
const centralErrorHandler = (err, req, res, next) => {
    console.error(err.stack);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Ha ocurrido un error interno en el servidor.';

    // Enviar una respuesta de error con un mensaje auto-descriptivo [cite: 13]
    res.status(statusCode).json({
        status: 'error',
        statusCode,
        message,
    });
};

module.exports = {
    centralErrorHandler
};