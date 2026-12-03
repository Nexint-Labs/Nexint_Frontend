
<script>
    let {
        notifications = [],
        status = "unavailable",
        form = null
    } = $props();

    let expanded = $state(false);

    let visibleNotifications = $derived.by(() => {
        if (expanded) {
            return notifications;
        }

        return notifications.slice(0, 5);
    });

    const formatDate = function (value) {
        const date = new Date(Number(value));

        if (Number.isNaN(date.getTime())) {
            return "Unknown date";
        }

        return date.toISOString()
            .slice(0, 16)
            .replace("T", " ") + " UTC";
    };
</script>

<section>
    <div class="heading">
        <div>
            <h2>
                Notifications

                {#if notifications.length}
                    <span class="count">
                        {notifications.length}
                    </span>
                {/if}
            </h2>

            <p>Important updates from the Nexint network.</p>
        </div>

        {#if status === "available" && notifications.length}
            <form method="POST" action="?/readNotifications">
                <button type="submit">
                    Mark all as read
                </button>
            </form>
        {/if}
    </div>

    {#if form?.error}
        <p class="message error" role="alert">
            {form.message}
        </p>
    {:else if form?.success}
        <p class="message success" role="status">
            {form.message}
        </p>
    {/if}

    {#if status === "opted_out"}
        <div class="empty">
            <h3>Notifications disabled</h3>
            <p>Your account is opted out of this service.</p>
        </div>
    {:else if status !== "available"}
        <div class="empty">
            <h3>Notifications unavailable</h3>
            <p>Could not retrieve notifications from NexAPI.</p>
        </div>
    {:else if !notifications.length}
        <div class="empty">
            <span class="empty-icon">✓</span>
            <h3>You're all caught up</h3>
            <p>You have no unread notifications.</p>
        </div>
    {:else}
        <div class="notifications">
            {#each visibleNotifications as notification}
                <article class="notification">
                    <div class="indicator"></div>

                    <div class="body">
                        <div class="metadata">
                            <span class="type">
                                {notification.type ?? "Update"}
                            </span>

                            <time>
                                {formatDate(notification.date)}
                            </time>
                        </div>

                        <h3>{notification.title}</h3>

                        <p class="content">
                            {notification.content}
                        </p>
                    </div>
                </article>
            {/each}
        </div>

        {#if notifications.length > 5}
            <button
                class="expand"
                type="button"
                onclick={() => expanded = !expanded}
            >
                {#if expanded}
                    Show less
                {:else}
                    Show all {notifications.length} notifications
                {/if}
            </button>
        {/if}
    {/if}
</section>

<style>
    .heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
        margin-bottom: 16px;
    }

    h2 {
        display: flex;
        align-items: center;
        gap: 10px;
        font-size: 19px;
        font-weight: 600;
    }

    .heading p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 13px;
    }

    .count {
        padding: 3px 8px;
        background: var(--accent-muted);
        color: var(--accent);
        border-radius: 6px;
        font-size: 11px;
    }

    button {
        font-size: 12px;
    }

    .notifications {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .notification {
        display: flex;
        align-items: flex-start;
        gap: 14px;
        padding: 18px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .indicator {
        width: 8px;
        height: 8px;
        flex-shrink: 0;
        margin-top: 5px;
        border-radius: 50%;
        background: var(--accent);
    }

    .body {
        flex: 1;
        min-width: 0;
    }

    .metadata {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 8px;
    }

    .type {
        color: var(--accent);
        font-size: 10px;
        font-weight: 600;
        text-transform: uppercase;
        letter-spacing: 0.8px;
    }

    time {
        color: var(--text-muted);
        font-size: 11px;
    }

    h3 {
        font-size: 14px;
        font-weight: 600;
        overflow-wrap: anywhere;
    }

    .content {
        margin-top: 8px;
        color: var(--text-secondary);
        font-size: 13px;
        line-height: 1.65;
        white-space: pre-wrap;
        overflow-wrap: anywhere;
    }

    .empty {
        padding: 32px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        text-align: center;
    }

    .empty p {
        margin-top: 8px;
        color: var(--text-secondary);
        font-size: 12px;
    }

    .empty-icon {
        display: block;
        margin-bottom: 12px;
        color: var(--accent);
        font-size: 26px;
    }

    .message {
        margin-bottom: 12px;
        font-size: 12px;
    }

    .message.error {
        color: var(--danger);
    }

    .message.success {
        color: var(--accent);
    }

    .expand {
        display: block;
        margin: 12px auto 0;
    }

    @media (max-width: 650px) {
        .heading {
            align-items: flex-start;
            flex-direction: column;
        }
    }
</style>
