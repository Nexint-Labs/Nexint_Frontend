<script>
    let { data } = $props();

    let avatarURL = $derived.by(() => {
        if (!data.user.avatar) {
            return null;
        }

        return `https://cdn.discordapp.com/avatars/${data.user.id}/${data.user.avatar}.png?size=128`;
    });

    const formatDate = function (value) {
        if (value == null) {
            return "Unavailable";
        }

        const date = new Date(Number(value));

        if (Number.isNaN(date.getTime())) {
            return "Unavailable";
        }

        return date.toLocaleDateString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric"
        });
    };

    const formatDateTime = function (value) {
        if (value == null) {
            return "Unavailable";
        }

        const date = new Date(Number(value));

        if (Number.isNaN(date.getTime())) {
            return "Unavailable";
        }

        return date.toLocaleString(undefined, {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "numeric",
            minute: "2-digit"
        });
    };
</script>

<svelte:head>
    <title>Overview | Nexint Dashboard</title>
</svelte:head>

<div class="page">
    <header class="page-heading">
        <h1>Overview</h1>
        <p>Your personal Nexint dashboard.</p>
    </header>

    <section class="profile">
        <div class="avatar">
            {#if avatarURL}
                <img
                    src={avatarURL}
                    alt="Discord avatar"
                />
            {:else}
                {data.user.username.charAt(0).toUpperCase()}
            {/if}
        </div>

        <div class="profile-info">
            <span class="eyebrow">YOUR ACCOUNT</span>

            <h2>Welcome, {data.user.displayName}!</h2>

            <p>@{data.user.username}</p>

            <div class="roles">
                {#if data.isAdmin}
                    <span class="role admin">
                        Administrator
                    </span>
                {:else}
                    <span class="role">
                        Member
                    </span>
                {/if}

                <span class="role">
                    Discord connected
                </span>
            </div>
        </div>
    </section>

    <section class="analytics">
        <div class="section-heading">
            <div>
                <h2>Your activity</h2>
                <p>
                    Command statistics across the Nexint network.
                </p>
            </div>

            <span class="section-label">
                All bots
            </span>
        </div>

        {#if data.analytics}
            <div class="stats">
                <div class="stat">
                    <div class="stat-heading">
                        <span>Commands Used</span>
                        <span class="stat-icon">▥</span>
                    </div>

                    <strong class="stat-value accent">
                        {Number(data.analytics.value).toLocaleString()}
                    </strong>

                    <small>
                        Total tracked commands
                    </small>
                </div>

                <div class="stat">
                    <div class="stat-heading">
                        <span>First Recorded Activity</span>
                        <span class="stat-icon">◷</span>
                    </div>

                    <strong class="stat-value date">
                        {formatDate(data.analytics.registerDate)}
                    </strong>

                    <small>
                        Earliest recorded command
                    </small>
                </div>

                <div class="stat">
                    <div class="stat-heading">
                        <span>Last Active</span>
                        <span class="stat-icon">↗</span>
                    </div>

                    <strong class="stat-value date">
                        {formatDateTime(data.analytics.lastUsed)}
                    </strong>

                    <small>
                        Most recent recorded command
                    </small>
                </div>
            </div>
        {:else}
            <div class="empty-state">
                <div class="empty-icon">▥</div>

                {#if data.analyticsStatus === "opted_out"}
                    <h3>Analytics disabled</h3>
                    <p>
                        You have opted out of analytics tracking.
                        Your privacy preferences are respected.
                    </p>
                {:else if data.analyticsStatus === "not_found"}
                    <h3>No recorded activity</h3>
                    <p>
                        You have no recorded command activity yet.
                    </p>
                {:else}
                    <h3>Analytics unavailable</h3>
                    <p>
                        We couldn't retrieve your statistics.
                        Please try again later.
                    </p>
                {/if}
            </div>
        {/if}
    </section>

    <section class="details">
        <div class="section-heading">
            <div>
                <h2>Account details</h2>
                <p>Your connected Discord identity.</p>
            </div>
        </div>

        <div class="details-card">
            <div class="detail-row">
                <span>Display name</span>
                <strong>{data.user.displayName}</strong>
            </div>

            <div class="detail-row">
                <span>Username</span>
                <strong>@{data.user.username}</strong>
            </div>

            <div class="detail-row">
                <span>Discord ID</span>
                <strong class="mono">{data.user.id}</strong>
            </div>

            <div class="detail-row">
                <span>Authentication</span>

                <strong class="connected">
                    Discord OAuth2
                </strong>
            </div>

            <div class="detail-row">
                <span>Account role</span>

                {#if data.isAdmin}
                    <strong>Administrator</strong>
                {:else}
                    <strong>Member</strong>
                {/if}
            </div>
        </div>
    </section>

    <footer>
        Powered by NexAPIv2 · Nexint Network
    </footer>
</div>

<style>
    .page {
        display: flex;
        flex-direction: column;
        gap: 32px;
    }

    .page-heading h1 {
        font-size: 30px;
        font-weight: 650;
        letter-spacing: -1px;
    }

    .page-heading p,
    .section-heading p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 14px;
    }

    .profile {
        display: flex;
        align-items: center;
        gap: 24px;

        padding: 32px;

        background: linear-gradient(
            115deg,
            #1b3538,
            #1a2029 75%
        );

        border: 1px solid #314247;
        border-radius: var(--radius);
    }

    .avatar {
        display: grid;
        place-items: center;

        width: 96px;
        height: 96px;
        flex-shrink: 0;

        border-radius: 50%;
        border: 2px solid var(--accent);
        overflow: hidden;

        background: var(--accent-muted);
        color: var(--accent);

        font-size: 36px;
        font-weight: 700;
    }

    .avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .profile-info {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .eyebrow {
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 2px;
        color: var(--accent);
    }

    .profile-info h2 {
        margin: 8px 0 4px;
        font-size: 26px;
        letter-spacing: -0.6px;
    }

    .profile-info p {
        color: var(--text-secondary);
        font-size: 14px;
    }

    .roles {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
    }

    .role {
        padding: 5px 10px;

        background: #ffffff09;
        border: 1px solid #ffffff15;
        border-radius: 6px;

        color: var(--text-secondary);
        font-size: 11px;
    }

    .role.admin {
        background: var(--accent-muted);
        border-color: #39c5bb35;
        color: var(--accent);
    }

    .section-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;

        margin-bottom: 16px;
    }

    .section-heading h2 {
        font-size: 19px;
        font-weight: 600;
    }

    .section-label {
        padding: 6px 12px;

        border: 1px solid var(--border);
        border-radius: 6px;

        color: var(--text-secondary);
        font-size: 12px;
        white-space: nowrap;
    }

    .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
    }

    .stat {
        display: flex;
        flex-direction: column;
        gap: 16px;

        padding: 24px;

        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);

        transition: border-color 150ms ease;
    }

    .stat:hover {
        border-color: #39c5bb55;
    }

    .stat-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;

        color: var(--text-secondary);
        font-size: 13px;
    }

    .stat-icon {
        color: var(--accent);
        font-size: 20px;
    }

    .stat-value {
        font-size: 32px;
        font-weight: 650;
        letter-spacing: -1px;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }

    .stat-value.accent {
        color: var(--accent);
    }

    .stat-value.date {
        font-size: 20px;
        letter-spacing: -0.4px;
    }

    .stat small {
        margin-top: auto;
        color: var(--text-muted);
        font-size: 12px;
    }

    .details-card {
        padding: 8px 24px;

        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .detail-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;

        padding: 18px 0;

        border-bottom: 1px solid var(--border);
        font-size: 14px;
    }

    .detail-row:last-child {
        border-bottom: none;
    }

    .detail-row span {
        color: var(--text-secondary);
    }

    .detail-row strong {
        font-weight: 500;
        text-align: right;
        overflow-wrap: anywhere;
    }

    .connected {
        color: var(--accent);
    }

    .mono {
        font-family: monospace;
        font-size: 13px;
    }

    .empty-state {
        padding: 48px 24px;
        text-align: center;

        background: var(--surface);
        border: 1px dashed var(--border);
        border-radius: var(--radius);
    }

    .empty-icon {
        margin-bottom: 16px;
        font-size: 32px;
        color: var(--text-muted);
    }

    .empty-state h3 {
        margin-bottom: 8px;
        font-size: 18px;
    }

    .empty-state p {
        color: var(--text-secondary);
        font-size: 14px;
        line-height: 1.6;
    }

    footer {
        padding: 16px 0;

        border-top: 1px solid var(--border);
        color: var(--text-muted);
        font-size: 12px;
    }

    @media (max-width: 1100px) {
        .stats {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 760px) {
        .profile {
            padding: 24px;
            flex-direction: column;
            align-items: flex-start;
        }

        .profile-info h2 {
            font-size: 22px;
        }

        .section-heading {
            align-items: flex-start;
        }

        .stat {
            padding: 20px;
        }

        .detail-row {
            flex-wrap: wrap;
        }
    }
</style>