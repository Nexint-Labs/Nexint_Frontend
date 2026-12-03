import { execSync } from "node:child_process";
import { loadEnvFile } from "node:process";

loadEnvFile(".env");

execSync("npm run build", {
    stdio: "inherit"
});

process.env.NODE_ENV = "production";

await import("@nexint/lumina");