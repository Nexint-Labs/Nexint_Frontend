<script>
    import Chart from "#lib/components/charts/Chart.svelte";

    let { data } = $props();

    import {
        getBotName as resolveBotName,
        getBotColor as resolveBotColor,
    } from "#lib/config/bots.js";

    const getBotName = function (id) {
        return resolveBotName(data.bots, id);
    };

    const getBotColor = function (id) {
        return resolveBotColor(data.bots, id);
    };

    const palette = [
        "#39c5bb",
        "#f5c542",
        "#e85d75",
        "#8b8de8",
        "#579bfc",
        "#f49ac2",
        "#72c472",
        "#a0a0a0",
    ];

    const formatNumber = function (value) {
        if (value == null) {
            return "Unavailable";
        }

        return Number(value).toLocaleString();
    };

    const formatLabel = function (value, period) {
        const date = new Date(Number(value));

        if (period === "24h") {
            return date.toISOString().slice(11, 16);
        }

        return date.toISOString().slice(5, 10);
    };

    const filterURL = function (period, groupBy, botId = data.botId) {
        const params = new URLSearchParams({
            period,
            groupBy,
        });

        if (botId) {
            params.set("botId", botId);
        }

        return `/dashboard/analytics?${params}`;
    };

    let activityConfig = $derived.by(() => {
        if (!data.history) {
            return null;
        }

        const labels = data.history.history.map((entry) =>
            formatLabel(entry.date, data.period),
        );

        const datasets = [];

        if (data.groupBy !== "total" && data.history.series?.length) {
            let index = 0;

            for (const series of data.history.series) {
                let color = palette[index % palette.length];
                let label = series.key;

                if (data.groupBy === "bot") {
                    label = getBotName(series.key);
                    color = getBotColor(series.key);
                }

                datasets.push({
                    label,
                    data: series.history.map((entry) => Number(entry.value)),
                    borderColor: color,
                    backgroundColor: color,
                    borderWidth: 2,
                    tension: 0.3,
                    pointRadius: 2,
                    pointHoverRadius: 5,
                    fill: false,
                });

                index++;
            }
        } else {
            datasets.push({
                label: "Total commands",
                data: data.history.history.map((entry) => Number(entry.value)),
                borderColor: palette[0],
                backgroundColor: "#39c5bb18",
                borderWidth: 2,
                tension: 0.3,
                pointRadius: 2,
                pointHoverRadius: 5,
                fill: true,
            });
        }

        return {
            type: "line",
            data: {
                labels,
                datasets,
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,

                interaction: {
                    mode: "index",
                    intersect: false,
                },

                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#929baa",
                            usePointStyle: true,
                            padding: 20,
                        },
                    },
                },

                scales: {
                    x: {
                        grid: {
                            display: false,
                        },
                        ticks: {
                            color: "#929baa",
                            maxTicksLimit: 12,
                        },
                    },
                    y: {
                        beginAtZero: true,
                        grid: {
                            color: "#2a303a",
                        },
                        ticks: {
                            color: "#929baa",
                            precision: 0,
                        },
                    },
                },
            },
        };
    });

    let moduleConfig = $derived.by(() => {
        if (!data.modules?.modules?.length) {
            return null;
        }

        const labels = [];
        const values = [];
        const colors = [];

        let index = 0;

        for (const entry of data.modules.modules) {
            if (Number(entry.value) <= 0) {
                continue;
            }

            labels.push(entry.module);
            values.push(Number(entry.value));
            colors.push(palette[index % palette.length]);

            index++;
        }

        if (!values.length) {
            return null;
        }

        return {
            type: "doughnut",

            data: {
                labels,
                datasets: [
                    {
                        data: values,
                        backgroundColor: colors,
                        borderColor: "#191d25",
                        borderWidth: 3,
                    },
                ],
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "70%",

                plugins: {
                    legend: {
                        position: "bottom",
                        labels: {
                            color: "#929baa",
                            usePointStyle: true,
                            padding: 16,
                        },
                    },
                },
            },
        };
    });

    let metrics = $derived([
        {
            label: "Total Commands",
            value: data.usage?.totalCommands,
            desc: "Lifetime command activity",
        },
        {
            label: "Unique Users",
            value: data.usage?.totalUsers,
            desc: "Distinct tracked accounts",
        },
        {
            label: "Active Users",
            value: data.usage?.activeUsers,
            desc: "Within the last 14 days",
        },
        {
            label: "Recent Commands",
            value: data.usage?.commands24h,
            desc: "Current and previous 23 hours",
        },
        {
            label: "Servers",
            value: data.reach?.guilds,
            desc: "Connected guilds across online bots",
        },
        {
            label: "Member Reach",
            value: data.reach?.members,
            desc: "Combined server memberships",
        },
    ]);
