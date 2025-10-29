require('dotenv').config();
const mongoose = require('mongoose');

async function viewEverything() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected\n');

    const db = mongoose.connection.db;
    const admin = db.admin();

    // List all databases
    console.log('=' .repeat(60));
    console.log('📚 ALL DATABASES:');
    console.log('='.repeat(60));
    const dbs = await admin.listDatabases();
    dbs.databases.forEach(database => {
      console.log(`\n📁 ${database.name} (${(database.sizeOnDisk / 1024 / 1024).toFixed(2)} MB)`);
    });

    // List all collections in current database (MovieDb)
    console.log('\n\n' + '='.repeat(60));
    console.log('📦 COLLECTIONS IN MovieDb DATABASE:');
    console.log('='.repeat(60));
    const collections = await db.listCollections().toArray();
    
    for (const coll of collections) {
      const collection = db.collection(coll.name);
      const count = await collection.countDocuments();
      console.log(`\n📋 Collection: ${coll.name} (${count} documents)`);
      
      if (count > 0) {
        const docs = await collection.find({}).limit(10).toArray();
        console.log(`\n   Documents:`);
        docs.forEach((doc, i) => {
          console.log(`\n   ${i + 1}.`, JSON.stringify(doc, null, 2).split('\n').join('\n   '));
        });
        
        if (count > 10) {
          console.log(`\n   ... and ${count - 10} more documents`);
        }
      }
    }

    // Specifically show users collection with readable format
    console.log('\n\n' + '='.repeat(60));
    console.log('👥 ALL USERS (FORMATTED):');
    console.log('='.repeat(60));
    const usersCollection = db.collection('users');
    const users = await usersCollection.find({}).toArray();
    
    if (users.length === 0) {
      console.log('\nNo users registered yet.');
    } else {
      users.forEach((user, index) => {
        console.log(`\n${index + 1}. USERNAME: ${user.username}`);
        console.log(`   ID: ${user._id}`);
        console.log(`   Password Hash: ${user.password}`);
        console.log(`   Created: ${user._id.getTimestamp()}`);
      });
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Complete database view finished!');
    console.log('='.repeat(60) + '\n');

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

viewEverything();
