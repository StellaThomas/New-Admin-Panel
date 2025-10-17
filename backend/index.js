// const express = require('express');
// const migrationRoutes = require('../backend/routes');
// const { migrateTableToMongo } = require('../backend/controllers');
// require('dotenv').config();

// const app = express();
// app.use(express.json());

// // ===================
// // Migration route (trigger manually if needed)
// // ===================
// app.get('/migrate/:table', async (req, res) => {
//   const tableName = req.params.table;
//   const result = await migrateTableToMongo(tableName);
//   res.json(result);
// });

// // ===================
// // API Routes
// // ===================
// app.use('/api', migrationRoutes);

// const PORT = process.env.PORT || 5000;
// app.listen(PORT, () => {
//   console.log(`🚀 Server running on http://localhost:${PORT}`);
// });










// server.js
const express = require('express');
const migrationRoutes = require('../backend/routes'); // Your API routes
const { migrateTableToMongo } = require('../backend/controllers');
require('dotenv').config();

const app = express();
app.use(express.json());

// ===================
// Root route
// ===================
app.get('/', (req, res) => {
  res.send('🟢 Server is running. Use /api or /migrate/:table');
});

// ===================
// Migration route (trigger manually if needed)
// Example: GET /migrate/SalesRouteMaster
// ===================
app.get('/migrate/:table', async (req, res) => {
  const tableName = req.params.table;

  try {
    const result = await migrateTableToMongo(tableName);
    res.json({
      success: true,
      message: `Migration completed for table: ${tableName}`,
      details: result
    });
  } catch (err) {
    console.error(`❌ Migration failed for ${tableName}:`, err.message);
    res.status(500).json({
      success: false,
      message: `Migration failed for table: ${tableName}`,
      error: err.message
    });
  }
});

// ===================
// API Routes
// ===================
app.use('/api', migrationRoutes);

// ===================
// Start Server
// ===================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
