// const sql = require('mssql');
// const { MongoClient, ObjectId } = require('mongodb');
// require('dotenv').config();

// // ===================
// // SQL Server Config
// // ===================
// const sqlConfig = {
//   user: process.env.SQL_USER,
//   password: process.env.SQL_PASSWORD,
//   server: process.env.SQL_SERVER,
//   port: parseInt(process.env.SQL_PORT),
//   database: process.env.SQL_DB,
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
//   url: process.env.MONGO_URI,
//   database: process.env.MONGO_DB
// };

// // ===================
// // Generic migration function
// // ===================
// async function migrateTableToMongo(tableName) {
//   let sqlPool;
//   let mongoClient;

//   try {
//     console.log(`🚀 Migrating table: ${tableName}`);

//     sqlPool = await sql.connect(sqlConfig);

//     const columnQuery = `                                             
//       SELECT COLUMN_NAME
//       FROM INFORMATION_SCHEMA.COLUMNS
//       WHERE TABLE_NAME = '${tableName}'
//       ORDER BY ORDINAL_POSITION
//     `;
//     const columnResult = await sqlPool.request().query(columnQuery);
//     const columns = columnResult.recordset.map(col => col.COLUMN_NAME);

//     const dataResult = await sqlPool.request().query(`SELECT * FROM ${tableName}`);
//     const documents = dataResult.recordset.map(row => {
//       const doc = {};
//       columns.forEach(col => doc[col] = row[col]);
//       doc.migratedAt = new Date();
//       return doc;
//     });

//     mongoClient = new MongoClient(mongoConfig.url);
//     await mongoClient.connect();
//     const db = mongoClient.db(mongoConfig.database);
//     const collection = db.collection(tableName);

//     await collection.deleteMany({});
//     await collection.insertMany(documents);

//     console.log(`🎉 Migration completed for table: ${tableName}`);
//     return { success: true, count: documents.length };
//   } catch (err) {
//     console.error(`❌ Migration failed for table ${tableName}:`, err);
//     return { success: false, error: err.message };
//   } finally {
//     if (sqlPool) await sqlPool.close();
//     if (mongoClient) await mongoClient.close();
//   }
// }

// // ===================
// // Express Controller Functions
// // ===================
// async function getAll(req, res) {
//   const tableName = req.params.table;
//   let mongoClient;

//   try {
//     mongoClient = new MongoClient(mongoConfig.url);
//     await mongoClient.connect();
//     const db = mongoClient.db(mongoConfig.database);
//     const collection = db.collection(tableName);

//     const data = await collection.find({}).toArray();
//     res.json(data);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   } finally {
//     if (mongoClient) await mongoClient.close();
//   }
// }

// async function getById(req, res) {
//   const tableName = req.params.table;
//   const id = req.params.id;
//   let mongoClient;

//   try {
//     mongoClient = new MongoClient(mongoConfig.url);
//     await mongoClient.connect();
//     const db = mongoClient.db(mongoConfig.database);
//     const collection = db.collection(tableName);

//     const data = await collection.findOne({ _id: new ObjectId(id) });
//     if (!data) return res.status(404).json({ message: 'Not found' });

//     res.json(data);
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   } finally {
//     if (mongoClient) await mongoClient.close();
//   }
// }

// module.exports = { migrateTableToMongo, getAll, getById };






const { sql, sqlConfig, MongoClient, mongoConfig } = require('../backend/dbconfig');
const { ObjectId } = require('mongodb');

// Generic migration function
async function migrateTableToMongo(tableName) {
  let sqlPool;
  let mongoClient;

  try {
    console.log(`🚀 Migrating table: ${tableName}`);

    sqlPool = await sql.connect(sqlConfig);

    // Get columns dynamically
    const columnQuery = `
      SELECT COLUMN_NAME
      FROM INFORMATION_SCHEMA.COLUMNS
      WHERE TABLE_NAME = '${tableName}'
      ORDER BY ORDINAL_POSITION
    `;
    const columnResult = await sqlPool.request().query(columnQuery);
    const columns = columnResult.recordset.map(col => col.COLUMN_NAME);

    // Get all rows
    const dataResult = await sqlPool.request().query(`SELECT * FROM ${tableName}`);
    const documents = dataResult.recordset.map(row => {
      const doc = {};
      columns.forEach(col => (doc[col] = row[col]));
      doc.migratedAt = new Date();
      return doc;
    });

    // Connect to MongoDB
    mongoClient = new MongoClient(mongoConfig.url);
    await mongoClient.connect();
    const db = mongoClient.db(mongoConfig.database);
    const collection = db.collection(tableName);

    // Replace existing data
    await collection.deleteMany({});
    await collection.insertMany(documents);

    console.log(`🎉 Migration completed for table: ${tableName}`);
    return { success: true, count: documents.length };
  } catch (err) {
    console.error(`❌ Migration failed for table ${tableName}:`, err);
    return { success: false, error: err.message };
  } finally {
    if (sqlPool) await sqlPool.close();
    if (mongoClient) await mongoClient.close();
  }
}

// Express Controller Functions
async function getAll(req, res) {
  const tableName = req.params.table;
  let mongoClient;

  try {
    mongoClient = new MongoClient(mongoConfig.url);
    await mongoClient.connect();
    const db = mongoClient.db(mongoConfig.database);
    const collection = db.collection(tableName);

    const data = await collection.find({}).toArray();
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (mongoClient) await mongoClient.close();
  }
}

async function getById(req, res) {
  const tableName = req.params.table;
  const id = req.params.id;
  let mongoClient;

  try {
    mongoClient = new MongoClient(mongoConfig.url);
    await mongoClient.connect();
    const db = mongoClient.db(mongoConfig.database);
    const collection = db.collection(tableName);

    const data = await collection.findOne({ _id: new ObjectId(id) });
    if (!data) return res.status(404).json({ message: 'Not found' });

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  } finally {
    if (mongoClient) await mongoClient.close();
  }
}

module.exports = { migrateTableToMongo, getAll, getById };
