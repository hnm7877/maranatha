const fs = require('fs');

try {
  const rawData = fs.readFileSync('src/bible-fr.json', 'utf-8');
  let cleanData = rawData;
  // Strip BOM if present
  if (cleanData.charCodeAt(0) === 0xFEFF) {
    cleanData = cleanData.slice(1);
  }
  const firstBrace = cleanData.indexOf('{');
  if (firstBrace > 0) {
    cleanData = cleanData.substring(firstBrace);
  }

  const data = JSON.parse(cleanData);
  let bookCount = 0;
  const bookNames = [];

  if (data.Testaments) {
    data.Testaments.forEach(t => {
      if (t.Books) {
        t.Books.forEach((b, index) => {
          bookCount++;
          const name = b.Name || b.Text || `Unknown-${index}`;
          bookNames.push(name);
        });
      }
    });
  }

  console.log(`Total Books in JSON: ${bookCount}`);
  fs.writeFileSync('json-books.txt', bookNames.join('\n'));
  console.log('Testaments:', data.Testaments.length);

} catch (e) {
  console.error(e.message);
}
