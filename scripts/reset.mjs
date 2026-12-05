import fs from "node:fs";

const files = [
  "data/civicwatch.sqlite",
  "data/civicwatch.sqlite-wal",
  "data/civicwatch.sqlite-shm",
];

for (const file of files) {
  fs.rmSync(file, { force: true });
}
fs.rmSync("data/uploads", { recursive: true, force: true });

console.log(
  "Cleared local CivicWatch data. Stop the server first if it is running, then start it again to reload the Lusaka sample reports.",
);
