<script>
    let {
        services = [],
        available = false,
        isAdmin = false,
        live = false,
    } = $props();

    let connected = $derived(
        services.filter((service) => service.status === "online").length,
    );

    let disconnected = $derived(
        services.filter((service) => service.status === "disconnected").length,
    );

    let stale = $derived(
        services.filter((service) => service.status === "stale").length,
    );

    const formatMemory = function (bytes) {
        if (bytes == null) return "Unavailable";

        const value = Number(bytes);

        if (!Number.isFinite(value)) {
            return "Unavailable";
        }

        return `${(value / 1024 / 1024).toFixed(1)} MiB`;
    };

    const formatUptime = function (seconds) {
        if (seconds == null) return "Unavailable";

        const value = Number(seconds);

        if (!Number.isFinite(value) || value < 0) {
            return "Unavailable";
        }

        const days = Math.floor(value / 86400);
        const hours = Math.floor(value / 3600) % 24;
        const minutes = Math.floor(value / 60) % 60;

        if (days > 0) {
            return `${days}d ${hours}h ${minutes}m`;
        }

        if (hours > 0) {
            return `${hours}h ${minutes}m`;
        }

        return `${minutes}m`;
    };

    const formatHeartbeat = function (value) {
        if (value == null) return "Unavailable";

        const date = new Date(Number(value));

        if (Number.isNaN(date.getTime())) {
            return "Unavailable";
        }

        return date.toISOString().slice(11, 19) + " UTC";
    };

    const statusLabel = function (status) {
        switch (status) {
            case "online":
                return "Connected";

            case "stale":
                return "Stale";

            case "disconnected":
                return "Disconnected";

            default:
                return "Unavailable";
        }
    };
</script>

