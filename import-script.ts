import { NestFactory } from '@nestjs/core';
import { AppModule } from './src/app.module';
import { BibleService } from './src/bible/bible.service';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const bibleService = app.get(BibleService);

  const filePath = process.argv[2];
  if (!filePath) {
    console.error('Please provide the path to the JSON file.');
    process.exit(1);
  }

  const absolutePath = path.resolve(filePath);
  if (!fs.existsSync(absolutePath)) {
    console.error(`File not found: ${absolutePath}`);
    process.exit(1);
  }

  console.log(`Reading file: ${absolutePath}`);
  let rawData = fs.readFileSync(absolutePath, 'utf-8');
  // Strip BOM if present
  if (rawData.charCodeAt(0) === 0xFEFF) {
    rawData = rawData.slice(1);
  }
  // Also try to find the first '{' in case of other garbage
  const firstBrace = rawData.indexOf('{');
  if (firstBrace > 0) {
    rawData = rawData.substring(firstBrace);
  }

  const jsonData = JSON.parse(rawData);

  console.log('Starting import...');
  try {
    // Clear existing data
    await bibleService.clearDatabase();
    const result = await bibleService.importBible(jsonData);
    console.log('Import completed successfully:', result);
  } catch (error) {
    console.error('Import failed:', error);
  } finally {
    await app.close();
  }
}

bootstrap();
