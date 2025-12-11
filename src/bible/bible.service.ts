import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  BibleVersion,
  BibleVersionDocument,
  Book,
  BookDocument,
  Chapter,
  ChapterDocument,
} from './schemas/bible.schema';

@Injectable()
export class BibleService {
  private readonly bookNames = [
    'Genèse',
    'Exode',
    'Lévitique',
    'Nombres',
    'Deutéronome',
    'Josué',
    'Juges',
    'Ruth',
    '1 Samuel',
    '2 Samuel',
    '1 Rois',
    '2 Rois',
    '1 Chroniques',
    '2 Chroniques',
    'Esdras',
    'Néhémie',
    'Esther',
    'Job',
    'Psaumes',
    'Proverbes',
    'Ecclésiaste',
    'Cantique des Cantiques',
    'Ésaïe',
    'Jérémie',
    'Lamentations',
    'Ézéchiel',
    'Daniel',
    'Osée',
    'Joël',
    'Amos',
    'Abdias',
    'Jonas',
    'Michée',
    'Nahum',
    'Habacuc',
    'Sophonie',
    'Aggée',
    'Zacharie',
    'Malachie',
    'Matthieu',
    'Marc',
    'Luc',
    'Jean',
    'Actes',
    'Romains',
    '1 Corinthiens',
    '2 Corinthiens',
    'Galates',
    'Éphésiens',
    'Philippiens',
    'Colossiens',
    '1 Thessaloniciens',
    '2 Thessaloniciens',
    '1 Timothée',
    '2 Timothée',
    'Tite',
    'Philémon',
    'Hébreux',
    'Jacques',
    '1 Pierre',
    '2 Pierre',
    '1 Jean',
    '2 Jean',
    '3 Jean',
    'Jude',
    'Apocalypse',
  ];

  constructor(
    @InjectModel(BibleVersion.name)
    private bibleVersionModel: Model<BibleVersionDocument>,
    @InjectModel(Book.name) private bookModel: Model<BookDocument>,
    @InjectModel(Chapter.name) private chapterModel: Model<ChapterDocument>,
  ) {}

  async clearDatabase() {
    await this.bibleVersionModel.deleteMany({});
    await this.bookModel.deleteMany({});
    await this.chapterModel.deleteMany({});
  }

  async importBible(data: any): Promise<any> {
    // 1. Create Bible Version
    const versionData = {
      Abbreviation: data.Abbreviation,
      Publisher: data.Publisher,
      VersionDate: data.VersionDate,
      IsCompressed: data.IsCompressed,
      IsProtected: data.IsProtected,
      Guid: data.Guid,
    };

    const createdVersion = await this.bibleVersionModel.create(versionData);

    // 2. Iterate Testaments and Books
    let globalBookIndex = 0;
    if (data.Testaments) {
      for (let tIndex = 0; tIndex < data.Testaments.length; tIndex++) {
        const testament = data.Testaments[tIndex];
        if (testament.Books) {
          for (const bookData of testament.Books) {
            const bookName =
              bookData.Name ||
              this.bookNames[globalBookIndex] ||
              `Livre ${globalBookIndex + 1}`;
            globalBookIndex++;

            // Create Book
            const newBook = await this.bookModel.create({
              bibleVersion: createdVersion._id,
              ID: globalBookIndex, // Use global index to ensure uniqueness across testaments
              Name: bookName,
              TestamentId: tIndex + 1,
            });

            // Create Chapters
            if (bookData.Chapters) {
              const chaptersToInsert = bookData.Chapters.map(
                (chapterData, cIndex) => ({
                  book: newBook._id,
                  ID: chapterData.ID || cIndex + 1,
                  Verses: chapterData.Verses || [],
                }),
              );
              await this.chapterModel.insertMany(chaptersToInsert);
            }
          }
        }
      }
    }
    return { message: 'Import successful', versionId: createdVersion._id };
  }

  async findAllVersions(): Promise<BibleVersion[]> {
    return this.bibleVersionModel.find().exec();
  }

  async findBooks(versionId: string): Promise<Book[]> {
    return this.bookModel.find({ bibleVersion: versionId }).exec();
  }

  async findChapter(bookId: string, chapterId: number): Promise<Chapter> {
    return this.chapterModel.findOne({ book: bookId, ID: chapterId }).exec();
  }
}
