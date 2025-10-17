// const sql = require('mssql');
// const { MongoClient } = require('mongodb');
// require('dotenv').config(); // Load .env at the top

// // ===================
// // SQL Server Config
// // ===================
// const sqlConfig = {
//   user: process.env.SQL_USER,
//   password: process.env.SQL_PASSWORD,
//   server: process.env.SQL_SERVER,
//   port: parseInt(process.env.SQL_PORT, 10),
//   database: process.env.SQL_DATABASE,
//   options: {
//     encrypt: false,
//     trustServerCertificate: true
//   },
//   connectionTimeout: 30000,
//   requestTimeout: 30000
// };

// // ===================
// // MongoDB Config
// // ===================
// const mongoConfig = {
//   url: 'mongodb://localhost:27017',
//   database: 'ERPData10'
// };

// // ===================
// // Initialize MongoDB client once
// // ===================
// const mongoClient = new MongoClient(mongoConfig.url);
// let mongoDb;

// async function connectMongo() {
//   if (!mongoDb) {
//     await mongoClient.connect();
//     mongoDb = mongoClient.db(mongoConfig.database);
//     console.log('✅ Connected to MongoDB');
//   }
//   return mongoDb;
// }

// // ===================
// // Generic migration function
// // ===================
// async function migrateTableToMongo(tableName) {
//   let sqlPool;

//   try {
//     console.log(`\n🚀 Starting migration for table: ${tableName}`);

//     // 1️⃣ Connect to SQL Server
//     sqlPool = await sql.connect(sqlConfig);

//     // 2️⃣ Get column names dynamically
//     const columnQuery = `
//       SELECT COLUMN_NAME
//       FROM INFORMATION_SCHEMA.COLUMNS
//       WHERE TABLE_NAME = '${tableName}'
//       ORDER BY ORDINAL_POSITION
//     `;
//     const columnResult = await sqlPool.request().query(columnQuery);
//     if (columnResult.recordset.length === 0) {
//       console.log(`❌ No columns found for table ${tableName}`);
//       return;
//     }
//     const columns = columnResult.recordset.map(col => col.COLUMN_NAME);
//     console.log(`🧱 Columns for ${tableName}: ${columns.join(', ')}`);

//     // 3️⃣ Fetch all data from the table
//     const dataQuery = `SELECT * FROM ${tableName}`;
//     const dataResult = await sqlPool.request().query(dataQuery);
//     if (dataResult.recordset.length === 0) {
//       console.log(`❌ No data found in table ${tableName}`);
//       return;
//     }
//     console.log(`📥 Fetched ${dataResult.recordset.length} rows from ${tableName}`);

//     // 4️⃣ Prepare documents for MongoDB
//     const documents = dataResult.recordset.map(row => {
//       const doc = {};
//       columns.forEach(col => doc[col] = row[col]);
//       doc.migratedAt = new Date();
//       doc.source = `SQL Server ERPData10 → ${tableName}`;
//       return doc;
//     });

//     // 5️⃣ Insert into MongoDB (keep connection open)
//     const db = await connectMongo();
//     const collection = db.collection(tableName);

//     // Optional: clear old data
//     await collection.deleteMany({});
//     console.log(`🧹 Cleared old data from MongoDB collection: ${tableName}`);

//     const insertResult = await collection.insertMany(documents);
//     console.log(`🎉 Inserted ${insertResult.insertedCount} documents into ${tableName} collection.`);

//   } catch (err) {
//     console.error(`❌ Migration failed for table ${tableName}:`, err);
//   } finally {
//     if (sqlPool) await sqlPool.close();
//     console.log(`🔒 SQL Server connection closed for table: ${tableName}`);
//     // ❌ MongoDB connection NOT closed here
//   }
// }

// // ===================
// // Migrate multiple tables
// // ===================
// async function migrateAllTables() {
//   const tables = ['AgentMaster', 'ItemMaster', 'SalesRateChart', ];
//   for (const table of tables) {
//     await migrateTableToMongo(table);
//   }
//   console.log('\n✅ All tables migrated successfully!');
// }

