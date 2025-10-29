require('dotenv').config();
const mongoose = require('mongoose');

async function deleteUser(username) {
  if (!username) {
    console.error('Usage: node delete-user.js <username>');
    process.exit(1);
  }

  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected');

    const db = mongoose.connection.db;
    const collection = db.collection('users');

    const result = await collection.deleteOne({ username });
    if (result.deletedCount === 0) {
      console.log(`⚠️  No user found with username: ${username}`);
    } else {
      console.log(`🗑️  Deleted user: ${username}`);
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
}

deleteUser(process.argv[2]);
