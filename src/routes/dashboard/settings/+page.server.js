import { redirect, fail } from "@sveltejs/kit";

import {
    getUserSettings,
    getSettingsDefinitions,
    setUserSettings,
    resetUserSettings
} from "#lib/server/api/settings.js";

export const load = async function ({
    locals,
    setHeaders
}) {
    if (!locals.user) {
        redirect(303, "/");
    }

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    const [settings, definitions] = await Promise.all([
        getUserSettings(locals.user.id),
        getSettingsDefinitions()
    ]);

    const entries = [];

    if (
        !settings.error &&
        !definitions.error &&
        settings.content &&
        definitions.content
    ) {
        for (const key in definitions.content) {
            const definition = definitions.content[key];

            entries.push({
                key,
                name: definition.name,
                desc: definition.desc,
                type: definition.type,
                default: definition.default,
                value: settings.content[key] ?? definition.default
            });
        }
    }

    return {
        entries,
        available:
            !settings.error &&
            !definitions.error &&
            !!settings.content &&
            !!definitions.content
    };
};

export const actions = {
    save: async function ({ locals, request }) {
        if (!locals.user) {
            redirect(303, "/");
        }

        const definitions = await getSettingsDefinitions();

        if (definitions.error || !definitions.content) {
            return fail(503, {
                error: true,
                message: "Settings are currently unavailable."
            });
        }

        const form = await request.formData();
        const settings = {};

        for (const key in definitions.content) {
            const definition = definitions.content[key];
            const value = form.get(key);

            if (value === null) {
                continue;
            }

            switch (definition.type) {
                case "boolean":
                    if (value !== "true" && value !== "false") {
                        return fail(400, {
                            error: true,
                            message: "Invalid setting value."
                        });
                    }

                    settings[key] = value === "true";
                    break;
            }
        }

        const result = await setUserSettings(
            locals.user.id,
            settings
        );

        if (result.error) {
            return fail(502, {
                error: true,
                message: "Failed to save settings."
            });
        }

        return {
            success: true,
            message: "Your settings have been saved."
        };
    },

    reset: async function ({ locals }) {
        if (!locals.user) {
            redirect(303, "/");
        }

        const result = await resetUserSettings(
            locals.user.id
        );

        if (result.error) {
            return fail(502, {
                error: true,
                message: "Failed to reset settings."
            });
        }

        return {
            success: true,
            message: "Your settings have been reset."
        };
    }
};