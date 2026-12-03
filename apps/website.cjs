const http = require("node:http");
const { log } = require("@nexint/lumina/core/log.mjs");

let server;

module.exports = {
    async execute() {
        const { handler } = await import("../build/handler.js");

        server = http.createServer(handler);

        await new Promise((resolve, reject) => {
            server.once("error", reject);
            server.listen(3000, "127.0.0.1", resolve);
        });

        log.success("SvelteKit server started!");
    },

    async close() {
        if (!server) return;

        await new Promise((resolve, reject) => {
            server.close(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        server = null;
    },

    async health() {
        return server?.listening === true;
    }
};