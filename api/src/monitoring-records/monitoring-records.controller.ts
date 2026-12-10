import {
  Body,
  Controller,
  FileTypeValidator,
  HttpStatus,
  ParseFilePipe,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
  Get,
  Param,
  ParseIntPipe,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import type { Response } from 'express';
import { CreateMonitoringRecordDto } from './create-monitoring-record.dto.js';
import {
  MonitoringRecordsService,
  type Photo,
} from './monitoring-records.service.js';

@Controller()
export class MonitoringRecordsController {
  constructor(
    private readonly monitoringRecordsService: MonitoringRecordsService,
  ) {}

  @Post('monitoring-records')
  @UseInterceptors(
    // Intercepta la foto
    FileInterceptor('photo', { limits: { fileSize: 10 * 1024 * 1024 } }),
  )
  async create(
    @Body() dto: CreateMonitoringRecordDto,
    @UploadedFile(
      new ParseFilePipe({
        fileIsRequired: false,
        validators: [new FileTypeValidator({ fileType: /^image\// })],
      }),
    )
    photo: Photo | undefined,
    @Res({ passthrough: true }) res: Response, // Inyecta el objeto de respuesta de Express
  ) {
    const created = await this.monitoringRecordsService.create(dto, photo);
    res.status(created ? HttpStatus.CREATED : HttpStatus.OK);
  }

  @Get('fields/:id/monitoring-records')
  findByField(@Param('id', ParseIntPipe) id: number) {
    return this.monitoringRecordsService.findByField(id);
  }
}
