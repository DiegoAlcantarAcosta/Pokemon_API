const { Team } = require('../db/db');
const { getPokemonDetails } = require('../services/pokeapi.service');

// POST /teams → crea un equipo
const createTeam = async (req, res, next) => {
    try {
        const { name, members } = req.body;
        const newTeam = await Team.create({ name, members });
        res.status(201).json(newTeam); // 201 Created
    } catch (error) {
        next(error);
    }
};

// GET /teams → lista paginada
const getAllTeams = async (req, res, next) => {
    try {
        // 1. Obtener parámetros de paginación de la URL (query params)
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const offset = (page - 1) * limit;

        // 2. Usar findAndCountAll de Sequelize para obtener los datos y el total
        const { count, rows } = await Team.findAndCountAll({
            limit: limit,
            offset: offset,
        });

        // 3. Construir la respuesta con metadatos de paginación
        res.status(200).json({
            totalItems: count,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
            teams: rows,
        });
    } catch (error) {
        next(error);
    }
};

// GET /teams/:id → detalle de un equipo enriquecido
const getTeamById = async (req, res, next) => {
    try {
        const team = await Team.findByPk(req.params.id);
        if (!team) {
            return res.status(404).json({ message: 'Equipo no encontrado' });
        }

        // Enriquecer los datos de los miembros
        const enrichedMembers = await Promise.all(
            team.members.map(member => getPokemonDetails(member))
        );

        const enrichedTeam = {
            id: team.id,
            name: team.name,
            members: enrichedMembers,
        };

        res.status(200).json(enrichedTeam);
    } catch (error) {
        next(error);
    }
};

// PUT /teams/:id → actualiza nombre y/o miembros
const updateTeam = async (req, res, next) => {
    try {
        const team = await Team.findByPk(req.params.id);
        if (!team) {
            return res.status(404).json({ message: 'Equipo no encontrado' });
        }

        // Actualiza el equipo con los nuevos datos
        const updatedTeam = await team.update(req.body);
        res.status(200).json(updatedTeam);
    } catch (error) {
        next(error);
    }
};

// DELETE /teams/:id → borra
const deleteTeam = async (req, res, next) => {
    try {
        const team = await Team.findByPk(req.params.id);
        if (!team) {
            return res.status(404).json({ message: 'Equipo no encontrado' });
        }

        await team.destroy(); // Elimina el registro
        res.status(204).send(); // 204 No Content
    } catch (error) {
        next(error);
    }
};


module.exports = {
    createTeam,
    getAllTeams,
    getTeamById,
    updateTeam,
    deleteTeam,
};