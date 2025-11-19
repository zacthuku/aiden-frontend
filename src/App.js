import React, { useState, useEffect } from "react";
import { Resizable } from "re-resizable";
import FileExplorer from "./FileExplorer";
import DatabaseViewer from "./DatabaseViewer";
import {
  PaperAirplaneIcon,
  PlayIcon,
  CodeBracketIcon,
  BellIcon,
  UserCircleIcon,
} from "@heroicons/react/24/solid";

export default function SplitScreen() {
  const [leftWidth, setLeftWidth] = useState("33%");
  const [message, setMessage] = useState("");

  const [approvedFiles] = useState([
    "App.jsx",
    "index.js",
    "HomePage.tsx",
    "style.css",
    "backend/server.py",
    "database/schema.sql",
    "index.html",
    "utils/helper.py",
  ]);

  const [selectedFile, setSelectedFile] = useState("App.jsx");

  const [compileStatus, setCompileStatus] = useState({
    frontend: "Compiling",
    backend: "Compiling",
    database: "Compiling",
  });

  // Auto simulate compiling
  useEffect(() => {
    const dbFiles = approvedFiles.filter((f) =>
      f.endsWith(".sql") || f.toLowerCase().includes("database")
    );
    if (dbFiles.length > 0) setSelectedFile(dbFiles[0]);

    setTimeout(() => {
      setCompileStatus({ frontend: "Compiled", backend: "Compiled", database: "Compiled" });
    }, 2000);
  }, []);

  const isDatabaseFile = (fileName) =>
    fileName.endsWith(".sql") || fileName.toLowerCase().includes("database");

  const handleSend = () => {
    if (message.trim() === "") return;
    console.log("Send message:", message);
    setMessage("");
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden">

      {/* ======================= LEFT PANE ======================= */}
      <Resizable
        size={{ width: leftWidth, height: "100%" }}
        minWidth="20%"
        maxWidth="80%"
        enable={{ right: true }}
        onResizeStop={(e, direction, ref) => setLeftWidth(ref.style.width)}
        className="bg-gray-200 flex flex-col"
      >
        {/* LEFT HEADER */}
        <header className="w-full bg-white border-b px-4 py-2 flex flex-wrap items-center gap-3">
          <div className="flex flex-col min-w-[180px]">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-300 rounded">logo</div>
              <input
                type="text"
                placeholder="Project name"
                className="border px-2 py-1 rounded text-sm"
              />
            </div>
            <span className="text-sm text-gray-600 mt-1 truncate max-w-[220px]">
              Current task name
            </span>
          </div>

          <div className="flex-1 flex items-center justify-center">
            <button className="bg-yellow-400 px-3 py-1 rounded text-sm font-semibold whitespace-nowrap">
              Upgrade
            </button>
          </div>

          <div className="flex items-center gap-4 text-gray-600 shrink-0">
            <PlayIcon className="w-6 h-6 hover:text-blue-600" />
            <CodeBracketIcon className="w-6 h-6 hover:text-blue-600" />
            <div className="relative hover:text-blue-600">
              <BellIcon className="w-6 h-6" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
            </div>
            <UserCircleIcon className="w-7 h-7 hover:text-blue-600" />
          </div>
        </header>

        {/* LEFT CONTENT */}
        <div className="flex-1 p-4 overflow-auto">
          <p className="text-gray-700">
            The code has been generated as per your configuration and split into
            frontend, backend, and database.
          </p>
        </div>

        {/* LEFT INPUT */}
        <div className="p-4 border-t bg-white">
          <div className="relative">
            <textarea
              className="w-full h-24 p-3 pr-12 border rounded resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Ask Aiden..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) =>
                e.key === "Enter" && !e.shiftKey && (e.preventDefault(), handleSend())
              }
            />
            <button
              onClick={handleSend}
              className="absolute right-3 bottom-3 text-blue-500 hover:text-blue-600"
            >
              <PaperAirplaneIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </Resizable>

      {/* ======================= RIGHT PANE ======================= */}
      <div className="flex-1 bg-gray-100 flex flex-col">

        {/* SUB HEADER */}
        <div className="w-full bg-white border-b px-4 py-2 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-sm flex-wrap whitespace-nowrap">
            <span className="px-3 py-1 bg-gray-200 rounded">
              Frontend — {compileStatus.frontend}
            </span>
            <span className="px-3 py-1 bg-gray-200 rounded">
              Backend — {compileStatus.backend}
            </span>
            <span className="px-3 py-1 bg-gray-200 rounded">
              Database — {compileStatus.database}
            </span>
          </div>
        </div>

        {/* RIGHT CONTENT SPLIT */}
        <div className="flex-1 flex overflow-hidden p-4">

          {/* FILE EXPLORER */}
          <FileExplorer
            files={approvedFiles}
            selectedFile={selectedFile}
            onSelectFile={setSelectedFile}
          />

          {/* MAIN CONTENT */}
          <div className="flex-[3] bg-gray-50 p-4 overflow-auto">
            {isDatabaseFile(selectedFile) ? (
              <DatabaseViewer />
            ) : (
              <div className="p-4 text-gray-700">
                <h2 className="font-semibold text-gray-700">{selectedFile}</h2>
                <p>
                  Display code or content for this file here. Database editor is only
                  available for database files.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
