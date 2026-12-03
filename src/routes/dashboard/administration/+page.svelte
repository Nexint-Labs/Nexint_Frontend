
<script>
    import { invalidate } from "$app/navigation";

    import LiveServices from
        "#lib/components/LiveServices.svelte";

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

            <p>
                Manage Nexint infrastructure and connected
                applications.
            </p>
        </div>

        <button
            type="button"
            onclick={refresh}
            disabled={refreshing}
        >
            {#if refreshing}
                Refreshing...
            {:else}
                Refresh
            {/if}
        </button>
    </header>

    <div class="notice">
        <strong>Administrator access</strong>

        <p>
            Lifecycle operations affect running applications.
            Restarting or refreshing a service may temporarily
            interrupt its availability.
        </p>
    </div>

    {#if form?.serviceError}
        <div class="feedback failure" role="alert">
            {form.serviceError}
        </div>
    {:else if form?.serviceSuccess}
        <div class="feedback success" role="status">
            {form.serviceSuccess}
        </div>
    {/if}

    <LiveServices
        services={data.services}
        available={data.servicesAvailable}
        isAdmin={true}
        onRefresh={refresh}
    />

    <footer>
        Powered by NexAPIv2 · Nexint Infrastructure
    </footer>
</div>

<style>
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
