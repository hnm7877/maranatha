import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { BibleService } from './bible.service';
import { ApiTags, ApiOperation, ApiParam, ApiBody } from '@nestjs/swagger';

@ApiTags('bible')
@Controller('bible')
export class BibleController {
  constructor(private readonly bibleService: BibleService) {}

  @Post('import')
  @ApiOperation({ summary: 'Import Bible JSON data' })
  @ApiBody({ schema: { type: 'object', example: { Abbreviation: 'TEST', Testaments: [] } } })
  async import(@Body() data: any) {
    return this.bibleService.importBible(data);
  }

  @Get()
  @ApiOperation({ summary: 'Get all Bible versions' })
  async getVersions() {
    return this.bibleService.findAllVersions();
  }

  @Get(':versionId/books')
  @ApiOperation({ summary: 'Get books for a specific version' })
  @ApiParam({ name: 'versionId', description: 'The ID of the Bible version' })
  async getBooks(@Param('versionId') versionId: string) {
    return this.bibleService.findBooks(versionId);
  }

  @Get('books/:bookId/chapters/:chapterId')
  @ApiOperation({ summary: 'Get a specific chapter with verses' })
  @ApiParam({ name: 'bookId', description: 'The ID of the book' })
  @ApiParam({ name: 'chapterId', description: 'The chapter number' })
  async getChapter(
    @Param('bookId') bookId: string,
    @Param('chapterId') chapterId: number,
  ) {
    return this.bibleService.findChapter(bookId, chapterId);
  }
}
