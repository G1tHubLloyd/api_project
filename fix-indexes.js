require('dotenv').config();
const mongoose = require('mongoose');

async function fixIndexes() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected');

    const db = mongoose.connection.db;
    const collection = db.collection('users');

    console.log('\n📋 Current indexes:');
    const indexes = await collection.indexes();
    indexes.forEach(index => {
      console.log('-', JSON.stringify(index.key), '|', index.name);
    });

    // Drop the email index if it exists
    try {
      await collection.dropIndex('email_1');
      console.log('\n✅ Dropped email_1 index');
    } catch (err) {
      if (err.code === 27) {
        console.log('\n⚠️  email_1 index does not exist (already removed)');
      } else {
        throw err;
      }
    }

    console.log('\n📋 Indexes after cleanup:');
    const newIndexes = await collection.indexes();
    newIndexes.forEach(index => {
      console.log('-', JSON.stringify(index.key), '|', index.name);
    });

    console.log('\n✅ Done! You can now register users.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

fixIndexes();
