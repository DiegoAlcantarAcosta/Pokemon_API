const Joi = require('joi');

// Esquema de validación para la creación y actualización de un equipo
const createTeamSchema = Joi.object({
    name: Joi.string().trim().min(1).required().messages({
        'string.empty': 'El nombre no puede estar vacío.',
        'any.required': 'El campo "name" es requerido.',
    }),
    members: Joi.array()
        .items(Joi.string().trim().min(1))
        .min(1)
        .max(6)
        .unique()
        .required()
        .messages({
            'array.min': 'El equipo debe tener al menos 1 miembro.',
            'array.max': 'El equipo no puede tener más de 6 miembros.',
            'array.unique': 'Los miembros del equipo no pueden estar repetidos.',
            'any.required': 'El campo "members" es requerido.',
        }),
});

// Esquema para validar que un parámetro de ruta sea un UUID válido
const uuidParamSchema = Joi.object({
    id: Joi.string().uuid().required().messages({
        'string.guid': 'El ID del equipo no es un UUID válido.',
        'any.required': 'El ID del equipo es requerido.',
    }),
});

// Middleware específico para validar el cuerpo (body) al crear/actualizar un equipo
const validateCreateTeam = (req, res, next) => {
    const { error } = createTeamSchema.validate(req.body, { abortEarly: false });
    if (error) {
        const errorMessages = error.details.map(detail => detail.message).join(', ');
        return res.status(400).json({
            message: 'Error de validación en el cuerpo de la petición',
            errors: errorMessages,
        });
    }
    next();
};

// Middleware específico para validar el parámetro 'id' en la ruta
const validateUuidParam = (req, res, next) => {
    const { error } = uuidParamSchema.validate(req.params);
    if (error) {
        return res.status(400).json({
            message: 'Error en el parámetro de la ruta',
            errors: error.details[0].message,
        });
    }
    next();
};

// Exportar los middlewares ya creados
module.exports = {
    validateCreateTeam,
    validateUuidParam,
};