
import { redirect, error, fail } from "@sveltejs/kit";

import {
    getServices,
    serviceAction,
    formatServices
} from "#lib/server/api/services.js";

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

        const result = await serviceAction(name, action);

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
    }
};
