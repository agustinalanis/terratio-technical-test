import { Controller, Get } from '@nestjs/common';
import { FieldsService } from './fields.service.js';

@Controller('fields')
export class FieldsController {
  constructor(private readonly fieldsService: FieldsService) {}

  @Get()
  findAll() {
    return this.fieldsService.findAll();
  }
}
