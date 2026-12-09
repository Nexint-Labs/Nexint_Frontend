import { log } from "@nexint/lumina/core/log.mjs";

const apiServer = process.env.SERVER_URL ?? "";
const apiToken = process.env.SERVER_TOKEN ?? "";
const header = process.env.SERVER_HEADER ?? "";

const apiExt = "/api/v1";
const timeout = 10000;

/**
 * Sends a server-side request to NexAPI.
 */
export const requestAPI = async function (
    endpoint,
    data = {},
    type = "QUERY"
) {
    try {
        if (!apiServer || !apiToken) {
            throw new Error("NexAPI is not configured.");
        }

        if (
            typeof endpoint !== "string" ||
            !endpoint.startsWith("/")
        ) {
            throw new Error("Invalid NexAPI endpoint.");
        }

        const method = type.toUpperCase();

        const options = {
            method,
            headers: {
                "Authorization": header,
                "Content-Type": "application/json"
            },
            signal: AbortSignal.timeout(timeout),
            redirect: "error",
            cache: "no-store"
        };

        if (method !== "GET" && method !== "HEAD") {
            options.body = JSON.stringify({
                ...data,
                token: apiToken
            });
        }

        const response = await fetch(
            apiServer.replace(/\/+$/, "") +
            apiExt +
            endpoint,
            options
        );

        if (method === "HEAD") {
            return response;
        }

        const contentType = response.headers.get("content-type");

        if (!contentType?.includes("application/json")) {
            return {
                error: true,
                status: response.ok ? 502 : response.status,
                title: "Unexpected API Response",
                desc: `NexAPI returned HTTP ${response.status} instead of JSON.`,
                content: null
            };
        }

        const result = await response.json().catch(() => null);

        if (
            !result ||
            typeof result.error !== "boolean"
        ) {
            return {
                error: true,
                status: response.ok ? 502 : response.status,
                title: "Invalid API Response",
                desc: `NexAPI returned an invalid response (HTTP ${response.status}).`,
                content: null
            };
        }

        if (!response.ok && !result.error) {
            throw new Error(
                `Unexpected NexAPI status: ${response.status}`
            );
        }

        return response.ok ? result : { ...result, status: response.status };
    } catch (error) {
        log.error(`NexAPI request failed: ${endpoint}`, error);

        const timedOut = error.name === "TimeoutError";

        return {
            error: true,
            status: timedOut ? 504 : 503,
            title: timedOut ? "Gateway Timeout" : "Service Unavailable",
            desc: timedOut ? "NexAPI did not respond within 10 seconds." : "Could not communicate with NexAPI.",
            content: null
        };
    }
};

export const getAPI = async function (endpoint) {
    return await requestAPI(endpoint, {}, "GET");
};

export const queryAPI = async function (endpoint, data = {}) {
    return await requestAPI(endpoint, data, "QUERY");
};

export const postAPI = async function (endpoint, data = {}) {
    return await requestAPI(endpoint, data, "POST");
};

export const patchAPI = async function (endpoint, data = {}) {
    return await requestAPI(endpoint, data, "PATCH");
};

export const delAPI = async function (endpoint, data = {}) {
    return await requestAPI(endpoint, data, "DELETE");
};