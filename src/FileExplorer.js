import React from "react";
import { DocumentIcon, CodeBracketIcon } from "@heroicons/react/24/solid";

export default function FileExplorer({ files, selectedFile, onSelectFile }) {
  const isDatabaseFile = (fileName) => {
    return fileName.endsWith(".sql") || fileName.toLowerCase().includes("database");
  };

  return (
    <div className="flex-[1] bg-white border-r p-4 overflow-auto">
      <h2 className="font-semibold text-gray-700 mb-3">Project Files</h2>

      {files.map((file) => {
        let Icon = DocumentIcon;

        if (
          file.endsWith(".js") ||
          file.endsWith(".jsx") ||
          file.endsWith(".ts") ||
          file.endsWith(".tsx") ||
          file.endsWith(".py") ||
          file.endsWith(".html") ||
          file.endsWith(".css") ||
          file.endsWith(".sql")
        ) {
          Icon = CodeBracketIcon;
        }

        return (
          <div
            key={file}
            onClick={() => onSelectFile(file)}
            className={`flex items-center gap-2 p-2 rounded cursor-pointer text-sm mb-1
              ${
                selectedFile === file
                  ? "bg-blue-100 text-blue-700 font-semibold"
                  : "hover:bg-gray-200"
              }`}
          >
            <Icon className="w-4 h-4 text-gray-500" />
            {file}
            {isDatabaseFile(file) && (
              <span className="ml-auto px-1 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                DB
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