<section>
    <div class="heading">
        <div>
            <h2>Service status</h2>
            <p>
                {#if live}
                    <span class="live-indicator">● Live</span>
                    · Event-driven monitoring
                {:else}
                    Periodic service monitoring
                {/if}
            </p>
        </div>

        <span class="summary">
            {#if available}
                {connected}/{services.length} connected
            {:else}
                Status unavailable
            {/if}
        </span>
    </div>

    {#if isAdmin && available}
        <div class="service-stats">
            <article>
                <small>Registered</small>
                <strong>{services.length}</strong>
            </article>

            <article>
                <small>Connected</small>
                <strong class="connected-value">
                    {connected}
                </strong>
            </article>

            <article>
                <small>Disconnected</small>
                <strong>{disconnected}</strong>
            </article>

            <article>
                <small>Stale</small>
                <strong>{stale}</strong>
            </article>
        </div>
    {/if}

    <div class="services">
        {#each services as service (service.id)}
            <article class="service">
                <div class="service-header">
                    <div class="service-icon" style:--bot-color={service.color}>
                        ◆
                    </div>

                    <div class="identity">
                        <strong>{service.name}</strong>
                        <small>Lumina application</small>
                    </div>

                    <div
                        class="status"
                        class:online={service.status === "online"}
                        class:stale={service.status === "stale"}
                        class:disconnected={service.status === "disconnected"}
                    >
                        <span class="dot"></span>
                        {statusLabel(service.status)}
                    </div>
                </div>

                {#if isAdmin && service.instances.length}
                    {#each service.instances as instance}
                        <div class="instance">
                            <div class="metrics">
                                <div>
                                    <small>Memory</small>
                                    <strong>
                                        {formatMemory(instance.memory)}
                                    </strong>
                                </div>

                                <div>
                                    <small>Uptime</small>
                                    <strong>
                                        {formatUptime(instance.uptime)}
                                    </strong>
                                </div>

                                <div>
                                    <small>Application</small>
                                    <strong>
                                        v{instance.version ?? "Unknown"}
                                    </strong>
                                </div>

                                <div>
                                    <small>Framework</small>
                                    <strong>
                                        {instance.framework ?? "Unknown"}
                                        {instance.frameworkVersion ?? ""}
                                    </strong>
                                </div>
                                {#if instance.discord}
                                    <div>
                                        <small>Servers</small>
                                        <strong>
                                            {instance.discord.guilds.toLocaleString()}
                                        </strong>
                                    </div>

                                    <div>
                                        <small>Members</small>
                                        <strong>
                                            {instance.discord.members.toLocaleString()}
                                        </strong>
                                    </div>

                                    <div>
                                        <small>Clusters</small>
                                        <strong>
                                            {instance.discord.clusters}
                                        </strong>
                                    </div>
                                {/if}
                            </div>

                            <div class="instance-footer">
                                <span>
                                    PID: {instance.pid ?? "Unknown"}
                                </span>

                                <span>
                                    Heartbeat:
                                    {formatHeartbeat(instance.lastHeartbeat)}
                                </span>
                            </div>
                        </div>
                    {/each}
                {/if}

                {#if isAdmin}
                    {@const maintenance = service.instances.find(instance => instance.maintenance?.active)?.maintenance}
                    {#if maintenance}
                        <p class="note" role="status">
                            {maintenance.time > 0 ? `Maintenance scheduled for ${new Date(maintenance.time * 1000).toLocaleTimeString()}` : "Restarting now"}
                        </p>
                    {/if}
                    <form
                        method="POST"
                        action="?/manageService"
                        class="service-actions"
                        onsubmit={(event) => {
                            if (!confirm(maintenance && event.submitter?.value === "restart" ? `Restart ${service.name} immediately?` : `Manage ${service.name}?`)) {
                                event.preventDefault();
                            }
                        }}
                    >
                        <input type="hidden" name="name" value={service.name} />

                        {#if !maintenance}
                            <div class="maintenance-fields">
                                <label>
                                    <span>Delay (seconds)</span>
                                    <input type="number" name="time" min="0" max="86400" value="60" />
                                </label>
                                <label>
                                    <span>Maintenance message</span>
                                    <input name="message" placeholder="Optional message" />
                                </label>
                            </div>
                        {/if}
                        <div class="action-buttons">
                            {#each ["restart", "refresh", "reload"] as action}
                                <button
                                    type="submit"
                                    name="action"
                                    value={action}
                                    disabled={service.status !== "online" || (maintenance && action !== "restart")}
                                >
                                    {maintenance && action === "restart" ? "Restart now" : action}
                                </button>
                            {/each}
                        </div>
                    </form>
                {/if}
            </article>
        {/each}
    </div>

    <p class="note">
        Connection status reflects Prism's connection to NexAPI, not Discord
        gateway readiness.
        {#if isAdmin}
            Memory and uptime refer to the Prism parent process.
        {/if}
    </p>
</section>

<style>
    .service-stats {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
        margin-bottom: 20px;
    }

    .service-stats article {
        display: flex;
        flex-direction: column;
        gap: 10px;
        padding: 18px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .service-stats strong {
        font-size: 26px;
        font-weight: 650;
    }

    .connected-value {
        color: #72c472;
    }

    @media (max-width: 700px) {
        .service-stats {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }

    .live-indicator {
        color: #72c472;
        font-weight: 600;
    }

    .service-actions {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid var(--border);
    }

    .maintenance-fields {
        display: grid;
        grid-template-columns: minmax(0, 120px) minmax(0, 1fr);
        gap: 12px;
        margin-bottom: 4px;
    }

    .maintenance-fields label {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
        color: var(--text-secondary);
        font-size: 11px;
    }

    .maintenance-fields input {
        box-sizing: border-box;
        width: 100%;
        min-width: 0;
        padding: 9px 10px;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        background: var(--surface);
        color: var(--text);
        font: inherit;
        font-size: 13px;
    }

    .action-buttons {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
    }

    .service-actions button {
        min-width: 0;
        padding: 10px 4px;
        font-size: 11px;
        text-transform: capitalize;
    }

    .service-actions button[value="restart"] {
        color: var(--danger);
    }

    @media (max-width: 420px) {
        .maintenance-fields {
            grid-template-columns: 1fr;
        }
    }

    .service-actions button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    .heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 16px;
    }

    h2 {
        font-size: 19px;
        font-weight: 600;
    }

    .heading p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 13px;
    }

    .summary {
        color: var(--text-secondary);
        font-size: 12px;
    }

    .services {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }

    .service {
        min-width: 0;
        padding: 18px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .service-header {
        display: flex;
        align-items: center;
        gap: 12px;
    }

    .service-icon {
        display: grid;
        place-items: center;
        width: 42px;
        height: 42px;
        flex-shrink: 0;
        border-radius: 10px;
        color: var(--bot-color);
        background: color-mix(in srgb, var(--bot-color) 12%, transparent);
    }

    .identity {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
    }

    .identity strong {
        font-size: 14px;
    }

    small {
        color: var(--text-muted);
        font-size: 11px;
    }

    .status {
        display: flex;
        align-items: center;
        gap: 6px;
        color: var(--text-muted);
        font-size: 11px;
        white-space: nowrap;
    }

    .dot {
        width: 7px;
        height: 7px;
        border-radius: 50%;
        background: currentColor;
    }

    .status.online {
        color: #72c472;
    }

    .status.stale {
        color: #f5c542;
    }

    .status.disconnected {
        color: var(--danger);
    }

    .instance {
        margin-top: 16px;
        padding-top: 16px;
        border-top: 1px solid var(--border);
    }

    .metrics {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
    }

    .metrics > div {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .metrics strong {
        font-size: 13px;
        font-weight: 550;
        overflow-wrap: anywhere;
    }

    .instance-footer {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 8px;
        margin-top: 16px;
        color: var(--text-muted);
        font-size: 10px;
    }

    .note {
        margin-top: 10px;
        color: var(--text-muted);
        font-size: 11px;
        line-height: 1.6;
    }

    @media (max-width: 850px) {
        .services {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 500px) {
        .heading {
            align-items: flex-start;
            flex-direction: column;
        }
    }
</style>
