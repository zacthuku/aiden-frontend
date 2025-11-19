import React, { useState, useEffect } from "react";
import Terminal from "./Terminal";
import { ChevronDownIcon } from "@heroicons/react/24/solid";

export default function DatabaseTab() {
  const [db, setDb] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableRows, setTableRows] = useState([]);
  const [editorMode, setEditorMode] = useState("grid");
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [terminalOutput, setTerminalOutput] = useState(
    "Aiden Terminal Ready.\nType 'help' to view commands.\n"
  );

  const [confirmDelete, setConfirmDelete] = useState(null);
  const [columnDropdown, setColumnDropdown] = useState(null);
  const [editingColumn, setEditingColumn] = useState(null);
  const [tempColumnName, setTempColumnName] = useState("");

  const pushToTerminal = (msg) => {
    setTerminalOutput((prev) => prev + `\n${msg}`);
  };

  // Automatically fetch DB on mount
  useEffect(() => {
    fetchDatabase();
  }, []);

  const fetchDatabase = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/virtual-db");
      const data = await res.json();
      setDb(data);
      pushToTerminal("Database Loaded.");
    } catch {
      pushToTerminal("Error loading database.");
    }
  };

  const selectTable = (table) => {
    setSelectedTable(table);
    setTableRows([...table.rows]);
    setSaveSuccess(false);
    pushToTerminal(`Opened table: ${table.name}`);
  };
  const handleCommand = (cmd) => {
  const lower = cmd.toLowerCase().trim();

  if (lower === "help") return "Commands: help, clear, tables, describe, select";
  if (lower === "clear") return setTerminalOutput("Aiden Terminal Ready.\nType 'help' to view commands.");

  // List tables
  if (lower === "tables") return db?.tables.map(t => t.name).join(", ") || "No tables";

  // Describe table
  if (lower.startsWith("describe ")) {
    const tableName = lower.split(" ")[1];
    const table = db?.tables.find(t => t.name === tableName);
    if (!table) return `Table ${tableName} not found`;
    const first = table.rows[0] || {};
    return (
      `Schema for ${tableName}:\n` +
      Object.entries(first)
        .map(([col, val]) => `${col} ${typeof val === "number" ? "INT" : "VARCHAR(255)"}`)
        .join("\n")
    );
  }

  // Select rows
  if (lower.startsWith("select * from ")) {
    const tableName = lower.split(" ")[3];
    const table = db?.tables.find(t => t.name === tableName);
    if (!table) return `Table ${tableName} not found`;
    return table.rows.map(r => JSON.stringify(r)).join("\n");
  }

  return `Unknown command: ${cmd}`;
};


  const saveTableRows = async () => {
    try {
      const res = await fetch(
        `http://localhost:5000/api/virtual-db/${selectedTable.name}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rows: tableRows }),
        }
      );
      const result = await res.json();
      pushToTerminal(result.message);
      setSaveSuccess(true);
      fetchDatabase();
    } catch {
      pushToTerminal("Error saving table.");
    }
  };

  const updateCell = (rowIndex, col, val) => {
    const updated = [...tableRows];
    updated[rowIndex][col] = isNaN(Number(val)) ? val : Number(val);
    setTableRows(updated);
  };

  const addRow = () => {
    if (!tableRows.length) return;
    const newRow = {};
    Object.keys(tableRows[0]).forEach((col) => (newRow[col] = ""));
    setTableRows([...tableRows, newRow]);
  };

  const addColumn = () => {
    if (!tableRows.length) return;

    // Determine column name
    const existingCols = Object.keys(tableRows[0]);
    let baseName = "column";
    let i = 1;
    let colName = baseName;
    while (existingCols.includes(colName)) {
      i++;
      colName = baseName + i;
    }

    // Add new column to all rows
    const updated = tableRows.map((row) => ({ ...row, [colName]: "" }));
    setTableRows(updated);
  };

  const startEditingColumn = (col) => {
    setEditingColumn(col);
    setTempColumnName(col);
    setColumnDropdown(null);
  };

  const finishEditingColumn = () => {
    if (!tempColumnName || tempColumnName === editingColumn) {
      setEditingColumn(null);
      return;
    }
    const updated = tableRows.map((row) => {
      const copy = { ...row };
      copy[tempColumnName] = copy[editingColumn];
      delete copy[editingColumn];
      return copy;
    });
    setTableRows(updated);
    setEditingColumn(null);
    setTempColumnName("");
  };

  const requestDeleteColumn = (col) => {
    setConfirmDelete({ type: "col", colName: col });
    setColumnDropdown(null);
  };

  const confirmDeleteColumn = () => {
    const updated = tableRows.map((row) => {
      const copy = { ...row };
      delete copy[confirmDelete.colName];
      return copy;
    });
    setTableRows(updated);
    setConfirmDelete(null);
  };

  const requestDeleteRow = (index) => {
    setConfirmDelete({ type: "row", index });
  };

  const confirmDeleteRow = () => {
    const updated = [...tableRows];
    updated.splice(confirmDelete.index, 1);
    setTableRows(updated);
    setConfirmDelete(null);
  };

  const generateSchema = (rows) => {
    if (!rows || !rows.length) return "-- No rows";
    const first = rows[0];
    return (
      `CREATE TABLE ${selectedTable?.name || "table"} (\n` +
      Object.entries(first)
        .map(([key, value]) => {
          const type =
            typeof value === "number"
              ? "INT"
              : typeof value === "string"
              ? "VARCHAR(255)"
              : "TEXT";
          return `  ${key} ${type}`;
        })
        .join(",\n") +
      "\n);"
    );
  };

  

  return (
    <div className="flex-1 bg-black text-green-400 flex flex-col h-full relative">
      {/* HEADER */}
<div className="flex justify-between items-center p-4 border-b border-gray-700">
  <div className="flex items-center gap-2">
    {selectedTable && (
      <button
        onClick={() => setSelectedTable(null)}
        className="text-white bg-gray-700 hover:bg-gray-800 px-2 py-1 rounded"
      >
        ← 
      </button>
    )}
    <h2 className="font-bold text-white">
      {selectedTable ? `Editing: ${selectedTable.name}` : "Database"}
    </h2>
  </div>
</div>


      {/* MAIN */}
      <div className="flex-1 overflow-auto p-4">
        {!selectedTable && (
          <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
            <h3 className="text-white mb-2 font-semibold">Tables</h3>
            {db?.tables.map((t) => (
              <div
                key={t.name}
                className="p-2 hover:bg-gray-800 rounded cursor-pointer"
                onClick={() => selectTable(t)}
              >
                {t.name}
              </div>
            ))}
          </div>
        )}

        {selectedTable && (
          <div className="bg-gray-900 p-4 rounded-xl border border-gray-700 h-full flex flex-col">
            {/* Controls */}
            <div className="flex justify-between mb-4">
              <div className="flex gap-2">
                {["grid", "json", "schema"].map((mode) => (
                  <button
                    key={mode}
                    className={`px-3 py-1 rounded ${
                      editorMode === mode ? "bg-blue-700" : "bg-blue-600"
                    }`}
                    onClick={() => setEditorMode(mode)}
                  >
                    {mode.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={saveTableRows}
                  className="px-3 py-1 bg-green-600 rounded"
                >
                  Save
                </button>
                {saveSuccess && (
                  <button
                    onClick={() => setSelectedTable(null)}
                    className="px-3 py-1 bg-gray-700 rounded"
                  >
                    Close
                  </button>
                )}
              </div>
            </div>

            {/* GRID */}
            {editorMode === "grid" && (
              <div className="overflow-auto border border-gray-700 rounded relative">
                <table className="w-full text-white">
                  <thead className="bg-gray-800">
                    <tr>
                      {Object.keys(tableRows[0] || {}).map((col) => (
                        <th key={col} className="p-2 border-b relative">
                          {editingColumn === col ? (
                            <input
                              autoFocus
                              className="w-full bg-gray-700 p-1 rounded text-white"
                              value={tempColumnName}
                              onChange={(e) => setTempColumnName(e.target.value)}
                              onBlur={finishEditingColumn}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") finishEditingColumn();
                              }}
                            />
                          ) : (
                            <div className="flex justify-between items-center">
                              <span>{col}</span>
                              <button
                                className="ml-1"
                                onClick={() =>
                                  setColumnDropdown(
                                    columnDropdown === col ? null : col
                                  )
                                }
                              >
                                <ChevronDownIcon className="h-4 w-4 text-green-400" />
                              </button>
                            </div>
                          )}

                          {/* Dropdown */}
                          {columnDropdown === col && (
                            <div className="absolute top-full mt-1 left-0 bg-gray-900 border border-gray-700 text-white rounded shadow-lg z-50">
                              <button
                                className="block w-full text-left px-2 py-1 hover:bg-gray-800"
                                onClick={() => startEditingColumn(col)}
                              >
                                Rename
                              </button>
                              <button
                                className="block w-full text-left px-2 py-1 hover:bg-gray-800 text-red-400"
                                onClick={() => requestDeleteColumn(col)}
                              >
                                Delete
                              </button>
                              <button
                                className="block w-full text-left px-2 py-1 hover:bg-gray-800"
                                onClick={() => setColumnDropdown(null)}
                              >
                                Cancel
                              </button>
                            </div>
                          )}
                        </th>
                      ))}
                      <th className="text-center">
                        <button
                          className="text-green-400 font-bold text-xl"
                          onClick={addColumn}
                        >
                          +
                        </button>
                      </th>
                    </tr>
                  </thead>

                  <tbody>
                    {tableRows.map((row, i) => (
                      <tr key={i}>
                        {Object.entries(row).map(([col, val]) => (
                          <td key={col} className="p-2">
                            <input
                              value={val}
                              onChange={(e) =>
                                updateCell(i, col, e.target.value)
                              }
                              className="w-full bg-gray-800 p-1 rounded"
                            />
                          </td>
                        ))}
                        <td className="text-center">
                          <button
                            onClick={() => requestDeleteRow(i)}
                            className="bg-red-600 px-2 py-1 rounded"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    <tr>
                      <td
                        colSpan={Object.keys(tableRows[0] || {}).length + 1}
                        className="text-left p-2"
                      >
                        <button
                          className="bg-green-600 px-4 py-2 rounded font-bold"
                          onClick={addRow}
                        >
                          + 
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {/* JSON */}
            {editorMode === "json" && (
              <textarea
                className="w-full h-[60vh] bg-gray-800 p-2 rounded font-mono"
                value={JSON.stringify(tableRows, null, 2)}
                onChange={(e) => {
                  try {
                    setTableRows(JSON.parse(e.target.value));
                  } catch {}
                }}
              />
            )}

            {/* SQL SCHEMA */}
            {editorMode === "schema" && (
              <pre className="w-full h-[60vh] bg-gray-800 p-4 rounded font-mono overflow-auto">
                {generateSchema(tableRows)}
              </pre>
            )}
          </div>
        )}
      </div>

      {/* DELETE CONFIRM */}
      {confirmDelete && (
        <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-gray-900 p-6 rounded-xl border border-gray-700 text-white flex flex-col gap-4">
            <div>
              Are you sure you want to delete{" "}
              {confirmDelete.type === "row"
                ? `row ${confirmDelete.index}`
                : `column ${confirmDelete.colName}`}
              ?
            </div>
            <div className="flex gap-4 justify-end">
              <button
                onClick={() => setConfirmDelete(null)}
                className="px-3 py-1 bg-gray-700 rounded"
              >
                Cancel
              </button>
              <button
                onClick={
                  confirmDelete.type === "row"
                    ? confirmDeleteRow
                    : confirmDeleteColumn
                }
                className="px-3 py-1 bg-red-600 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TERMINAL */}
      <div className="h-48 bg-black border-t border-gray-700 p-2">
        <Terminal
  terminalOutput={terminalOutput}
  setTerminalOutput={setTerminalOutput}
  onCommand={handleCommand}
/>

      </div>
    </div>
  );
}