</script>

<svelte:head>
    <title>Analytics | Nexint Dashboard</title>
</svelte:head>

<div class="page">
    <header class="heading">
        <div>
            {#if data.botId}
                <h1>{getBotName(data.botId)} Analytics</h1>
                <p>Monitor activity for {getBotName(data.botId)}.</p>
            {:else}
                <h1>Network Analytics</h1>
                <p>Monitor activity across the Nexint network.</p>
            {/if}
        </div>

        <a
            class="refresh"
            href={filterURL(data.period, data.groupBy)}
            data-sveltekit-reload
        >
            Refresh
        </a>
    </header>

    <div class="bot-selector">
        <a
            class="filter"
            class:active={!data.botId}
            href={filterURL(data.period, data.groupBy, null)}
        >
            All bots
        </a>

        {#each data.bots as bot}
            <a
                class="filter bot-filter"
                class:active={data.botId === bot.id}
                href={filterURL(data.period, data.groupBy, bot.id)}
            >
                <span class="dot" style:background={bot.color}></span>

                {bot.name}
            </a>
        {/each}
    </div>

    <div class="metrics">
        {#each metrics as metric}
            <div class="metric">
                <span>{metric.label}</span>

                <strong>
                    {formatNumber(metric.value)}
                </strong>

                <small>{metric.desc}</small>
            </div>
        {/each}
    </div>

    <section class="panel">
        <div class="panel-heading">
            <div>
                <h2>Command activity</h2>
                <p>
                    {#if data.botId}
                        Historical usage for {getBotName(data.botId)} · UTC
                    {:else}
                        Historical usage across all bots · UTC
                    {/if}
                </p>
            </div>

            <div class="filters">
                {#each ["24h", "7d", "30d"] as period}
                    <a
                        class="filter"
                        class:active={data.period === period}
                        href={filterURL(period, data.groupBy)}
                    >
                        {period}
                    </a>
                {/each}
            </div>
        </div>

        <div class="groupings">
            {#each [{ value: "total", label: "Total" }, { value: "bot", label: "By bot" }, { value: "module", label: "By module" }] as group}
                {#if group.value !== "bot" || !data.botId}
                    <a
                        class="filter"
                        class:active={data.groupBy === group.value}
                        href={filterURL(data.period, group.value)}
                    >
                        {group.label}
                    </a>
                {/if}
            {/each}
        </div>
        {#if activityConfig}
            <Chart config={activityConfig} height={340} />
        {:else}
            <div class="empty">Activity history is unavailable.</div>
        {/if}

        <p class="note">
            Historical coverage may be incomplete before analytics migration.
            The current interval is partial.
        </p>
    </section>

    <div class="lower-grid">
        <section class="panel">
            <div class="panel-heading">
                <div>
                    <h2>Module distribution</h2>
                    <p>Lifetime command usage</p>
                </div>
            </div>

            {#if moduleConfig}
                <Chart config={moduleConfig} height={340} />
            {:else}
                <div class="empty">Module statistics are unavailable.</div>
            {/if}
        </section>

        <section class="panel">
            <div class="panel-heading">
                <div>
                    <h2>Module breakdown</h2>
                    <p>Ranked by command usage</p>
                </div>
            </div>

            {#if data.modules?.modules?.length}
                <div class="module-list">
                    {#each data.modules.modules as entry, index}
                        {@const percentage =
                            (Number(entry.value) /
                                Math.max(1, Number(data.modules.total))) *
                            100}

                        <div class="module">
                            <div class="module-heading">
                                <div class="module-name">
                                    <span
                                        class="dot"
                                        style:background={palette[
                                            index % palette.length
                                        ]}
                                    ></span>

                                    {entry.module}
                                </div>

                                <strong>
                                    {formatNumber(entry.value)}
                                </strong>
                            </div>

                            <div class="progress">
                                <div
                                    class="progress-value"
                                    style:width={`${percentage}%`}
                                    style:background={palette[
                                        index % palette.length
                                    ]}
                                ></div>
                            </div>

                            <small>
                                {#if percentage > 0 && percentage < 0.1}
                                    &lt;0.1%
                                {:else}
                                    {percentage.toFixed(1)}%
                                {/if}
                            </small>
                        </div>
                    {/each}
                </div>
            {:else}
                <div class="empty">No module data available.</div>
            {/if}
        </section>
    </div>

    <footer>Powered by NexAPIv2 · Nexint Network</footer>
</div>

<style>
    .bot-selector {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;

        padding: 12px;

        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .bot-filter {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .page {
        display: flex;
        flex-direction: column;
        gap: 24px;
    }

    .heading,
    .panel-heading {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
    }

    h1 {
        font-size: 30px;
        letter-spacing: -1px;
        font-weight: 650;
    }

    h2 {
        font-size: 18px;
        font-weight: 600;
    }

    p {
        margin-top: 6px;
        font-size: 13px;
        color: var(--text-secondary);
    }

    .refresh {
        padding: 10px 16px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 8px;
        font-size: 13px;
    }

    .refresh:hover {
        background: var(--surface-hover);
    }

    .metrics {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 16px;
    }

    .metric,
    .panel {
        padding: 24px;
        min-width: 0;

        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .metric {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .metric span {
        color: var(--text-secondary);
        font-size: 13px;
    }

    .metric strong {
        color: var(--accent);
        font-size: 30px;
        font-weight: 650;
        letter-spacing: -1px;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }

    .metric small {
        color: var(--text-muted);
        font-size: 11px;
    }

    .panel-heading {
        margin-bottom: 24px;
    }

    .filters,
    .groupings {
        display: flex;
        flex-wrap: wrap;
        gap: 4px;
    }

    .groupings {
        margin-bottom: 24px;
    }

    .filter {
        padding: 8px 14px;

        border: 1px solid var(--border);
        border-radius: 7px;

        color: var(--text-secondary);
        font-size: 12px;
        white-space: nowrap;
    }

    .filter:hover {
        background: var(--surface-hover);
    }

    .filter.active {
        color: var(--accent);
        background: var(--accent-muted);
        border-color: #39c5bb44;
    }

    .lower-grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 24px;
    }

    .module-list {
        display: flex;
        flex-direction: column;
        gap: 20px;
        max-height: 340px;
        overflow-y: auto;
        padding-right: 8px;
    }

    .module-heading,
    .module-name {
        display: flex;
        align-items: center;
        gap: 8px;
    }

    .module-heading {
        justify-content: space-between;
        margin-bottom: 8px;
        font-size: 13px;
    }

    .module-heading strong {
        font-weight: 500;
        font-variant-numeric: tabular-nums;
    }

    .dot {
        width: 9px;
        height: 9px;
        flex-shrink: 0;
        border-radius: 50%;
    }

    .progress {
        height: 6px;
        background: var(--border);
        border-radius: 10px;
        overflow: hidden;
    }

    .progress-value {
        height: 100%;
        border-radius: 10px;
    }

    .module small {
        display: block;
        margin-top: 6px;
        color: var(--text-muted);
        font-size: 11px;
    }

    .note {
        margin-top: 20px;
        font-size: 11px;
        line-height: 1.6;
    }

    .empty {
        display: grid;
        place-items: center;
        min-height: 240px;
        color: var(--text-secondary);
        font-size: 14px;
        text-align: center;
    }

    footer {
        padding: 16px 0;
        border-top: 1px solid var(--border);
        color: var(--text-muted);
        font-size: 12px;
    }

    @media (max-width: 1200px) {
        .metrics {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }

    @media (max-width: 1000px) {
        .lower-grid {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 600px) {
        .metrics {
            grid-template-columns: 1fr;
        }

        .panel-heading {
            align-items: flex-start;
            flex-direction: column;
        }

        .metric,
        .panel {
            padding: 18px;
        }
    }
</style>
