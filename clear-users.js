require('dotenv').config();
const mongoose = require('mongoose');

async function clearUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected');

    const db = mongoose.connection.db;
    const collection = db.collection('users');

    // Count existing users
    const count = await collection.countDocuments();
    console.log(`\n📊 Found ${count} users in the database`);

    if (count > 0) {
      // Show existing users (without passwords)
      const users = await collection.find({}, { projection: { username: 1, _id: 1 } }).toArray();
      console.log('\n👥 Existing users:');
      users.forEach(user => {
        console.log(`  - ${user.username} (ID: ${user._id})`);
      });

      // Delete all users
      const result = await collection.deleteMany({});
      console.log(`\n🗑️  Deleted ${result.deletedCount} users`);
    } else {
      console.log('\n✅ No users to delete');
    }

    // Recreate indexes properly
    console.log('\n🔧 Recreating indexes...');
    await collection.dropIndexes();
    await collection.createIndex({ username: 1 }, { unique: true });
    console.log('✅ Created username index');

    console.log('\n✅ Database is clean and ready for fresh registrations!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

clearUsers();
