const fs = require("node:fs");
const src = fs.readFileSync(process.argv[2], "utf8");
try {
  new Function(src);
  console.log("client.js parses OK, bytes:", src.length);
} catch (e) {
  console.log("PARSE ERROR:", e.message);
  process.exit(1);
}

