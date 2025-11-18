export function generateFullStackProject(plan) {
  return {
    frontend: {
      "App.js": "// React UI based on plan...",
    },
    backend: {
      "server.js": "// Express API based on plan...",
    },
    database: {
      "schema.sql": "-- database schema here",
    },
  };
}
