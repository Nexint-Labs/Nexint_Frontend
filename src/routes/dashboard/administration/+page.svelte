<script>
    import { invalidate } from "$app/navigation";
    import { enhance } from "$app/forms";

    let restarting = $state(false);

    import LiveServices from "#lib/components/LiveServices.svelte";

    let { data, form } = $props();

    let refreshing = $state(false);

    const refresh = async function () {
        if (refreshing) return;

        refreshing = true;

        try {
            await invalidate("nexint:administration");
        } catch (error) {
            console.error("Administration refresh failed:", error);
        } finally {
            refreshing = false;
        }
    };
</script>

<svelte:head>
    <title>Administration | Nexint Dashboard</title>
</svelte:head>

<div class="page">
    <header class="page-header">
        <div>
            <span class="eyebrow">NEXINT CONTROL PANEL</span>

            <h1>Administration</h1>

            <p>Manage Nexint infrastructure and connected applications.</p>
        </div>

        <div class="header-actions">
            <a href="/dashboard/administration/guilds" class="guild-link">
                Guild Directory
            </a>
            <button
                type="button"
                onclick={refresh}
                disabled={refreshing || restarting}
            >
                {#if refreshing}
                    Refreshing...
                {:else}
                    Refresh
                {/if}
            </button>


        </div>
    </header>

    <div class="notice">
        <strong>Administrator access</strong>

        <p>
            Lifecycle operations affect running applications. Restarting or
            refreshing a service may temporarily interrupt its availability.
        </p>
    </div>

    {#if form?.serviceError}
        <div class="feedback failure" role="alert">
            {form.serviceError}
            {#if form.serviceErrors?.length}
                <ul class="error-details">
                    {#each form.serviceErrors as entry}
                        <li><strong>{entry.name}:</strong> {entry.detail}</li>
                    {/each}
                </ul>
            {/if}
        </div>
    {:else if form?.serviceSuccess}
        <div class="feedback success" role="status">
            {form.serviceSuccess}
        </div>
    {/if}

    {#if form?.serviceResults?.length}
        <div class="feedback" role="status">
            <strong>Operation results</strong>
            <ul class="error-details">
                {#each form.serviceResults as entry}
                    <li><strong>{entry.name}</strong> — {entry.state}: {entry.detail ?? "No additional details."}</li>
                {/each}
            </ul>
        </div>
    {/if}

    <section class="control-plane">
        <h2>Bulk maintenance</h2>
        <p>Restart all eligible online services. Older applications may restart immediately.</p>

        <form
            method="POST"
            action="?/restartAll"
            class="bulk-restart"
            use:enhance={({ cancel }) => {
                if (
                    restarting ||
                    !confirm("Restart all eligible online services? Older bots may restart immediately.")
                ) {
                    cancel();
                    return;
                }

                restarting = true;

                return async ({ update }) => {
                    try {
                        await update();
                    } finally {
                        restarting = false;
                    }
                };
            }}
        >
            <label>
                <span>Delay (seconds)</span>
                <input type="number" name="time" min="0" max="86400" value="60" />
            </label>
            <label>
                <span>Maintenance message</span>
                <input name="message" placeholder="Optional message" />
            </label>
            <button
                type="submit"
                class="restart-all"
                disabled={restarting ||
                    refreshing ||
                    !data.servicesAvailable}
            >
                {#if restarting}
                    Dispatching...
                {:else}
                    Restart All
                {/if}
            </button>
        </form>
    </section>

    <section class="control-plane">
        <h2>Control Plane</h2>

        <p>
            Manage the infrastructure responsible for coordinating connected
            applications.
        </p>

        <div class="control-actions">
            <form
                method="POST"
                action="?/restartNexAPI"
                use:enhance={({ cancel }) => {
                    if (!confirm("Restart NexAPI?")) {
                        cancel();
                        return;
                    }

                    return async ({ update }) => {
                        await update({
                            invalidateAll: false,
                        });
                    };
                }}
            >
                <button type="submit" class="restart-all">
                    Restart NexAPI
                </button>
            </form>

            <form
                method="POST"
                action="?/restartFrontend"
                use:enhance={({ cancel }) => {
                    if (!confirm("Restart Nexint Dashboard?")) {
                        cancel();
                        return;
                    }

                    return async ({ update }) => {
                        await update({
                            invalidateAll: false,
                        });
                    };
                }}
            >
                <button type="submit" class="restart-all">
                    Restart Dashboard
                </button>
            </form>
        </div>
    </section>

    <LiveServices
        services={data.services}
        available={data.servicesAvailable}
        isAdmin={true}
        onRefresh={refresh}
    />

    <footer>Powered by NexAPIv2 · Nexint Infrastructure</footer>
</div>

<style>
    .guild-link {
        padding: 9px 14px;
        color: var(--text);
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        text-decoration: none;
        font-size: 13px;
        display: inline-flex;
        align-items: center;
        box-sizing: border-box;
        height: 40px;
    }

    .guild-link:hover {
        color: var(--accent);
        border-color: var(--accent);
    }
    .control-plane {
        padding: 20px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .control-plane h2 {
        font-size: 16px;
        font-weight: 600;
    }

    .control-plane p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 13px;
    }

    .control-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 16px;
    }

    .header-actions {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
    }

    .header-actions button {
        box-sizing: border-box;
        height: 40px;
        font-size: 13px;
    }

    .bulk-restart {
        display: grid;
        grid-template-columns: minmax(0, 140px) minmax(0, 1fr) auto;
        align-items: end;
        gap: 12px;
        margin-top: 16px;
    }

    .bulk-restart label {
        display: flex;
        flex-direction: column;
        gap: 6px;
        min-width: 0;
        font-size: 11px;
        color: var(--text-secondary);
    }

    .bulk-restart input {
        box-sizing: border-box;
        min-width: 0;
        width: 100%;
        padding: 9px 10px;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        background: var(--surface);
        color: var(--text);
        font-size: 13px;
        height: 40px;
    }

    .bulk-restart button {
        box-sizing: border-box;
        height: 40px;
        white-space: nowrap;
    }

    @media (max-width: 600px) {
        .bulk-restart {
            grid-template-columns: 1fr;
        }
    }

    .restart-all {
        color: var(--danger);
        border: 1px solid var(--danger);
    }

    .page {
        display: flex;
        flex-direction: column;
        gap: 28px;
    }

    .page-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 20px;
    }

    .eyebrow {
        color: var(--accent);
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 1.5px;
    }

    h1 {
        margin-top: 8px;
        font-size: 30px;
        font-weight: 650;
    }

    .page-header p {
        margin-top: 8px;
        color: var(--text-secondary);
        font-size: 14px;
    }

    .notice {
        padding: 18px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-left: 3px solid var(--accent);
        border-radius: var(--radius);
    }

    .notice strong {
        font-size: 14px;
    }

    .notice p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 13px;
        line-height: 1.6;
    }

    .feedback {
        padding: 14px 18px;
        border: 1px solid var(--border);
        border-radius: var(--radius);
        background: var(--surface);
        font-size: 13px;
    }

    .error-details {
        margin: 8px 0 0;
        padding-left: 20px;
        line-height: 1.6;
    }

    .failure {
        color: var(--danger);
    }

    .success {
        color: var(--accent);
    }

    footer {
        text-align: center;
        color: var(--text-muted);
        font-size: 11px;
        padding: 16px;
    }

    @media (max-width: 600px) {
        .page-header {
            align-items: flex-start;
            flex-direction: column;
        }
    }
</style>
