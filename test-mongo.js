const mongoose = require('mongoose');
const uri = "mongodb+srv://cinqspartacus_db_user:N16UK4n0ZGzoCTij@clustermaranatha.t7idcrr.mongodb.net/";
console.log("Attempting to connect to MongoDB...");
mongoose.connect(uri)
  .then(() => { console.log("Connected successfully!"); process.exit(0); })
  .catch(err => { console.error("Connection failed:", err); process.exit(1); });
