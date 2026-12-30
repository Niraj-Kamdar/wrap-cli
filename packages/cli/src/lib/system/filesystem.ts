import fs from "fs";
import { rimrafSync } from "rimraf";

export function resetDir(dir: string): void {
  if (fs.existsSync(dir)) {
    rimrafSync(dir);
  }

  fs.mkdirSync(dir, { recursive: true });
}
