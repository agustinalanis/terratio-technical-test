import { Module } from '@nestjs/common';
import { DatabaseModule } from './db/database.module.js';
import { FieldsModule } from './fields/fields.module.js';
import { MonitoringRecordsModule } from './monitoring-records/monitoring-records.module.js';

@Module({
  imports: [DatabaseModule, FieldsModule, MonitoringRecordsModule],
})
export class AppModule {}
