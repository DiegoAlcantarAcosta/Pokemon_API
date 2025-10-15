const axios = require('axios');
const NodeCache = require('node-cache');

// Cache con TTL de 120 segundos (2 minutos) [cite: 19]
const pokeCache = new NodeCache({ stdTTL: 120 });

const POKEAPI_BASE_URL = 'https://pokeapi.co/api/v2/pokemon';

/**
 * Obtiene los detalles de un Pokémon desde la API o el caché.
 * @param {string} nameOrId - El nombre o ID del Pokémon.
 * @returns {Promise<object>} - Los datos enriquecidos del Pokémon.
 */
async function getPokemonDetails(nameOrId) {
    const pokemonIdentifier = String(nameOrId).toLowerCase();
    
    // 1. Revisar si está en caché
    const cachedData = pokeCache.get(pokemonIdentifier);
    if (cachedData) {
        console.log(`Cache HIT para: ${pokemonIdentifier}`);
        return cachedData;
    }

    // 2. Si no, llamar a la API
    console.log(`Cache MISS para: ${pokemonIdentifier}. Llamando a PokeAPI...`);
    try {
        const response = await axios.get(`${POKEAPI_BASE_URL}/${pokemonIdentifier}`);
        const { name, id, types, stats, sprites } = response.data;

        // Formatear los datos requeridos [cite: 18, 11]
        const relevantData = {
            id,
            name,
            types: types.map(t => t.type.name),
            stats: stats.map(s => ({
                name: s.stat.name,
                base_stat: s.base_stat,
            })),
            sprite: sprites.front_default,
        };

        // 3. Guardar en caché y devolver
        pokeCache.set(pokemonIdentifier, relevantData);
        return relevantData;

    } catch (error) {
        // Manejo de error si PokeAPI falla o no encuentra el Pokémon [cite: 34]
        if (error.response && error.response.status === 404) {
            throw {
                statusCode: 400, // Lo manejamos como un Bad Request del cliente
                message: `El Pokémon '${pokemonIdentifier}' no fue encontrado en la PokeAPI.`,
            };
        }
        // Error genérico si PokeAPI está caída
        throw {
            statusCode: 502, // Bad Gateway
            message: `Error al comunicarse con la PokeAPI: ${error.message}`,
        };
    }
}

module.exports = {
    getPokemonDetails
};