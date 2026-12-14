import { Transform, type TransformFnParams } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsISO8601,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  Min,
  ValidateIf,
} from 'class-validator';

export const PESTS = ['Chinche', 'Isoca', 'Trips', 'Arañuela', 'Pulgón'];

// Multipart manda texto: un campo vacío queda undefined en vez de 0
const toNumber = ({ value }: TransformFnParams) =>
  value === undefined || value === '' ? undefined : Number(value);

// Los 3 deben estar presentes o ninguno
const hasLocation = (dto: CreateMonitoringRecordDto) =>
  dto.lat !== undefined || dto.lon !== undefined || dto.accuracy !== undefined;

export class CreateMonitoringRecordDto {
  @IsUUID()
  id: string;

  @Transform(toNumber)
  @IsInt()
  fieldId: number;

  @IsIn(PESTS)
  pest: string;

  @Transform(toNumber)
  @IsInt()
  @Min(0)
  @Max(50)
  count: number;

  @IsOptional()
  @IsString()
  observation?: string;

  @ValidateIf(hasLocation)
  @Transform(toNumber)
  @IsNumber()
  @Min(-90)
  @Max(90)
  lat?: number;

  @ValidateIf(hasLocation)
  @Transform(toNumber)
  @IsNumber()
  @Min(-180)
  @Max(180)
  lon?: number;

  @ValidateIf(hasLocation)
  @Transform(toNumber)
  @IsNumber()
  @Min(0)
  accuracy?: number;

  @IsISO8601({ strict: true }) // Valida que exista la fecha en el calendario
  recordedAt: string;
}
