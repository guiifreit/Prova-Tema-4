"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.inicializarBanco = inicializarBanco;
const pg_1 = require("pg");
const pool = new pg_1.Pool({
    host: 'localhost',
    port: 5432,
    user: 'admin',
    password: "password",
    database: 'meubanco',
});
async function inicializarBanco() {
    await pool.query("CREATE TABLE IF NOT EXISTS computadores (id SERIAL PRIMARY KEY, nome VARCHAR(100) NOT NULL, cor VARCHAR(50) NOT NULL, dataFabricacao INTEGER NOT NULL)");
    await pool.query("CREATE TABLE IF NOT EXISTS perifericos (id SERIAL PRIMARY KEY, nome VARCHAR(100) NOT NULL, computador_id INTEGER REFERENCES computadores(id) ON DELETE CASCADE)");
    console.log('ok');
}
exports.default = pool;
