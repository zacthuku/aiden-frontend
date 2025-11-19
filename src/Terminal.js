import React, { useState, useRef, useEffect } from "react";

export default function Terminal({ terminalOutput, setTerminalOutput, onCommand }) {
  const [terminalInput, setTerminalInput] = useState("");
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const endRef = useRef(null);

  // Scroll to bottom when terminal output changes
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalOutput]);

  const SYSTEM_MESSAGE = "Aiden Terminal Ready. Type 'help' to view commands.";

  // Execute commands including DB commands
  const executeCommand = (cmd) => {
    const lower = cmd.trim().toLowerCase();

    // Terminal help
    if (lower === "help") {
      return (
        "Available Commands:\n" +
        " help                  - Show this help message\n" +
        " clear                 - Reset terminal (keeps system message)\n" +
        " time                  - Show current time\n" +
        " echo [text]           - Print something back\n" +
        " tables                - List available tables\n" +
        " describe [table]      - Show table schema\n" +
        " select * from [table] - Show rows from a table"
      );
    }

    // Clear terminal
    if (lower === "clear") {
      setTerminalOutput(SYSTEM_MESSAGE);
      return "";
    }

    // Other simple commands
    if (lower === "time") return new Date().toString();
    if (lower.startsWith("echo ")) return cmd.substring(5);

    // Database commands via onCommand
    if (onCommand) {
      const result = onCommand(cmd);
      if (result) return result;
    }

    return "Unknown command. Type 'help'";
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      const cmd = terminalInput.trim();
      if (!cmd) return;

      setTerminalOutput((prev) => prev + `\n> ${cmd}`);
      setHistory([...history, cmd]);
      setHistoryIndex(-1);

      const result = executeCommand(cmd);
      if (result) setTerminalOutput((prev) => prev + `\n${result}`);

      setTerminalInput("");
    }

    if (e.key === "ArrowUp") {
      if (history.length === 0) return;
      const newIndex = historyIndex + 1 < history.length ? historyIndex + 1 : history.length - 1;
      setHistoryIndex(newIndex);
      setTerminalInput(history[history.length - 1 - newIndex] || "");
    }

    if (e.key === "ArrowDown") {
      if (historyIndex <= 0) {
        setHistoryIndex(-1);
        setTerminalInput("");
      } else {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setTerminalInput(history[history.length - 1 - newIndex] || "");
      }
    }
  };

  return (
    <div className="h-full flex flex-col bg-black text-green-400 font-mono text-sm">
      {/* Terminal Output */}
      <div className="flex-1 overflow-auto p-2 whitespace-pre-wrap">
        {terminalOutput || SYSTEM_MESSAGE}
        <div ref={endRef}></div>
      </div>

      {/* Terminal Input */}
      <input
        type="text"
        value={terminalInput}
        onChange={(e) => setTerminalInput(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Enter command..."
        className="w-full bg-gray-900 text-green-400 p-2 rounded mt-1 outline-none font-mono"
      />
    </div>
  );
}
