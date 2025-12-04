import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';

export type BibleVersionDocument = BibleVersion & Document;

@Schema()
export class BibleVersion {
  @Prop({ required: true })
  Abbreviation: string;

  @Prop()
  Publisher: string;

  @Prop()
  VersionDate: string;

  @Prop()
  IsCompressed: number;

  @Prop()
  IsProtected: number;

  @Prop()
  Guid: string;
}

export const BibleVersionSchema = SchemaFactory.createForClass(BibleVersion);

export type BookDocument = Book & Document;

@Schema()
export class Book {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'BibleVersion', required: true })
  bibleVersion: BibleVersion;

  @Prop({ required: true })
  ID: number; // Assuming ID or Name is available, JSON shows structure but not Book props in snippet. Will assume standard fields or infer from structure.
  // Looking at JSON: "Testaments": [{"Books": [...]}]
  // The snippet doesn't show Book properties other than "Chapters". I'll add a name/id field which might be needed, or just an index.
  // Actually, I'll stick to the structure. If the JSON has no keys for Book other than Chapters, I might need to generate them or just store the array index?
  // Let's assume there might be a Name or ID. The snippet is truncated. I'll add 'Name' as optional.
  
  @Prop()
  Name: string;

  @Prop()
  TestamentId: number; // 1 or 2
}

export const BookSchema = SchemaFactory.createForClass(Book);
BookSchema.index({ bibleVersion: 1, ID: 1 }, { unique: true });

export type ChapterDocument = Chapter & Document;

@Schema()
export class Chapter {
  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Book', required: true })
  book: Book;

  @Prop({ required: true })
  ID: number;

  @Prop([
    {
      ID: { type: Number },
      Text: { type: String },
    },
  ])
  Verses: { ID: number; Text: string }[];
}

export const ChapterSchema = SchemaFactory.createForClass(Chapter);
ChapterSchema.index({ book: 1, ID: 1 }, { unique: true });
