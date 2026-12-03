
import { redirect, fail } from "@sveltejs/kit";

import {
    queryUser,
    queryUsage
} from "#lib/server/api/analytics.js";

import {
    getNotifications,
    markNotificationsRead
} from "#lib/server/api/notifications.js";

import {
    getServices,
    serviceAction
} from "#lib/server/api/services.js";

const formatServices = function (result, isAdmin) {
    if (result.error || !Array.isArray(result.content)) {
        return [];
    }

    return result.content.map(service => {
        const entry = {
            id: service.name,
            name: service.name,
            color: "#39c5bb",
            status: service.status,
            instances: []
        };

        if (isAdmin && Array.isArray(service.instances)) {
            entry.instances = service.instances.map(instance => ({
                version: instance.version ?? null,
                framework: instance.framework ?? null,
                frameworkVersion:
                    instance.frameworkVersion ?? null,
                pid: instance.pid ?? null,
                uptime: instance.uptime ?? null,
                memory: instance.memory?.rss ?? null,
                lastHeartbeat:
                    instance.lastHeartbeat ?? null
            }));
        }

        return entry;
    });
};

export const load = async function ({
    locals,
    setHeaders,
    depends
}) {
    if (!locals.user) {
        redirect(303, "/");
    }

    depends("nexint:overview");

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    const [
        personalResult,
        networkResult,
        servicesResult,
        notificationsResult
    ] = await Promise.all([
        queryUser(locals.user.id),
        queryUsage(),
        getServices(),
        getNotifications(locals.user.id)
    ]);

    let analytics = null;
    let analyticsStatus = "unavailable";

    if (!personalResult.error && personalResult.content) {
        analytics = personalResult.content;
        analyticsStatus = "available";
    } else if (personalResult.status === 404) {
        analyticsStatus = "not_found";
    } else if (
        personalResult.status === 403 &&
        personalResult.title === "Opted Out"
    ) {
        analyticsStatus = "opted_out";
    }

    let network = null;
    let networkStatus = "unavailable";

    if (!networkResult.error && networkResult.content) {
        network = networkResult.content;
        networkStatus = "available";
    }

    let notifications = [];
    let notificationsStatus = "unavailable";

    if (
        !notificationsResult.error &&
        Array.isArray(notificationsResult.content)
    ) {
        notifications = notificationsResult.content
            .map(notification => ({
                id: notification.id,
                title: notification.title,
                type: notification.type,
                content: notification.content,
                date: notification.date
            }))
            .sort((a, b) =>
                Number(b.date) - Number(a.date)
            );

        notificationsStatus = "available";
    } else if (notificationsResult.status === 410) {
        notificationsStatus = "opted_out";
    }

    const services = formatServices(
        servicesResult,
        locals.isAdmin
    );

    return {
        user: {
            id: locals.user.id,
            username: locals.user.username,
            displayName: locals.user.displayName,
            avatar: locals.user.avatar
        },

        isAdmin: locals.isAdmin,

        analytics,
        analyticsStatus,

        network,
        networkStatus,

        services,

        servicesAvailable:
            !servicesResult.error &&
            Array.isArray(servicesResult.content),

        notifications,
        notificationsStatus,

        updatedAt: Date.now()
    };
};

export const actions = {
    readNotifications: async function ({ locals }) {
        if (!locals.user) {
            redirect(303, "/");
        }

        const result = await markNotificationsRead(
            locals.user.id
        );

        if (result.error) {
            return fail(502, {
                error: true,
                message: "Could not mark notifications as read."
            });
        }

        return {
            success: true,
            message: "Notifications marked as read."
        };
    },
    manageService: async function ({ locals, request }) {
        if (!locals.user || !locals.isAdmin) {
            return fail(403, {
                serviceError: "Insufficient permissions."
            });
        }

        const form = await request.formData();

        const name = form.get("name");
        const action = form.get("action");

        if (
            typeof name !== "string" ||
            !["restart", "refresh", "reload"].includes(action)
        ) {
            return fail(400, {
                serviceError: "Invalid service operation."
            });
        }

        const result = await serviceAction(name, action);

        if (result.error) {
            return fail(502, {
                serviceError:
                    result.desc ?? "Service operation failed."
            });
        }

        return {
            serviceSuccess: result.desc
        };
    }
};
