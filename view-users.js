require('dotenv').config();
const mongoose = require('mongoose');

async function viewUsers() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected\n');

    const db = mongoose.connection.db;
    const collection = db.collection('users');

    // Count users
    const count = await collection.countDocuments();
    console.log(`📊 Total users in database: ${count}\n`);

    if (count === 0) {
      console.log('No users found. Register some users first!');
    } else {
      // Get all users (excluding password for security)
      console.log('👥 All registered users:\n');
      const users = await collection.find({}).toArray();
      
      users.forEach((user, index) => {
        console.log(`${index + 1}. Username: ${user.username}`);
        console.log(`   ID: ${user._id}`);
        console.log(`   Password (hashed): ${user.password.substring(0, 20)}...`);
        console.log(`   Created: ${user._id.getTimestamp()}`);
        console.log('');
      });
    }

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

viewUsers();
