const express = require('express');
const router = express.Router();
const teamController = require('../controllers/teams.controllers');
// Importa ambos validadores
const { validateCreateTeam, validateUuidParam } = require('../middleware/validator');

// Definición de endpoints REST coherentes
router.post('/', validateCreateTeam, teamController.createTeam);
router.get('/', teamController.getAllTeams);

// Aplica el validador de UUID a todas las rutas con :id
router.get('/:id', validateUuidParam, teamController.getTeamById);
router.put('/:id', validateUuidParam, validateCreateTeam, teamController.updateTeam);
router.patch('/:id', validateUuidParam, teamController.updateTeam);
router.delete('/:id', validateUuidParam, teamController.deleteTeam);

module.exports = router;