"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const path_1 = __importDefault(require("path"));
const database_1 = __importStar(require("./database"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
app.post('/computadores', async (req, res) => {
    const { nome, cor, dataFabricacao } = req.body;
    const resultado = await database_1.default.query('INSERT INTO computadores (nome, cor, dataFabricacao) VALUES ($1, $2, $3) RETURNING *', [nome, cor, dataFabricacao]);
    return res.status(201).json(resultado.rows[0]);
});
app.get('/computadores', async (_req, res) => {
    const computadores = await database_1.default.query('SELECT * FROM computadores ORDER BY id');
    const resultado = await Promise.all(computadores.rows.map(async (comp) => {
        const perifericos = await database_1.default.query('SELECT * FROM perifericos WHERE computador_id = $1', [comp.id]);
        return { ...comp, perifericos: perifericos.rows };
    }));
    return res.json(resultado);
});
app.put('/computadores/:id', async (req, res) => {
    const { id } = req.params;
    const { nome, cor, dataFabricacao } = req.body;
    const resultado = await database_1.default.query('UPDATE computadores SET nome=$1, cor=$2, dataFabricacao=$3 WHERE id=$4 RETURNING *', [nome, cor, dataFabricacao, id]);
    return res.json(resultado.rows[0]);
});
app.delete('/computadores/:id', async (req, res) => {
    const { id } = req.params;
    await database_1.default.query('DELETE FROM computadores WHERE id=$1', [id]);
    return res.json({ mensagem: 'Deletado!' });
});
app.post('/computadores/:id/perifericos', async (req, res) => {
    const { id } = req.params;
    const { nome } = req.body;
    const resultado = await database_1.default.query('INSERT INTO perifericos (nome, computador_id) VALUES ($1, $2) RETURNING *', [nome, id]);
    return res.status(201).json(resultado.rows[0]);
});
app.delete('/perifericos/:id', async (req, res) => {
    const { id } = req.params;
    await database_1.default.query('DELETE FROM perifericos WHERE id=$1', [id]);
    return res.json({ mensagem: 'Periférico removido!' });
});
async function main() {
    await (0, database_1.inicializarBanco)();
    app.listen(3000, () => console.log('Servidor em http://localhost:3000'));
}
main();
