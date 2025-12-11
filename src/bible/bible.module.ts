import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BibleController } from './bible.controller';
import { BibleService } from './bible.service';
import {
  BibleVersion,
  BibleVersionSchema,
  Book,
  BookSchema,
  Chapter,
  ChapterSchema,
} from './schemas/bible.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: BibleVersion.name, schema: BibleVersionSchema },
      { name: Book.name, schema: BookSchema },
      { name: Chapter.name, schema: ChapterSchema },
    ]),
  ],
  controllers: [BibleController],
  providers: [BibleService],
  exports: [BibleService],
})
export class BibleModule {}
