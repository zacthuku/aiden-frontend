// server.js
const express = require("express");
const cors = require("cors");
const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// In-memory mock database
let mockDB = {
  tables: [
    {
      name: "users",
      columns: [
        { name: "id", type: "INT", constraints: ["PRIMARY KEY"] },
        { name: "name", type: "VARCHAR(255)", constraints: [] },
      ],
      rows: [
        { id: 1, name: "Alice" },
        { id: 2, name: "Bob" },
      ],
    },
    {
      name: "products",
      columns: [
        { name: "id", type: "INT", constraints: ["PRIMARY KEY"] },
        { name: "title", type: "VARCHAR(255)", constraints: [] },
        { name: "price", type: "FLOAT", constraints: [] },
      ],
      rows: [
        { id: 1, title: "Laptop", price: 1200 },
        { id: 2, title: "Phone", price: 800 },
      ],
    },
  ],
};

// GET virtual database
app.get("/api/virtual-db", (req, res) => {
  res.json(mockDB);
});

// PUT update table rows
app.put("/api/virtual-db/:tableName", (req, res) => {
  const { tableName } = req.params;
  const { rows } = req.body;

  const tableIndex = mockDB.tables.findIndex((t) => t.name === tableName);
  if (tableIndex === -1) return res.status(404).json({ error: "Table not found" });

  mockDB.tables[tableIndex].rows = rows;
  res.json({ message: `Table ${tableName} updated successfully.` });
});

app.listen(port, () => {
  console.log(`Mock backend running at http://localhost:${port}`);
});
