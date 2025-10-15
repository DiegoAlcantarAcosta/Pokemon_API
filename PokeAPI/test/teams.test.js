const request = require('supertest');
const app = require('../server'); // CORRECTED PATH: ../server
const axios = require('axios');
const { Team } = require('../src/db/db'); // CORRECTED PATH: ../src/db/db

// Mockear (simular) las dependencias externas
jest.mock('axios');
jest.mock('../src/db/db', () => ({ // CORRECTED PATH: ../src/db/db
    ...jest.requireActual('../src/db/db'), // Mantiene las exportaciones reales
    Team: { // Pero simula el modelo Team
        create: jest.fn(),
        // Added findAndCountAll to the mock to support pagination test
        findAndCountAll: jest.fn(),
        findAll: jest.fn(),
        findByPk: jest.fn(),
    },
    syncDatabase: jest.fn().mockResolvedValue(true), // Simula la sincronización
}));

describe('Teams API', () => {
    let teamId = 'a1b2c3d4-e5f6-7890-1234-567890abcdef';
    const mockTeam = {
        id: teamId,
        name: 'Equipo de Prueba',
        members: ['pikachu', 'charmander'],
        destroy: jest.fn(),
        update: jest.fn().mockResolvedValue(true),
    };

    // Resetear los mocks antes de cada prueba
    beforeEach(() => {
        jest.clearAllMocks();
    });

    it('1. POST /teams → Debe crear un nuevo equipo (201)', async () => {
        Team.create.mockResolvedValue(mockTeam);
        const res = await request(app)
            .post('/teams')
            .send({ name: 'Equipo de Prueba', members: ['pikachu', 'charmander'] });
        
        expect(res.statusCode).toEqual(201);
        expect(res.body.name).toBe('Equipo de Prueba');
    });

    it('2. POST /teams → Debe fallar con validación (400)', async () => {
        const res = await request(app)
            .post('/teams')
            .send({ name: '', members: [] }); // Datos inválidos
        
        expect(res.statusCode).toEqual(400);
    });

    it('3. GET /teams → Debe listar los equipos paginados (200)', async () => {
        // Mocking the response for findAndCountAll
        Team.findAndCountAll.mockResolvedValue({ count: 1, rows: [mockTeam] });
        const res = await request(app).get('/teams?page=1&limit=10');
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.teams).toHaveLength(1);
    });

    it('4. GET /teams/:id → Debe fallar si no se encuentra el equipo (404)', async () => {
        Team.findByPk.mockResolvedValue(null); // Simula que no lo encontró
        const res = await request(app).get(`/teams/${teamId}`);
        
        expect(res.statusCode).toEqual(404);
    });
    
    it('5. GET /teams/:id → Debe devolver un equipo enriquecido (200)', async () => {
        Team.findByPk.mockResolvedValue(mockTeam);
        const mockPikachuData = { data: { name: 'pikachu', id: 25, types: [{type: {name: 'electric'}}], stats: [], sprites: { front_default: 'url_pikachu' } } };
        const mockCharmanderData = { data: { name: 'charmander', id: 4, types: [{type: {name: 'fire'}}], stats: [], sprites: { front_default: 'url_charmander' } } };

        axios.get.mockImplementation(url => {
            if (url.includes('pikachu')) return Promise.resolve(mockPikachuData);
            if (url.includes('charmander')) return Promise.resolve(mockCharmanderData);
            return Promise.reject(new Error('Not found'));
        });

        const res = await request(app).get(`/teams/${teamId}`);
        
        expect(res.statusCode).toEqual(200);
        expect(res.body.name).toBe('Equipo de Prueba');
        expect(res.body.members).toHaveLength(2);
        expect(res.body.members[0].name).toBe('pikachu');
        expect(res.body.members[0].types[0]).toBe('electric');
    });

    it('6. DELETE /teams/:id → Debe borrar un equipo (204)', async () => {
        Team.findByPk.mockResolvedValue(mockTeam);
        const res = await request(app).delete(`/teams/${teamId}`);
        
        expect(res.statusCode).toEqual(204);
        expect(mockTeam.destroy).toHaveBeenCalledTimes(1);
    });
});