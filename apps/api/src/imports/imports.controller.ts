import {
  Controller,
  Delete,
  Get,
  Param,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { CurrentUser, JwtAuthGuard, type RequestUser } from '../auth/jwt-auth.guard';
import { ImportsService, type UploadedCv } from './imports.service';

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

@ApiTags('imports')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('imports')
export class ImportsController {
  constructor(private readonly imports: ImportsService) {}

  @Get() list(@CurrentUser() user: RequestUser) {
    return this.imports.list(user.id);
  }

  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 } }))
  @Post()
  upload(@CurrentUser() user: RequestUser, @UploadedFile() file: UploadedCv | undefined) {
    return this.imports.create(user.id, file);
  }

  @Delete(':id') remove(@CurrentUser() user: RequestUser, @Param('id') id: string) {
    return this.imports.remove(user.id, id);
  }
}
