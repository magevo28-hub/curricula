// Cursor app identity: simulated viewer for local development (JS for Turbopack).
// A published app never reads this file.

/** @type {import('./identity').DevViewer | null} */
export const DEV_VIEWER = {
  sub: "user:dev",
  email: "dev@example.com",
  name: "Dev Viewer",
  teamId: 1,
  teamRole: "admin",
};
