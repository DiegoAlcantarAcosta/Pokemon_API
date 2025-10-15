const { Sequelize, DataTypes } = require('sequelize');
require('dotenv').config();

// 1. Configuración de la conexión a MySQL
const sequelize = new Sequelize(
    process.env.DB_NAME,    // Nombre de la base de datos
    process.env.DB_USER,    // Usuario de la base de datos
    process.env.DB_PASSWORD, // Contraseña de la base de datos
    {
        host: process.env.DB_HOST, // Host de la base de datos
        dialect: 'mysql'
    }
);

// 2. Definición del Modelo (la tabla en la base de datos)
const Team = sequelize.define('Team', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    members: {
        // Guardamos los miembros como un string JSON
        type: DataTypes.JSON,
        allowNull: false,
    }
});

// 3. Sincronizar el modelo con la base de datos
// Esto crea la tabla si no existe.
const syncDatabase = async () => {
    try {
        await sequelize.sync({ alter: true });
        console.log('Base de datos y tablas sincronizadas.');
    } catch (error) {
        console.error('Error al sincronizar la base de datos:', error);
    }
};

module.exports = {
    sequelize,
    Team,
    syncDatabase,
};