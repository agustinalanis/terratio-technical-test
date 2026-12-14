import type { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { randomUUID } from 'node:crypto';
import { Pool } from 'pg';
import { AppModule } from '../app.module.js';

describe('POST /monitoring-records', () => {
  let app: INestApplication;
  let pool: Pool;
  let url: string;
  const createIds: string[] = [];

  // Levanta la API en el puerto 0
  beforeAll(async () => {
    app = await NestFactory.create(AppModule, { logger: false });
    await app.listen(0);
    url = `${await app.getUrl()}/monitoring-records`;
    pool = app.get(Pool);
  });

  // Borra todos los ids creados por los test
  afterAll(async () => {
    await pool.query('DELETE FROM monitoring_records WHERE id = ANY($1)', [
      createIds,
    ]);
    await app.close();
    await pool.end();
  });

  const newRecord = () => {
    const id = randomUUID();
    createIds.push(id);
    const post = () => {
      const body = new FormData();
      body.set('id', id);
      body.set('fieldId', '1');
      body.set('pest', 'Isoca');
      body.set('count', '3');
      body.set('recordedAt', '2026-12-10T10:00:00Z');
      return fetch(url, { method: 'POST', body });
    };
    return { id, post };
  };

  const countRows = async (id: string) => {
    const { rowCount } = await pool.query(
      `SELECT 1 FROM monitoring_records WHERE id = $1`,
      [id],
    );
    return rowCount;
  };

  // Reintento se guarda una vez
  test(`a retried upload is stored once`, async () => {
    const { id, post } = newRecord();

    expect((await post()).status).toBe(201);
    expect((await post()).status).toBe(200);
    expect(await countRows(id)).toBe(1);
  });

  // Envíos simultáneos
  test(`two simultaneous uploads are stored once`, async () => {
    const { id, post } = newRecord();

    const responses = await Promise.all([post(), post()]);
    const statuses = responses
      .map((response) => response.status)
      .sort((a, b) => a - b); // Ordena de menor a mayor

    expect(statuses).toEqual([200, 201]);
    expect(await countRows(id)).toBe(1);
  });
});
