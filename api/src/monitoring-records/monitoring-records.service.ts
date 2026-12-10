import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseError, Pool } from 'pg';
import { CreateMonitoringRecordDto } from './create-monitoring-record.dto.js';

const FOREIGN_KEY_VIOLATION = '23503'; // Si fields_id no existiera

export type Photo = { buffer: Buffer; mimetype: string };

@Injectable()
export class MonitoringRecordsService {
  constructor(private readonly pool: Pool) {}

  async create(dto: CreateMonitoringRecordDto, photo?: Photo) {
    try {
      const { rowCount } = await this.pool.query(
        `INSERT INTO monitoring_records
                    (id, field_id, pest, count, observation, photo, photo_type,
                    lat, lon, accuracy, recorded_at)
                VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
                ON CONFLICT (id) DO NOTHING`, // Si ya existe una fila con ese id, no hace nada y no tira error
        [
          dto.id,
          dto.fieldId,
          dto.pest,
          dto.count,
          dto.observation,
          photo?.buffer,
          photo?.mimetype,
          dto.lat,
          dto.lon,
          dto.accuracy,
          dto.recordedAt,
        ],
      );
      return rowCount === 1;
    } catch (error) {
      if (
        error instanceof DatabaseError &&
        error.code === FOREIGN_KEY_VIOLATION
      )
        throw new BadRequestException(`Field ${dto.fieldId} does not exist`);
      throw error;
    }
  }

  async findByField(fieldId: number) {
    const { rowCount } = await this.pool.query(
      `SELECT 1 FROM fields WHERE id = $1`,
      [fieldId],
    );
    if (rowCount === 0)
      throw new NotFoundException(`Field ${fieldId} does not exist`);

    const { rows } = await this.pool.query(
      `SELECT id, field_id AS "fieldId", pest, count, observation,
            lat, lon, accuracy,
            recorded_at AS "recordedAt", received_at AS "receivedAt",
            photo IS NOT NULL AS "hasPhoto"
      FROM monitoring_records
      WHERE field_id = $1
      ORDER BY recorded_at DESC`,
      [fieldId],
    );
    return rows;
  }
}
