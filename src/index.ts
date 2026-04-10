import express, { Request, Response } from 'express';
import cors from 'cors';
import path from 'path';
import pool, { inicializarBanco } from './database';


const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));


app.post('/computadores', async (req: Request, res: Response)=> {
    const { nome, cor, dataFabricacao } = req.body;
    const resultado = await pool.query(
        'INSERT INTO computadores (nome, cor, dataFabricacao) VALUES ($1, $2, $3) RETURNING *',
        [nome, cor, dataFabricacao]
    );
    return res.status(201).json(resultado.rows[0]);
});

app.get('/computadores', async (_req: Request, res: Response) => {
  const computadores = await pool.query('SELECT * FROM computadores ORDER BY id');
  const resultado = await Promise.all(
    computadores.rows.map(async (comp) => {
      const perifericos = await pool.query(
        'SELECT * FROM perifericos WHERE computador_id = $1', [comp.id]
      );
      return { ...comp, perifericos: perifericos.rows };
    })
  );
  return res.json(resultado);
});


app.put('/computadores/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nome, cor, dataFabricacao } = req.body;
  const resultado = await pool.query(
    'UPDATE computadores SET nome=$1, cor=$2, dataFabricacao=$3 WHERE id=$4 RETURNING *',
    [nome, cor, dataFabricacao, id]
  );
  return res.json(resultado.rows[0]);
});


app.delete('/computadores/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  await pool.query('DELETE FROM computadores WHERE id=$1', [id]);
  return res.json({ mensagem: 'Deletado!' });
});

app.post('/computadores/:id/perifericos', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nome } = req.body;
  const resultado = await pool.query(
    'INSERT INTO perifericos (nome, computador_id) VALUES ($1, $2) RETURNING *',
    [nome, id]
  );
  return res.status(201).json(resultado.rows[0]);
});


app.delete('/perifericos/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  await pool.query('DELETE FROM perifericos WHERE id=$1', [id]);
  return res.json({ mensagem: 'Periférico removido!' });
});

async function main() {
  await inicializarBanco();
  app.listen(3000, () => console.log('Servidor em http://localhost:3000'));
}

main();