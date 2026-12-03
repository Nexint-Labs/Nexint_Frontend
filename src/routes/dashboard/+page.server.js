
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
    formatServices
} from "#lib/server/api/services.js";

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
        false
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
    }
};
