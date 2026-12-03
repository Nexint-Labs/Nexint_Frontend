<script>
    import { invalidate } from "$app/navigation";

    let { data } = $props();

    let refreshing = $state(false);

    const bots = [
        {
            id: "1459057307215331359",
            name: "Miku"
        },
        {
            id: "1502561636513480724",
            name: "Teto"
        },
        {
            id: "1566650242907119707",
            name: "Neru"
        },
        {
            id: "1462609882279575705",
            name: "Kanade"
        }
    ];

    const getBotName = function (botId) {
        const bot = bots.find(bot => bot.id === botId);

        return bot?.name ?? botId;
    };

    const formatDate = function (timestamp) {
        if (!timestamp) return "Unknown";

        return new Date(Number(timestamp)).toLocaleString();
    };

    const getIcon = function (guild) {
        if (!guild.icon) return null;

        return `https://cdn.discordapp.com/icons/${guild.guildId}/${guild.icon}.webp?size=64`;
    };

    const getURL = function (
        view,
        page = 0,
        guildId = null,
        botId = data.botId
    ) {
        const params = new URLSearchParams();

        params.set("view", view);
        params.set("page", String(page));

        if (botId) {
            params.set("botId", botId);
        }

        if (data.search && view !== "history") {
            params.set("search", data.search);
        }

        if (guildId && view === "history") {
            params.set("guildId", guildId);
        }

        return "/dashboard/administration/guilds?" +
            params.toString();
    };

    const refresh = async function () {
        if (refreshing) return;

        refreshing = true;

        try {
            await invalidate("nexint:guilds");
        } catch (error) {
            console.error("Guild directory refresh failed:", error);
        } finally {
            refreshing = false;
        }
    };

    let totalPages = $derived(
        Math.max(1, Math.ceil(data.total / data.pageSize))
    );
</script>

<svelte:head>
    <title>Guild Directory | Nexint Dashboard</title>
</svelte:head>

