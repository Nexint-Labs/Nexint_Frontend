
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
            serviceSuccess: result.desc,
            serviceResults: [{ name, state: result.content?.response ?? "acknowledged", detail: result.desc }]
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
                    status: errorStatus(response),
                    response: response.content?.response ?? null
                };
            })
        );

        const serviceResults = results.map((entry, index) => {
            const name = services[index].name;

            if (entry.status !== "fulfilled") {
                return { name, state: "error", detail: "Unexpected request failure." };
            }

            const result = entry.value;
            let state = "acknowledged";

            if (result.error) {
                state = "error";
            } else if (["dispatched", "unconfirmed"].includes(result.response)) {
                state = result.response;
            } else if (result.response === "restart-schedule") {
                state = "scheduled";
            } else if (result.response === "restart-fail") {
                state = "forced restart";
            }

            return { name, state, detail: result.desc };
        });

        const failed = serviceResults.filter(result => result.state === "error");

        return {
            serviceSuccess: failed.length ? null : "Restart requests processed.",
            serviceError: failed.length ? `${failed.length} service(s) reported errors. Check status before retrying.` : null,
            serviceResults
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
