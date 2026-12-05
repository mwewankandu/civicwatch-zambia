import fs from "fs";
import os from "os";
import path from "path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "civicwatch-"));
process.env.CIVICWATCH_DB = path.join(dir, "test.sqlite");
process.env.CIVICWATCH_UPLOADS = path.join(dir, "uploads");
process.env.CIVICWATCH_SKIP_SEED = "1";
process.env.RATE_LIMIT_MAX = "3";
fs.mkdirSync(process.env.CIVICWATCH_UPLOADS, { recursive: true });