// // Run migration
// migrateAllTables();








const sql = require('mssql');
const { MongoClient } = require('mongodb');
require('dotenv').config(); // Load .env at the top

// ===================
// SQL Server Config
// ===================
const sqlConfig = {
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  server: process.env.SQL_SERVER,
  port: parseInt(process.env.SQL_PORT, 10),
  database: process.env.SQL_DATABASE,
  options: {
    encrypt: false,
    trustServerCertificate: true
  },
  connectionTimeout: 30000,
  requestTimeout: 30000
};

// ===================
// MongoDB Config
// ===================
const mongoConfig = {
  url: 'mongodb://localhost:27017',
  database: 'ERPData10'
};

// ===================
// Initialize MongoDB client once
// ===================
const mongoClient = new MongoClient(mongoConfig.url);
let mongoDb;

async function connectMongo() {
  if (!mongoDb) {
    await mongoClient.connect();
    mongoDb = mongoClient.db(mongoConfig.database);
    console.log('✅ Connected to MongoDB');
  }
  return mongoDb;
}

// ===================
// Generic migration function
// ===================
async function migrateTableToMongo(tableName) {
  let sqlPool;

  try {
    console.log(`\n🚀 Starting migration for table: ${tableName}`);

    // 1️⃣ Connect to SQL Server
    sqlPool = await sql.connect(sqlConfig);

    // 2️⃣ Get column names dynamically
    const columnQuery = `
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = '${tableName}'
      ORDER BY ORDINAL_POSITION
    `;
    const columnResult = await sqlPool.request().query(columnQuery);
    if (columnResult.recordset.length === 0) {
      console.log(`❌ No columns found for table ${tableName}`);
      return;
    }
    const columns = columnResult.recordset.map(col => col.COLUMN_NAME);
    console.log(`🧱 Columns for ${tableName}: ${columns.join(', ')}`);

    // 3️⃣ Fetch all data from the table
    const dataQuery = `SELECT * FROM ${tableName}`;
    const dataResult = await sqlPool.request().query(dataQuery);
    if (dataResult.recordset.length === 0) {
      console.log(`❌ No data found in table ${tableName}`);
      return;
    }
    console.log(`📥 Fetched ${dataResult.recordset.length} rows from ${tableName}`);

    // 4️⃣ Prepare documents for MongoDB
    const documents = dataResult.recordset.map(row => {
      const doc = {};
      columns.forEach(col => doc[col] = row[col]);
      doc.migratedAt = new Date();
      doc.source = `SQL Server ERPData10 → ${tableName}`;
      return doc;
    });

    // 5️⃣ Insert into MongoDB (keep connection open)
    const db = await connectMongo();
    const collection = db.collection(tableName);

    // Optional: clear old data
    await collection.deleteMany({});
    console.log(`🧹 Cleared old data from MongoDB collection: ${tableName}`);

    const insertResult = await collection.insertMany(documents);
    console.log(`🎉 Inserted ${insertResult.insertedCount} documents into ${tableName} collection.`);

  } catch (err) {
    console.error(`❌ Migration failed for table ${tableName}:`, err);
  } finally {
    if (sqlPool) await sqlPool.close();
    console.log(`🔒 SQL Server connection closed for table: ${tableName}`);
    // ❌ MongoDB connection NOT closed here
  }
}

// ===================
// Migrate multiple tables
// ===================
async function migrateAllTables() {
  const tables = [
    'AgentMaster',
    'ItemMaster',
    'SalesRateChart',
    'SalesRouteMaster',  // ✅ Added
    'SalesMaster'        // ✅ Added
  ];

  for (const table of tables) {
    await migrateTableToMongo(table);
  }
  console.log('\n✅ All tables migrated successfully!');
}

// Run migration
migrateAllTables();
