import React, { useState, useEffect } from "react";

export default function DatabaseTab() {
  const [db, setDb] = useState(null);
  const [selectedTable, setSelectedTable] = useState(null);
  const [tableRows, setTableRows] = useState([]);
  const [isEditingDb, setIsEditingDb] = useState(false);
  const [terminalInput, setTerminalInput] = useState("");
  const [terminalOutput, setTerminalOutput] = useState("");

  // Fetch database from mock backend
  const fetchDatabase = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/virtual-db");
      const data = await res.json();
      setDb(data);
      setTerminalOutput((prev) => prev + "\nLoaded database.");
    } catch (err) {
      setTerminalOutput((prev) => prev + "\nError fetching database.");
    }
  };

  // Select a table to edit
  const selectTable = (table) => {
    setSelectedTable(table);
    setTableRows(table.rows);
  };

  // Save table rows to backend
  const saveTableRows = async () => {
    if (!selectedTable) return;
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
      setTerminalOutput((prev) => prev + `\n${result.message}`);
      fetchDatabase(); // Refresh database
    } catch {
      setTerminalOutput((prev) => prev + "\nError saving table.");
    }
  };

  // Handle terminal enter
  const handleTerminalEnter = (e) => {
    if (e.key === "Enter") {
      setTerminalOutput((prev) => prev + "\n> " + terminalInput);
      setTerminalInput("");
    }
  };

  return (
    <div className="flex-1 bg-black text-green-400 flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b border-gray-700">
        <h2 className="font-bold text-white">Database</h2>
        <button
          onClick={() => setIsEditingDb(!isEditingDb)}
          className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
        >
          {isEditingDb ? "Close Edit" : "Edit DB"}
        </button>
      </div>

      {/* Database Viewer */}
      <div className="flex-1 overflow-auto p-4">
        <div className="bg-gray-900 p-4 rounded-xl border border-gray-700 mb-4">
          <h3 className="font-semibold text-white mb-2">Tables</h3>
          {!db && (
            <button
              onClick={fetchDatabase}
              className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
            >
              Load Database
            </button>
          )}
          {db &&
            db.tables.map((table) => (
              <div
                key={table.name}
                className={`p-2 cursor-pointer rounded hover:bg-gray-800 ${
                  selectedTable?.name === table.name ? "bg-gray-700" : ""
                }`}
                onClick={() => selectTable(table)}
              >
                {table.name}
              </div>
            ))}
        </div>

        {/* Table Editor */}
        {isEditingDb && selectedTable && (
          <div className="bg-gray-900 p-4 rounded-xl border border-gray-700">
            <h3 className="font-semibold text-white mb-2">
              Editing Table: {selectedTable.name}
            </h3>

            <textarea
              value={JSON.stringify(tableRows, null, 2)}
              onChange={(e) => {
                try {
                  setTableRows(JSON.parse(e.target.value));
                } catch {
                  // ignore invalid JSON while typing
                }
              }}
              className="w-full h-40 bg-gray-800 text-white p-2 rounded border text-sm font-mono"
            />

            <button
              onClick={saveTableRows}
              className="mt-2 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700"
            >
              Save Table
            </button>
          </div>
        )}
      </div>

      {/* Terminal */}
      <div className="bg-black text-green-400 rounded-xl p-3 font-mono text-sm h-40 overflow-auto border-t border-gray-700">
        <div className="mb-2 font-bold">Aiden Terminal</div>

        <pre>{terminalOutput}</pre>

        <input
          type="text"
          value={terminalInput}
          onChange={(e) => setTerminalInput(e.target.value)}
          onKeyDown={handleTerminalEnter}
          className="w-full bg-gray-900 text-green-400 mt-2 p-2 rounded outline-none"
          placeholder="Enter command..."
        />
      </div>
    </div>
  );
}
