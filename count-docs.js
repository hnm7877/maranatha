const mongoose = require('mongoose');
const uri = "mongodb+srv://cinqspartacus_db_user:N16UK4n0ZGzoCTij@clustermaranatha.t7idcrr.mongodb.net/bible?retryWrites=true&w=majority";

const versionSchema = new mongoose.Schema({}, { strict: false });
const bookSchema = new mongoose.Schema({}, { strict: false });
const chapterSchema = new mongoose.Schema({}, { strict: false });

const Version = mongoose.model('BibleVersion', versionSchema);
const Book = mongoose.model('Book', bookSchema);
const Chapter = mongoose.model('Chapter', chapterSchema);

async function run() {
  try {
    await mongoose.connect(uri);
    console.log('Connected to DB');
    const vCount = await Version.countDocuments();
    const bCount = await Book.countDocuments();
    const cCount = await Chapter.countDocuments();
    console.log(`Versions: ${vCount}`);
    console.log(`Books: ${bCount}`);
    console.log(`Chapters: ${cCount}`);
  } catch (e) {
    console.error(e);
  } finally {
    await mongoose.disconnect();
  }
}
run();
