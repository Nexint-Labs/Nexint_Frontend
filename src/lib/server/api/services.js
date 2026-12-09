
import {
    queryAPI,
    postAPI
} from "#lib/server/api/fetch.js";

export const getServices = async function () {
    return await queryAPI("/services");
};

export const serviceAction = async function (name, action, options = {}) {
    return await postAPI("/services/action", {
        name,
        action,
        ...options
    });
};

export const formatServices = function (result, isAdmin) {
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
                    instance.lastHeartbeat ?? null,
                discord: instance.discord ?? null,
                maintenance: instance.maintenance ?? null,
            }));
        }

        return entry;
    });
};
