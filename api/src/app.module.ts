import { Module } from '@nestjs/common';
import { DatabaseModule } from './db/database.module.js';
import { FieldsModule } from './fields/fields.module.js';

@Module({
  imports: [DatabaseModule, FieldsModule],
})
export class AppModule {}
