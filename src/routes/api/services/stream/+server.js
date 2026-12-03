
import {
    formatServices
} from "#lib/server/api/services.js";

const apiServer = process.env.SERVER_URL ?? "";
const apiToken = process.env.SERVER_TOKEN ?? "";
const header = process.env.SERVER_HEADER ?? "";

export const GET = async function ({ locals, request, url }) {
    if (!locals.user) {
        return new Response("Unauthorized", {
            status: 401
        });
    }

    const isAdmin =
        locals.isAdmin &&
        url.searchParams.get("details") === "true";

    const abort = new AbortController();

    const disconnect = function () {
        abort.abort();
    };

    request.signal.addEventListener(
        "abort",
        disconnect,
        { once: true }
    );

    if (request.signal.aborted) {
        abort.abort();
    }

    // Limit stream lifetime so reconnects revalidate the session.
    const lifetime = Math.min(
        300000,
        locals.user.expires - Date.now()
    );

    if (lifetime <= 0) {
        request.signal.removeEventListener("abort", disconnect);

        return new Response("Session expired", {
            status: 401
        });
    }

    const expiry = setTimeout(disconnect, lifetime);

    const cleanup = function () {
        clearTimeout(expiry);

        request.signal.removeEventListener(
            "abort",
            disconnect
        );

        abort.abort();
    };

    let upstream;

    const timeout = setTimeout(disconnect, 10000);

    try {
        upstream = await fetch(
            apiServer.replace(/\/+$/, "") +
            "/api/v1/services/stream",
            {
                method: "POST",
                headers: {
                    "Authorization": header,
                    "Content-Type": "application/json",
                    "Accept": "text/event-stream"
                },
                body: JSON.stringify({
                    token: apiToken
                }),
                signal: abort.signal,
                redirect: "error",
                cache: "no-store"
            }
        );
    } catch (error) {
        cleanup();

        return new Response("NexAPI unavailable", {
            status: 503
        });
    } finally {
        clearTimeout(timeout);
    }

    if (
        !upstream.ok ||
        !upstream.body ||
        !upstream.headers.get("content-type")
            ?.startsWith("text/event-stream")
    ) {
        cleanup();

        return new Response("Stream unavailable", {
            status: 502
        });
    }

    const reader = upstream.body.getReader();

    const decoder = new TextDecoder();
    const encoder = new TextEncoder();

    let buffer = "";

    const stream = new ReadableStream({
        async pull(controller) {
            try {
                const { done, value } = await reader.read();

                if (done) {
                    cleanup();
                    controller.close();
                    return;
                }

                buffer += decoder.decode(value, {
                    stream: true
                });

                if (buffer.length > 1048576) {
                    throw new Error("SSE buffer limit exceeded.");
                }

                let index;

                while ((index = buffer.indexOf("\n\n")) !== -1) {
                    const message = buffer.slice(0, index);

                    buffer = buffer.slice(index + 2);

                    if (message.startsWith(":")) {
                        controller.enqueue(
                            encoder.encode(": keepalive\n\n")
                        );

                        continue;
                    }

                    const line = message
                        .split("\n")
                        .find(line => line.startsWith("data: "));

                    if (!line) continue;

                    const services = JSON.parse(line.slice(6));

                    const filtered = formatServices({
                        error: false,
                        content: services
                    }, isAdmin);

                    controller.enqueue(
                        encoder.encode(
                            "event: services\n" +
                            `data: ${JSON.stringify(filtered)}\n\n`
                        )
                    );
                }
            } catch (error) {
                cleanup();
                controller.error(error);
            }
        },

        async cancel() {
            cleanup();

            try {
                await reader.cancel();
            } catch {
                // Connection already closed.
            }
        }
    });

    return new Response(stream, {
        headers: {
            "Content-Type": "text/event-stream; charset=utf-8",
            "Cache-Control": "private, no-store, no-transform",
            "X-Accel-Buffering": "no"
        }
    });
};
