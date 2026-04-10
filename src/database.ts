import { Pool } from "pg";

const pool = new Pool ({
    host: 'localhost',
    port: 5432,
    user: 'admin',
    password: "password",
    database: 'meubanco',
});

export async function inicializarBanco(): Promise<void> {
  await pool.query(
    "CREATE TABLE IF NOT EXISTS computadores (id SERIAL PRIMARY KEY, nome VARCHAR(100) NOT NULL, cor VARCHAR(50) NOT NULL, dataFabricacao INTEGER NOT NULL)"
  );
  await pool.query(
    "CREATE TABLE IF NOT EXISTS perifericos (id SERIAL PRIMARY KEY, nome VARCHAR(100) NOT NULL, computador_id INTEGER REFERENCES computadores(id) ON DELETE CASCADE)"
  );
  console.log('ok');
}

export default pool;