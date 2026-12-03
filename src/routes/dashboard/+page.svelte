<script>
    import { onMount } from "svelte";
    import { invalidate } from "$app/navigation";

    import ServiceStatus from "#lib/components/ServiceStatus.svelte";
    import Notifications from "#lib/components/Notifications.svelte";

    let { data, form } = $props();

    let refreshing = $state(false);
    let liveServices = $state(null);
    let streamConnected = $state(false);

    const refresh = async function () {
        if (refreshing) return;

        refreshing = true;

        try {
            await invalidate("nexint:overview");
        } catch (error) {
            console.error("Overview refresh failed:", error);
        } finally {
            refreshing = false;
        }
    };

    onMount(() => {
        const events = new EventSource("/api/services/stream");

        events.onopen = function () {
            streamConnected = true;
        };

        events.addEventListener("services", (event) => {
            try {
                const services = JSON.parse(event.data);

                if (!Array.isArray(services)) return;

                liveServices = services;
                streamConnected = true;
            } catch (error) {
                console.error("Invalid service event:", error);
            }
        });

        events.onerror = function () {
            streamConnected = false;
            liveServices = null;

            void refresh();
        };

        const timer = setInterval(() => {
            if (document.visibilityState !== "visible") return;

            void refresh();
        }, 30000);

        return () => {
            events.close();
            clearInterval(timer);
        };
    });

    const formatNumber = function (value) {
        return Number(value ?? 0).toLocaleString();
    };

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
            day: "numeric",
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
            minute: "2-digit",
        });
    };

    let personal = $derived(data.analytics);
    let network = $derived(data.network);
</script>

<svelte:head>
    <title>Overview | Nexint Dashboard</title>
</svelte:head>

