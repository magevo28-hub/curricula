// Cursor app identity: simulated viewer for local Turbopack (plain .js twin of identity.dev.ts).
// Keep in sync with identity.dev.ts; do not re-export across the pair (that caused a circular typecheck).
// A published app never reads this file.

export const DEV_VIEWER = {
  sub: "user:dev",
  email: "dev@example.com",
  name: "Dev Viewer",
  teamId: 1,
  teamRole: "admin",
};
