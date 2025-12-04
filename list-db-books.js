const mongoose = require('mongoose');
const uri = "mongodb+srv://cinqspartacus_db_user:N16UK4n0ZGzoCTij@clustermaranatha.t7idcrr.mongodb.net/bible?retryWrites=true&w=majority";

const bookSchema = new mongoose.Schema({ Name: String }, { strict: false });
const Book = mongoose.model('Book', bookSchema);

async function run() {
  try {
    await mongoose.connect(uri);
    const books = await Book.find({}, 'Name').sort({ ID: 1 });
    console.log(`Total Books in DB: ${books.length}`);
    const fs = require('fs');
    fs.writeFileSync('db-books.txt', books.map(b => b.Name).join('\n'));
  } catch (e) {
    console.error(e);
  } finally {
    await mongoose.disconnect();
  }
}
run();