<div class="page">
    <!-- Welcome -->

    <header class="welcome">
        <div>
            <span class="eyebrow">NEXINT CONTROL PANEL</span>

            <h1>
                Welcome back, {data.user.displayName}!
            </h1>

            <p>Here's what's happening across the Nexint network.</p>
        </div>

        <a href="/dashboard/profile" class="profile-link">
            View profile
            <span>↗</span>
        </a>
    </header>

    <!-- Personal activity -->

    <section>
        <div class="section-heading">
            <div>
                <h2>Your activity</h2>
                <p>Your recorded usage across Nexint bots.</p>
            </div>

            <a href="/dashboard/analytics"> Detailed analytics ↗ </a>
        </div>

        {#if personal}
            <div class="stats">
                <article class="stat highlight">
                    <div class="stat-top">
                        <span>Commands used</span>
                        <span class="stat-icon">▥</span>
                    </div>

                    <strong class="stat-value">
                        {formatNumber(personal.value)}
                    </strong>

                    <small>Lifetime recorded commands</small>
                </article>

                <article class="stat">
                    <div class="stat-top">
                        <span>First activity</span>
                        <span class="stat-icon">◷</span>
                    </div>

                    <strong class="stat-date">
                        {formatDate(personal.registerDate)}
                    </strong>

                    <small>First recorded command</small>
                </article>

                <article class="stat">
                    <div class="stat-top">
                        <span>Last active</span>
                        <span class="stat-icon">↗</span>
                    </div>

                    <strong class="stat-date">
                        {formatDateTime(personal.lastUsed)}
                    </strong>

                    <small>Last recorded command</small>
                </article>
            </div>
        {:else}
            <div class="panel empty">
                {#if data.analyticsStatus === "opted_out"}
                    <h3>Analytics disabled</h3>
                    <p>Your analytics opt-out preference is respected.</p>
                {:else if data.analyticsStatus === "not_found"}
                    <h3>No activity recorded</h3>
                    <p>
                        There are no recorded commands associated with your
                        account yet.
                    </p>
                {:else}
                    <h3>Analytics unavailable</h3>
                    <p>Your personal statistics could not be retrieved.</p>
                {/if}
            </div>
        {/if}
    </section>

    <!-- Network statistics -->

    <section>
        <div class="section-heading">
            <div>
                <h2>Nexint network</h2>
                <p>Aggregate analytics across all tracked bots.</p>
            </div>

            <div class="refresh-controls">
                <span class="updated">
                    Checked {formatDateTime(data.updatedAt)}
                </span>

                <button type="button" onclick={refresh} disabled={refreshing}>
                    {#if refreshing}
                        Refreshing...
                    {:else}
                        Refresh
                    {/if}
                </button>
            </div>
        </div>

        {#if network}
            <div class="network-grid">
                <article class="network-stat">
                    <span>Total commands</span>
                    <strong>{formatNumber(network.totalCommands)}</strong>
                    <small>Lifetime recorded usage</small>
                </article>

                <article class="network-stat">
                    <span>Tracked users</span>
                    <strong>{formatNumber(network.totalUsers)}</strong>
                    <small>Distinct recorded users</small>
                </article>

                <article class="network-stat">
                    <span>Active users</span>
                    <strong>{formatNumber(network.activeUsers)}</strong>
                    <small>Active within 14 days</small>
                </article>

                <article class="network-stat">
                    <span>Commands · 24h</span>
                    <strong>{formatNumber(network.commands24h)}</strong>
                    <small>Last 24 hours</small>
                </article>
            </div>
        {:else}
            <div class="panel empty">
                <h3>Network statistics unavailable</h3>
                <p>NexAPI aggregate analytics could not be retrieved.</p>
            </div>
        {/if}
    </section>

    <!-- Registered services -->

    {#if form?.serviceError}
        <p role="alert" style="color: var(--danger)">
            {form.serviceError}
        </p>
    {:else if form?.serviceSuccess}
        <p role="status" style="color: var(--accent)">
            {form.serviceSuccess}
        </p>
    {/if}

    <ServiceStatus
        services={liveServices ?? data.services}
        available={liveServices !== null || data.servicesAvailable}
        isAdmin={data.isAdmin}
        live={streamConnected && liveServices !== null}
    />

    <!-- Recent activity -->

    <section>
        <div class="section-heading">
            <div>
                <h2>Activity timeline</h2>
                <p>Available milestones from your analytics record.</p>
            </div>
        </div>

        {#if personal}
            <div class="panel timeline">
                <div class="timeline-item">
                    <span class="timeline-dot"></span>

                    <div>
                        <strong>First recorded activity</strong>
                        <p>{formatDateTime(personal.registerDate)}</p>
                    </div>
                </div>

                <div class="timeline-item">
                    <span class="timeline-dot"></span>

                    <div>
                        <strong>Most recent activity</strong>
                        <p>{formatDateTime(personal.lastUsed)}</p>
                    </div>
                </div>

                <div class="timeline-item">
                    <span class="timeline-dot"></span>

                    <div>
                        <strong>Lifetime commands</strong>
                        <p>
                            {formatNumber(personal.value)}
                            recorded commands
                        </p>
                    </div>
                </div>
            </div>
        {:else}
            <div class="panel empty">
                <p>No activity milestones are currently available.</p>
            </div>
        {/if}
    </section>

    <!-- Quick access -->

    <section>
        <div class="section-heading">
            <div>
                <h2>Quick access</h2>
                <p>Jump directly into your dashboard.</p>
            </div>
        </div>

        <div class="quick-links">
            <a href="/dashboard/profile" class="quick-link">
                <span class="quick-icon">◎</span>
                <span>
                    <strong>Profile</strong>
                    <small>Account identity</small>
                </span>
                <span class="arrow">↗</span>
            </a>

            <a href="/dashboard/analytics" class="quick-link">
                <span class="quick-icon">▥</span>
                <span>
                    <strong>Analytics</strong>
                    <small>Usage and trends</small>
                </span>
                <span class="arrow">↗</span>
            </a>

            <a href="/dashboard/economy" class="quick-link">
                <span class="quick-icon">◈</span>
                <span>
                    <strong>Economy</strong>
                    <small>Wallet and inventory</small>
                </span>
                <span class="arrow">↗</span>
            </a>

            <a href="/dashboard/settings" class="quick-link">
                <span class="quick-icon">⚙</span>
                <span>
                    <strong>Settings</strong>
                    <small>Account preferences</small>
                </span>
                <span class="arrow">↗</span>
            </a>
        </div>
    </section>

    <!-- Notifications placeholder -->

    <Notifications
        notifications={data.notifications}
        status={data.notificationsStatus}
        {form}
    />

    <footer>Powered by NexAPIv2 · Nexint Network</footer>
</div>

<style>
    .page {
        display: flex;
        flex-direction: column;
        gap: 36px;
    }

    .welcome,
    .section-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
    }

    .welcome h1 {
        margin-top: 8px;
        font-size: 30px;
        font-weight: 650;
        letter-spacing: -1px;
    }

    .welcome p,
    .section-heading p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 13px;
    }

    .eyebrow {
        color: var(--accent);
        font-size: 10px;
        font-weight: 650;
        letter-spacing: 1.8px;
    }

    .profile-link,
    .section-heading > a {
        color: var(--accent);
        font-size: 12px;
        white-space: nowrap;
    }

    .section-heading {
        margin-bottom: 16px;
    }

    .section-heading h2 {
        font-size: 19px;
        font-weight: 600;
    }

    .updated,
    .service-count {
        color: var(--text-muted);
        font-size: 11px;
        white-space: nowrap;
    }

    .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
    }

    .stat,
    .network-stat,
    .panel {
        min-width: 0;
        padding: 22px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .stat {
        display: flex;
        flex-direction: column;
        gap: 14px;
    }

    .stat.highlight {
        background: linear-gradient(120deg, #1b3538, #20252e);
        border-color: #314247;
    }

    .stat-top {
        display: flex;
        justify-content: space-between;
        color: var(--text-secondary);
        font-size: 12px;
    }

    .stat-icon {
        color: var(--accent);
        font-size: 19px;
    }

    .stat-value,
    .network-stat strong {
        font-size: clamp(22px, 3vw, 30px);
        font-weight: 650;
        letter-spacing: -0.8px;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }

    .stat-value.date {
        font-size: 19px;
        letter-spacing: -0.3px;
    }

    .highlight .stat-value {
        color: var(--accent);
    }

    .stat small,
    .network-stat small {
        color: var(--text-muted);
        font-size: 11px;
    }

    .network-grid {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 12px;
    }

    .network-stat {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .network-stat > span {
        color: var(--text-secondary);
        font-size: 12px;
    }

    .network-stat strong {
        font-size: 24px;
    }

    .services {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }

    .service {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 16px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .service-icon {
        display: grid;
        place-items: center;
        width: 40px;
        height: 40px;
        flex-shrink: 0;
        border-radius: 10px;
        color: var(--bot-color);
        background: color-mix(in srgb, var(--bot-color) 12%, transparent);
    }

    .service-info {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
    }

    .service-info strong {
        font-size: 13px;
    }

    .service-info small {
        color: var(--text-muted);
        font-size: 11px;
    }

    .registered {
        color: var(--text-secondary);
        font-size: 10px;
        white-space: nowrap;
    }

    .disclaimer {
        margin-top: 10px;
        color: var(--text-muted);
        font-size: 11px;
    }

    .timeline {
        display: flex;
        flex-direction: column;
        gap: 22px;
    }

    .timeline-item {
        display: flex;
        align-items: flex-start;
        gap: 14px;
    }

    .timeline-dot {
        width: 9px;
        height: 9px;
        margin-top: 5px;
        flex-shrink: 0;
        border-radius: 50%;
        background: var(--accent);
    }

    .timeline-item strong {
        font-size: 13px;
    }

    .timeline-item p {
        margin-top: 4px;
        color: var(--text-secondary);
        font-size: 12px;
    }

    .quick-links {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 12px;
    }

    .quick-link {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 18px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        transition: border-color 150ms ease;
    }

    .quick-link:hover {
        border-color: var(--accent);
    }

    .quick-icon {
        display: grid;
        place-items: center;
        width: 38px;
        height: 38px;
        flex-shrink: 0;
        background: var(--accent-muted);
        color: var(--accent);
        border-radius: 9px;
        font-size: 18px;
    }

    .quick-link > span:nth-child(2) {
        display: flex;
        flex: 1;
        flex-direction: column;
        gap: 4px;
    }

    .quick-link strong {
        font-size: 13px;
    }

    .quick-link small {
        color: var(--text-muted);
        font-size: 11px;
    }

    .arrow {
        color: var(--text-muted);
    }

    .empty {
        text-align: center;
    }

    .empty h3 {
        font-size: 14px;
    }

    .empty p {
        margin-top: 8px;
        color: var(--text-secondary);
        font-size: 12px;
        line-height: 1.6;
    }

    .notification-empty {
        padding: 32px;
    }

    .notification-icon {
        display: block;
        margin-bottom: 12px;
        color: var(--text-muted);
        font-size: 28px;
    }

    footer {
        padding: 16px 0;
        border-top: 1px solid var(--border);
        color: var(--text-muted);
        font-size: 11px;
    }

    @media (max-width: 1050px) {
        .network-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }

        .stats {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 650px) {
        .welcome,
        .section-heading {
            align-items: flex-start;
            flex-direction: column;
        }

        .welcome h1 {
            font-size: 25px;
        }

        .services,
        .quick-links {
            grid-template-columns: 1fr;
        }

        .network-grid {
            grid-template-columns: 1fr 1fr;
        }
    }
    .refresh-controls {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
    }

    .refresh-controls button {
        padding: 6px 12px;
        font-size: 11px;
    }

    .refresh-controls button:disabled {
        opacity: 0.5;
        cursor: wait;
    }
</style>
