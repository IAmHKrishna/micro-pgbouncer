import { spawn } from "node:child_process";

function run(scriptName) {
  return new Promise((resolve, reject) => {
    const child = spawn("npm", ["run", scriptName], {
      stdio: "inherit",
      shell: process.platform === "win32"
    });

    child.on("exit", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`${scriptName} failed with exit code ${code}`));
    });
  });
}

await run("test:app");
await run("test:micro");

console.log("All service smoke tests passed");
