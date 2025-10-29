require('dotenv').config();
const mongoose = require('mongoose');

console.log('Testing MongoDB connection...');
console.log('MONGO_URI:', process.env.MONGO_URI);

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ MongoDB connected successfully!');
    
    // Try to list databases
    const admin = mongoose.connection.db.admin();
    const dbs = await admin.listDatabases();
    console.log('📚 Available databases:', dbs.databases.map(db => db.name));
    
    // Try a simple operation
    const testCollection = mongoose.connection.db.collection('test');
    await testCollection.insertOne({ test: 'connection', timestamp: new Date() });
    console.log('✅ Successfully inserted test document!');
    
    const doc = await testCollection.findOne({ test: 'connection' });
    console.log('✅ Successfully retrieved document:', doc);
    
    await testCollection.deleteOne({ test: 'connection' });
    console.log('✅ Successfully deleted test document!');
    
    console.log('\n🎉 All operations successful! Your MongoDB connection is working properly.');
    process.exit(0);
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    console.error('\nPossible issues:');
    console.error('1. IP address not whitelisted in MongoDB Atlas');
    console.error('2. Incorrect username or password');
    console.error('3. Network/firewall blocking the connection');
    process.exit(1);
  });
