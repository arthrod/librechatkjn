const { MongoClient } = require('mongodb');
require('dotenv').config();

async function testDatabaseConnection() {
  const mongoUri = process.env.MONGO_URI;
  
  if (!mongoUri) {
    console.error('❌ MONGO_URI not found in environment variables');
    console.log('Please update your .env file with a valid MongoDB connection string');
    return false;
  }

  console.log('🔍 Testing MongoDB connection...');
  console.log(`📍 URI: ${mongoUri.replace(/\/\/.*@/, '//***:***@')}`);

  try {
    const client = new MongoClient(mongoUri);
    await client.connect();
    
    // Test database access
    const db = client.db('LibreChat');
    await db.admin().ping();
    
    console.log('✅ MongoDB connection successful!');
    console.log(`📊 Connected to database: ${db.databaseName}`);
    
    // List collections (if any)
    const collections = await db.listCollections().toArray();
    console.log(`📁 Collections found: ${collections.length}`);
    
    await client.close();
    return true;
    
  } catch (error) {
    console.error('❌ MongoDB connection failed:');
    console.error(error.message);
    
    if (error.message.includes('ECONNREFUSED')) {
      console.log('\n💡 Suggestions:');
      console.log('- Check if MongoDB is running locally');
      console.log('- Verify the connection string in .env');
      console.log('- Consider using MongoDB Atlas for cloud hosting');
    }
    
    return false;
  }
}

// Run the test
testDatabaseConnection()
  .then(success => {
    process.exit(success ? 0 : 1);
  })
  .catch(error => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });
