const { MongoMemoryServer } = require('mongodb-memory-server');

async function startMockMongoDB() {
  console.log('🚀 Starting MongoDB Memory Server...');
  
  try {
    const mongod = new MongoMemoryServer({
      instance: {
        port: 27017,
        dbName: 'LibreChat'
      }
    });
    
    await mongod.start();
    const uri = mongod.getUri();
    
    console.log('✅ MongoDB Memory Server started successfully!');
    console.log(`📍 URI: ${uri}`);
    console.log('🔄 This server will run until you stop it with Ctrl+C');
    
    // Keep the server running
    process.on('SIGINT', async () => {
      console.log('\n🛑 Shutting down MongoDB Memory Server...');
      await mongod.stop();
      console.log('✅ MongoDB Memory Server stopped');
      process.exit(0);
    });
    
    // Keep the process alive
    await new Promise(() => {});
    
  } catch (error) {
    console.error('❌ Failed to start MongoDB Memory Server:', error);
    process.exit(1);
  }
}

startMockMongoDB();