<div class="page">
    <header class="page-header">
        <div>
            <span class="eyebrow">
                NEXINT CONTROL PANEL
            </span>

            <h1>Guild Directory</h1>

            <p>
                Inspect connected Discord servers
                and guild membership history.
            </p>
        </div>

        <div class="header-actions">
            <a href="/dashboard/administration">
                Administration
            </a>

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
        </div>
    </header>

    <div class="tabs">
        <a
            href={getURL("active")}
            class:selected={data.view === "active"}
        >
            Active Guilds
        </a>

        <a
            href={getURL("departed")}
            class:selected={data.view === "departed"}
        >
            Departed Guilds
        </a>

        <a
            href={getURL("history")}
            class:selected={data.view === "history"}
        >
            History
        </a>
    </div>

    {#key data}
        <form method="GET" class="filters">
            <input
                type="hidden"
                name="view"
                value={data.view}
            />

            {#if data.view === "history"}
                <input
                    name="guildId"
                    placeholder="Filter by guild ID..."
                    value={data.guildId ?? ""}
                    maxlength="20"
                    aria-label="Guild ID"
                />
            {:else}
                <input
                    name="search"
                    placeholder="Search guild name or ID..."
                    value={data.search ?? ""}
                    maxlength="100"
                    aria-label="Search guilds"
                />
            {/if}

            <select
                name="botId"
                value={data.botId ?? ""}
                aria-label="Filter by bot"
            >
                <option value="">All bots</option>

                {#each bots as bot}
                    <option value={bot.id}>
                        {bot.name}
                    </option>
                {/each}
            </select>

            <button type="submit">
                Search
            </button>

            <a href={"/dashboard/administration/guilds?view=" + data.view}>
                Clear
            </a>
        </form>
    {/key}

    {#if !data.available}
        <div class="notice failure" role="alert">
            Could not retrieve guild information from NexAPI.
        </div>
    {:else}
        <div class="summary">
            <div>
                {#if data.view === "history"}
                    <span>Recorded Events</span>
                {:else}
                    <span>Matching Guild Records</span>
                {/if}

                <strong>{data.total.toLocaleString()}</strong>
            </div>

            <div>
                <span>Page</span>

                <strong>
                    {data.page + 1} / {totalPages}
                </strong>
            </div>
        </div>

        {#if data.view === "history"}
            <section class="history-directory">
                {#each data.events as event (event.id)}
                    <article class="history-row" class:joined={event.type === "join"} class:left={event.type === "leave"}>
                        <div class="event-icon">
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                                {#if event.type === "join"}
                                    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" />
                                {:else}
                                    <path d="M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M16 17l5-5-5-5M21 12H9" />
                                {/if}
                            </svg>
                        </div>
                        <div class="guild-info">
                            <div class="event-label">
                                {#if event.type === "join"}
                                    Joined Server
                                {:else}
                                    Left Server
                                {/if}
                            </div>
                            <strong>{event.guildName}</strong>
                            <span>{event.guildId}</span>
                            <span>Bot: {getBotName(event.botId)}</span>
                        </div>
                        <div class="event-time">{formatDate(event.timestamp)}</div>
                    </article>
                {:else}
                    <div class="empty">No guild events found.</div>
                {/each}
            </section>
        {:else}
            <section class="directory">
                {#each data.guilds as guild (guild.botId + ":" + guild.guildId)}
                    <article class="guild-row">
                        <div class="guild-icon">
                            {#if guild.icon}
                                <img
                                    src={getIcon(guild)}
                                    alt=""
                                    loading="lazy"
                                />
                            {:else}
                                {guild.name.slice(0, 2).toUpperCase()}
                            {/if}
                        </div>

                        <div class="guild-info">
                            <strong>{guild.name}</strong>

                            <span>{guild.guildId}</span>

                            <span>
                                {getBotName(guild.botId)}
                                · {guild.memberCount.toLocaleString()}
                                members
                            </span>

                            {#if guild.active}
                                <span>
                                    Joined: {formatDate(guild.joinedAt)}
                                </span>
                            {:else}
                                <span>
                                    Left: {formatDate(guild.leftAt)}
                                </span>
                            {/if}

                            <span>
                                Last seen: {formatDate(guild.lastSeen)}
                            </span>
                        </div>

                        <div class="guild-actions">
                            <div
                                class="status"
                                class:active={guild.active}
                                class:departed={!guild.active}
                            >
                                {#if guild.active}
                                    Active
                                {:else}
                                    Departed
                                {/if}
                            </div>

                            <a href={getURL(
                                "history",
                                0,
                                guild.guildId,
                                guild.botId
                            )}>
                                History
                            </a>
                        </div>
                    </article>
                {:else}
                    <div class="empty">
                        No guilds found.
                    </div>
                {/each}
            </section>
        {/if}

        <div class="pagination">
            {#if data.page > 0}
                <a href={getURL(
                    data.view,
                    data.page - 1,
                    data.guildId
                )}>
                    Previous
                </a>
            {/if}

            <span>
                Page {data.page + 1} of {totalPages}
            </span>

            {#if data.page + 1 < totalPages && data.page < 10000}
                <a href={getURL(
                    data.view,
                    data.page + 1,
                    data.guildId
                )}>
                    Next
                </a>
            {/if}
        </div>
    {/if}

    <footer>
        Powered by NexAPIv2 · Nexint Infrastructure
    </footer>
</div>

<style>
    .page {
        display: flex;
        flex-direction: column;
        gap: 24px;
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

    .header-actions,
    .filters,
    .tabs {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 10px;
    }

    a {
        color: var(--text-secondary);
        text-decoration: none;
        font-size: 13px;
    }

    a:hover {
        color: var(--accent);
    }

    .tabs {
        border-bottom: 1px solid var(--border);
    }

    .tabs a {
        padding: 12px 16px;
        border-bottom: 2px solid transparent;
    }

    .tabs a.selected {
        color: var(--accent);
        border-bottom-color: var(--accent);
    }

    .filters input,
    .filters select {
        padding: 10px 12px;
        background: var(--surface);
        color: var(--text);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        font-size: 13px;
    }

    .filters input {
        flex: 1;
        min-width: 180px;
    }

    .summary {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
    }

    .summary > div {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 20px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .summary span {
        color: var(--text-secondary);
        font-size: 12px;
    }

    .summary strong {
        font-size: 26px;
        font-weight: 600;
    }

    .directory {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        overflow: hidden;
    }

    .guild-row {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 18px;
        border-bottom: 1px solid var(--border);
    }

    .guild-row:last-child {
        border-bottom: none;
    }

    .guild-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 48px;
        height: 48px;
        background: var(--background);
        border: 1px solid var(--border);
        border-radius: 12px;
        overflow: hidden;
        font-size: 15px;
        font-weight: 600;
    }

    .guild-icon img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .guild-info {
        display: flex;
        flex: 1;
        min-width: 0;
        flex-direction: column;
        gap: 5px;
        overflow-wrap: anywhere;
    }

    .guild-info strong {
        font-size: 14px;
        font-weight: 600;
    }

    .guild-info span {
        color: var(--text-secondary);
        font-size: 12px;
    }

    .guild-actions {
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 10px;
    }

    .status {
        font-size: 12px;
        font-weight: 500;
    }

    .status.active {
        color: var(--accent);
    }

    .status.departed {
        color: var(--danger);
    }

    .pagination {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 20px;
        font-size: 13px;
        color: var(--text-secondary);
    }

    .pagination a {
        padding: 8px 12px;
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .notice,
    .empty {
        padding: 24px;
        font-size: 13px;
        color: var(--text-secondary);
    }

    .notice {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .failure {
        color: var(--danger);
    }

    footer {
        text-align: center;
        color: var(--text-muted);
        font-size: 11px;
        padding: 16px;
    }

    @media (max-width: 600px) {
        .page-header {
            flex-direction: column;
            align-items: flex-start;
        }

        .guild-row {
            flex-wrap: wrap;
        }

        .guild-actions {
            flex-direction: row;
            justify-content: flex-end;
            width: 100%;
        }
    }

    .history-directory {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .history-row {
        --event-color: var(--text-secondary);
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 20px;
        background: color-mix(in srgb, var(--surface) 92%, var(--event-color) 8%);
        border: 1px solid color-mix(in srgb, var(--event-color) 24%, var(--border));
        border-left: 4px solid var(--event-color);
        border-radius: var(--radius);
    }

    .history-row.joined {
        --event-color: #4ade80;
    }

    .history-row.left {
        --event-color: #f87171;
    }

    .event-icon {
        display: grid;
        place-items: center;
        width: 48px;
        height: 48px;
        flex-shrink: 0;
        color: var(--event-color);
        background: color-mix(in srgb, var(--event-color) 14%, transparent);
        border-radius: 12px;
    }

    .event-label {
        color: var(--event-color);
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.5px;
        text-transform: uppercase;
    }

    .history-row .guild-info strong {
        font-size: 16px;
    }

    .event-time {
        color: var(--text-secondary);
        font-size: 13px;
        text-align: right;
    }

    @media (max-width: 600px) {
        .history-row {
            flex-wrap: wrap;
            padding: 16px;
        }

        .event-time {
            width: 100%;
        }
    }
</style>