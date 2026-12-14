import { Injectable } from '@nestjs/common';
import { Pool } from 'pg';

@Injectable()
export class FieldsService {
  constructor(private readonly pool: Pool) {}

  async findAll() {
    // ST_AsGeoJSON convierte la geometría de PostGIS a GeoJSON
    const { rows } = await this.pool.query(
      `SELECT id, name, crop, ST_AsGeoJSON(geometry)::json AS geometry
       FROM fields
       ORDER BY id`,
    );
    return {
      type: 'FeatureCollection',
      // Separa la geometría del resto de columnas
      features: rows.map(({ geometry, ...properties }) => ({
        type: 'Feature',
        properties,
        geometry,
      })),
    };
  }
}
