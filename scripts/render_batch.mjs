import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, "..");
const EPISODES_DIR = path.join(ROOT_DIR, "episodes");
const OUTPUT_DIR = path.join(ROOT_DIR, "output");

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  return `${mb.toFixed(2)} MB`;
}

function main() {
  const arg = process.argv[2]?.trim();
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  let episodeFiles;
  if (!arg || arg === "all") {
    episodeFiles = fs
      .readdirSync(EPISODES_DIR)
      .filter((file) => file.endsWith(".json"))
      .sort();
  } else {
    const filename = path.basename(arg);
    const fullPath = path.join(EPISODES_DIR, filename);
    if (!fs.existsSync(fullPath)) {
      console.error(`Error: Episode file not found: episodes/${filename}`);
      process.exit(1);
    }
    episodeFiles = [filename];
  }

  if (episodeFiles.length === 0) {
    console.log("No episode JSON files found in episodes/.");
    return;
  }

  const npxBin = process.platform === "win32" ? "npx.cmd" : "npx";
  const rendered = [];

  for (const filename of episodeFiles) {
    const episodeRelPath = `episodes/${filename}`;
    const episodeAbsPath = path.join(EPISODES_DIR, filename);
    const data = JSON.parse(fs.readFileSync(episodeAbsPath, "utf8"));
    const id = (data.id && String(data.id).trim()) || filename.replace(/\.json$/i, "");
    const outputRelPath = `output/${id}.mp4`;
    const outputAbsPath = path.join(OUTPUT_DIR, `${id}.mp4`);

    console.log(`\n[render] ${episodeRelPath} -> ${outputRelPath}`);
    execFileSync(
      npxBin,
      [
        "remotion",
        "render",
        "StillSignal",
        outputRelPath,
        `--props=${episodeRelPath}`,
        "--codec=h264",
      ],
      {
        cwd: ROOT_DIR,
        stdio: "inherit",
      }
    );

    const stats = fs.existsSync(outputAbsPath) ? fs.statSync(outputAbsPath) : null;
    rendered.push({
      path: outputRelPath,
      size: stats ? formatBytes(stats.size) : "unknown",
    });
  }

  console.log("\n=== Render Summary ===");
  for (const item of rendered) {
    console.log(`- ${item.path} (${item.size})`);
  }
}

main();
