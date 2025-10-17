// // testConnection.js
// const { sql, config } = require('./dbconfig');

// async function testConnection() {
//   try {
//     console.log('🔄 Connecting to MS SQL Server...');
//     let pool = await sql.connect(config);
//     console.log('✅ Connection successful!');

//     const result = await pool.request().query('SELECT name FROM sys.databases');
//     console.log('📚 Databases on this server:');
//     result.recordset.forEach(db => console.log`(- ${db.name})`);

//     await pool.close();
//   } catch (err) {
//     console.error('❌ Connection failed:', err);
//   }
// }

// testConnection();



// testConnection.js
const { sql, sqlConfig, MongoClient, mongoConfig } = require('../backend/dbconfig');

async function testConnections() {
  // ===== SQL Server Test =====
  try {
    console.log('🔄 Connecting to MS SQL Server...');
    const pool = await sql.connect(sqlConfig);
    console.log('✅ SQL Server connection successful!');

    const result = await pool.request().query('SELECT name FROM sys.databases');
    console.log('📚 Databases on this server:');
    result.recordset.forEach(db => console.log(`- ${db.name}`));

    await pool.close();
    console.log('🔒 SQL Server connection closed.');
  } catch (err) {
    console.error('❌ SQL Server connection failed:', err.message);
  }

  // ===== MongoDB Test =====
  try {
    console.log('\n🔄 Connecting to MongoDB...');
    const mongoClient = new MongoClient(mongoConfig.url);
    await mongoClient.connect();

    const db = mongoClient.db(mongoConfig.database);
    const collections = await db.listCollections().toArray();
    console.log('✅ MongoDB connection successful!');
    console.log('📚 Collections in MongoDB:', collections.map(c => c.name));

    await mongoClient.close();
    console.log('🔒 MongoDB connection closed.');
  } catch (err) {
    console.error('❌ MongoDB connection failed:', err.message);
  }
}

// Run the test
testConnections();
