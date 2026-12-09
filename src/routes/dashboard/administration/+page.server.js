
import { redirect, error, fail } from "@sveltejs/kit";

import {
    getServices,
    serviceAction,
    formatServices
} from "#lib/server/api/services.js";

import { postAPI } from "#lib/server/api/fetch.js";

import {
    gracefulShutdown
} from "@nexint/lumina/power";
import { log } from "@nexint/lumina/core/log.mjs";

let frontendRestarting = false;

const requireAdmin = function (locals) {
    if (!locals.user) {
        redirect(303, "/");
    }

    if (!locals.isAdmin) {
        error(403, "Insufficient permissions.");
    }
};

export const load = async function ({
    locals,
    setHeaders,
    depends
}) {
    requireAdmin(locals);

    depends("nexint:administration");

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    const result = await getServices();

    return {
        services: formatServices(result, true),

        servicesAvailable:
            !result.error &&
            Array.isArray(result.content),

        updatedAt: Date.now()
    };
};

export const actions = {
    manageService: async function ({
        locals,
        request
    }) {
        requireAdmin(locals);

        const form = await request.formData();

        const name = form.get("name");
        const action = form.get("action");

        if (
            typeof name !== "string" ||
            typeof action !== "string" ||
            !["restart", "refresh", "reload"].includes(action)
        ) {
            return fail(400, {
                serviceError: "Invalid service operation."
            });
        }

        const options = {};

        if (action === "restart") {
            const time = Number(form.get("time") ?? 60);
            const message = form.get("message");

            if (!Number.isInteger(time) || time < 0 || time > 86400) {
                return fail(400, { serviceError: "Invalid maintenance delay." });
            }

            options.time = time;
            if (typeof message === "string" && message.trim()) {
                options.message = [message.trim()];
            }
        }

        const result = await serviceAction(name, action, options);

        if (result.error) {
            let status = 502;

            if (result.status === 409) {
                status = 409;
            }

            return fail(status, {
                serviceError:
                    result.desc ?? "Service operation failed."
            });
        }

        return {
            serviceSuccess: result.desc
        };
    },

    restartAll: async function ({ locals, request }) {
        requireAdmin(locals);

        const form = await request.formData();
        const time = Number(form.get("time") ?? 60);
        const message = form.get("message");

        if (!Number.isInteger(time) || time < 0 || time > 86400) {
            return fail(400, { serviceError: "Invalid maintenance delay." });
        }

        const options = { time };
        if (typeof message === "string" && message.trim()) {
            options.message = [message.trim()];
        }

        const result = await getServices();

        if (result.error || !Array.isArray(result.content)) {
            return fail(502, {
                serviceError: "Could not retrieve services."
            });
        }

        const services = result.content.filter(service =>
            service.status === "online" &&
            Array.isArray(service.instances) &&
            service.instances.length === 1 &&
            !service.instances[0].maintenance?.active
        );

        if (!services.length) {
            return fail(409, {
                serviceError: "No eligible online services."
            });
        }

        const results = await Promise.allSettled(
            services.map(async service => {
                const response = await serviceAction(
                    service.name,
                    "restart",
                    options
                );

                return {
                    name: service.name,
                    error: response.error,
                    desc: response.desc
                };
            })
        );

        const dispatched = [];
        const failed = [];

        for (let i = 0; i < results.length; i++) {
            const entry = results[i];

            if (
                entry.status === "fulfilled" &&
                !entry.value.error
            ) {
                dispatched.push(services[i].name);
            } else {
                failed.push(services[i].name);
            }
        }

        if (failed.length) {
            return fail(502, {
                serviceError:
                    `Dispatched: ${dispatched.join(", ") || "None"}. ` +
                    `Failed: ${failed.join(", ")}.`
            });
        }

        return {
            serviceSuccess:
                `Restart dispatched to ${dispatched.length} services: ` +
                dispatched.join(", ") + "."
        };
    },


    restartNexAPI: async function ({ locals }) {
        requireAdmin(locals);

        const result = await postAPI("/lifecycle/restart");

        if (result.error) {
            return fail(502, {
                serviceError:
                    result.desc ?? "NexAPI restart failed."
            });
        }

        return {
            serviceSuccess:
                "NexAPI is restarting. Services will reconnect automatically."
        };
    },

    restartFrontend: async function ({ locals }) {
        requireAdmin(locals);

        if (frontendRestarting) {
            return fail(409, {
                serviceError: "Frontend restart already pending."
            });
        }

        frontendRestarting = true;

        setTimeout(async () => {
            try {
                await gracefulShutdown(
                    "Remote Frontend Restart",
                    false
                );

                process.exit(1);
            } catch (error) {
                frontendRestarting = false;

                log.error("Frontend restart failed:", error);
            }
        }, 2000);

        return {
            serviceSuccess:
                "Dashboard is restarting. Please reconnect shortly."
        };
    }

};
