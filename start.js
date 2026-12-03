import { execSync } from "node:child_process";
import { loadEnvFile } from "node:process";

loadEnvFile(".env");

execSync("npm run build", {
    stdio: "inherit"
});

await import("./build/index.js");