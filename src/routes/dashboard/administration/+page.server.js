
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

const errorStatus = function (result) {
    return Number.isInteger(result.status) && result.status >= 400 && result.status <= 599
        ? result.status
        : 502;
};

const errorDescription = function (result) {
    return `HTTP ${errorStatus(result)} — ${result.title ?? "Operation failed"}: ${result.desc ?? "No additional details provided."}`;
};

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
            return fail(errorStatus(result), {
                serviceError: `${name}: ${errorDescription(result)}`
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
            return fail(errorStatus(result), {
                serviceError: errorDescription(result)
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
                    desc: response.error ? errorDescription(response) : response.desc,
                    status: errorStatus(response)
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
                failed.push({
                    name: services[i].name,
                    detail: entry.status === "fulfilled" ? entry.value.desc : "Unexpected request failure.",
                    status: entry.status === "fulfilled" ? entry.value.status : 500
                });
            }
        }

        if (failed.length) {
            return fail(failed[0].status, {
                serviceError: `Acknowledged: ${dispatched.join(", ") || "None"}. ${failed.length} service(s) reported errors.`,
                serviceErrors: failed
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
            return fail(errorStatus(result), {
                serviceError: errorDescription(result)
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
