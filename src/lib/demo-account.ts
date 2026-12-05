/**
 * Created the first time the database is empty.
 * Set STAFF_USERNAME and STAFF_PASSWORD before that first run to override.
 * Changing them later does nothing until data/ is deleted and the app restarts.
 * Server-only: do not import this from a client component.
 */
export const demoAccount = {
  username: process.env.STAFF_USERNAME || "desk",
  password: process.env.STAFF_PASSWORD || "LusakaDesk2026",
  displayName: process.env.STAFF_NAME || "Council desk",
};
