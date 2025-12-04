const fs = require('fs');
try {
  const raw = fs.readFileSync('src/bible-fr.json', 'utf-8');
  const data = JSON.parse(raw);
  console.log('JSON is valid.');
  console.log('Keys:', Object.keys(data));
  if (data.Testaments) {
    console.log('Testaments count:', data.Testaments.length);
  }
} catch (e) {
  console.error('JSON Error:', e.message);
}
