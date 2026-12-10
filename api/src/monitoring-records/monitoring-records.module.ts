import { Module } from '@nestjs/common';
import { MonitoringRecordsController } from './monitoring-records.controller.js';
import { MonitoringRecordsService } from './monitoring-records.service.js';

@Module({
  controllers: [MonitoringRecordsController],
  providers: [MonitoringRecordsService],
})
export class MonitoringRecordsModule {}
