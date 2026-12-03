<script>
    let { data, form } = $props();

    let values = $state({});
    let confirmReset = $state(false);

    $effect(() => {
        const updated = {};

        for (const entry of data.entries) {
            updated[entry.key] = entry.value;
        }

        values = updated;
    });

    let dirty = $derived.by(() => {
        for (const entry of data.entries) {
            if (values[entry.key] !== entry.value) {
                return true;
            }
        }

        return false;
    });

    const discardChanges = function () {
        const updated = {};

        for (const entry of data.entries) {
            updated[entry.key] = entry.value;
        }

        values = updated;
    };
</script>

<svelte:head>
    <title>Settings | Nexint Dashboard</title>
</svelte:head>

<div class="page">
    <header>
        <h1>Settings</h1>
        <p>
            Manage your preferences across the Nexint network.
        </p>
    </header>

    {#if form?.success}
        <div class="message success" role="status">
            {form.message}
        </div>
    {:else if form?.error}
        <div class="message error" role="alert">
            {form.message}
        </div>
    {/if}

    {#if data.available}
        <form method="POST" action="?/save">
            <section class="panel">
                <div class="panel-heading">
                    <h2>Account preferences</h2>
                    <p>
                        These settings are shared across
                        supported Nexint bots.
                    </p>
                </div>

                {#each data.entries as entry}
                    <div class="setting">
                        <div class="setting-info">
                            <h3>{entry.name}</h3>
                            <p>{entry.desc}</p>
                        </div>

                        {#if entry.type === "boolean"}
                            <input
                                type="hidden"
                                name={entry.key}
                                value={String(values[entry.key] ?? entry.value)}
                            />

                            <button
                                type="button"
                                class="switch"
                                class:enabled={values[entry.key] === true}
                                role="switch"
                                aria-label={entry.name}
                                aria-checked={values[entry.key] === true}
                                onclick={() => {
                                    values[entry.key] =
                                        !values[entry.key];
                                }}
                            >
                                <span></span>
                            </button>
                        {:else}
                            <small>Unsupported setting type</small>
                        {/if}
                    </div>
                {/each}
            </section>

            <div class="actions">
                <div class="save-status">
                    {#if dirty}
                        <span class="unsaved">
                            Unsaved changes
                        </span>
                    {:else}
                        <span>All changes saved</span>
                    {/if}
                </div>

                <button
                    type="button"
                    disabled={!dirty}
                    onclick={discardChanges}
                >
                    Discard
                </button>

                <button
                    type="submit"
                    class="primary"
                    disabled={!dirty}
                >
                    Save changes
                </button>
            </div>
        </form>

        <section class="panel reset-panel">
            <div class="panel-heading">
                <h2>Reset preferences</h2>
                <p>
                    Restore all account preferences to
                    their default values.
                </p>
            </div>

            {#if confirmReset}
                <div class="confirmation">
                    <p>
                        Are you sure you want to reset
                        all your preferences?
                    </p>

                    <form method="POST" action="?/reset">
                        <button
                            type="button"
                            onclick={() => confirmReset = false}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            class="danger"
                        >
                            Confirm reset
                        </button>
                    </form>
                </div>
            {:else}
                <button
                    type="button"
                    class="danger"
                    onclick={() => confirmReset = true}
                >
                    Reset preferences
                </button>
            {/if}
        </section>
    {:else}
        <section class="panel unavailable">
            <h2>Settings unavailable</h2>
            <p>
                Your preferences could not be retrieved.
                Please try again later.
            </p>

            <a href="/dashboard/settings" data-sveltekit-reload>
                Retry
            </a>
        </section>
    {/if}

    <footer>
        Powered by NexAPIv2 · Nexint Network
    </footer>
</div>

<style>
    .page {
        display: flex;
        flex-direction: column;
        gap: 24px;
        max-width: 1000px;
    }

    h1 {
        font-size: 30px;
        font-weight: 650;
        letter-spacing: -1px;
    }

    h2 {
        font-size: 18px;
        font-weight: 600;
    }

    h3 {
        font-size: 14px;
        font-weight: 600;
    }

    p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 13px;
        line-height: 1.6;
    }

    .panel {
        padding: 24px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .panel-heading {
        margin-bottom: 24px;
    }

    .setting {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;

        padding: 20px 0;
        border-top: 1px solid var(--border);
    }

    .setting:last-child {
        padding-bottom: 0;
    }

    .setting-info {
        min-width: 0;
    }

    .switch {
        display: flex;
        align-items: center;

        width: 46px;
        height: 26px;
        padding: 3px;
        flex-shrink: 0;

        background: #424854;
        border: none;
        border-radius: 20px;

        cursor: pointer;
        transition: background 150ms ease;
    }

    .switch span {
        width: 20px;
        height: 20px;

        background: white;
        border-radius: 50%;

        transition: transform 150ms ease;
    }

    .switch.enabled {
        background: var(--accent);
    }

    .switch.enabled span {
        transform: translateX(20px);
    }

    .actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        gap: 12px;
        margin-top: 16px;
    }

    .save-status {
        margin-right: auto;
        color: var(--text-muted);
        font-size: 12px;
    }

    .unsaved {
        color: #f5c542;
    }

    button:disabled {
        opacity: 0.4;
        cursor: not-allowed;
    }

    .primary {
        background: var(--accent);
        color: var(--background);
        border-color: var(--accent);
        font-weight: 600;
    }

    .primary:hover:not(:disabled) {
        background: var(--accent-hover);
    }

    .danger {
        color: var(--danger);
        background: #ed647510;
        border-color: #ed647544;
    }

    .danger:hover {
        background: #ed647525;
    }

    .confirmation {
        display: flex;
        flex-direction: column;
        gap: 16px;
    }

    .confirmation form {
        display: flex;
        gap: 8px;
    }

    .message {
        padding: 14px 18px;
        border: 1px solid var(--border);
        border-radius: 8px;
        font-size: 13px;
    }

    .message.success {
        color: var(--accent);
        background: var(--accent-muted);
        border-color: #39c5bb44;
    }

    .message.error {
        color: var(--danger);
        background: #ed647510;
        border-color: #ed647544;
    }

    .unavailable a {
        display: inline-block;
        margin-top: 16px;
        color: var(--accent);
    }

    footer {
        padding: 16px 0;
        border-top: 1px solid var(--border);
        color: var(--text-muted);
        font-size: 12px;
    }

    @media (max-width: 600px) {
        .panel {
            padding: 18px;
        }

        .actions {
            flex-wrap: wrap;
        }

        .save-status {
            width: 100%;
        }
    }
</style>