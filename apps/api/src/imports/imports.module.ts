import { Module } from '@nestjs/common';
import { CvExtractor } from './cv-extractor.service';
import { ImportsController } from './imports.controller';
import { ImportsService } from './imports.service';

@Module({
  controllers: [ImportsController],
  providers: [ImportsService, CvExtractor],
})
export class ImportsModule {}
