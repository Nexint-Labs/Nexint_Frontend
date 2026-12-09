<script>
    import Chart from "#lib/components/charts/Chart.svelte";

    let { data, filterURL } = $props();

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

    let growthMode = $state("net");
    let chartMode = $derived.by(() => {
        if (data.growth?.groupBy === "bot" && !data.botId) {
            return growthMode;
        }

        return "total";
    });

    const transformValues = function (values, mode) {
        if (mode === "total") {
            return values;
        }

        const baseline = values.find((value) => value != null);
        if (baseline == null || (mode === "percent" && baseline === 0)) {
            return values.map(() => null);
        }

        return values.map((value) => {
            if (value == null) {
                return null;
            }

            const change = value - baseline;
            if (mode === "percent") {
                return change / baseline * 100;
            }

            return change;
        });
    };

    const createGrowthConfig = function (field, label, mode) {
        const growth = data.growth;
        if (!growth?.history?.length) return null;
        const datasets = [];
        const addDataset = function (name, color, values) {
            datasets.push({
                label: name,
                data: transformValues(values, mode),
                borderColor: color,
                backgroundColor: color,
                borderWidth: 2,
                tension: 0,
                pointRadius: 2,
                pointHoverRadius: 5,
                spanGaps: false,
                fill: false,
            });
        };
        if (growth.groupBy === "bot") {
            for (const id of growth.bots) {
                addDataset(
                    getBotName(id),
                    getBotColor(id),
                    growth.history.map(
                        (entry) => entry.bots?.[id]?.[field] ?? null,
                    ),
                );
            }
        } else {
            addDataset(
                label,
                palette[0],
                growth.history.map((entry) => entry[field] ?? null),
            );
        }
        if (
            !datasets.some((dataset) =>
                dataset.data.some((value) => value !== null),
            )
        )
            return null;
        const integerTicks = {};
        if (mode !== "percent") {
            integerTicks.precision = 0;
        }

        return {
            type: "line",
            data: {
                labels: growth.history.map((entry) =>
                    formatLabel(entry.timestamp, growth.period),
                ),
                datasets,
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: { mode: "index", intersect: false },
                plugins: {
                    tooltip: {
                        callbacks: {
                            label(context) {
                                if (mode === "percent") {
                                    return context.dataset.label + ": " + formatChange(context.parsed.y, true);
                                }
                                if (mode === "net") {
                                    return context.dataset.label + ": " + formatChange(context.parsed.y);
                                }
                                return context.dataset.label + ": " + formatNumber(context.parsed.y);
                            },
                        },
                    },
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
                        grid: { display: false },
                        ticks: { color: "#929baa", maxTicksLimit: 12 },
                    },
                    y: {
                        beginAtZero: false,
                        grid: { color: "#2a303a" },
                        ticks: {
                            color: "#929baa",
                            ...integerTicks,
                            callback(value) {
                                if (mode === "percent") {
                                    return formatChange(value, true);
                                }
                                if (mode === "net") {
                                    return formatChange(value);
                                }
                                return formatNumber(value);
                            },
                        },
                    },
                },
            },
        };
    };

    let serverGrowthConfig = $derived(
        createGrowthConfig("guilds", "Server installations", chartMode),
    );
    let memberGrowthConfig = $derived(
        createGrowthConfig("members", "Member reach", chartMode),
    );
    let growthMetrics = $derived([
        {
            label: "Servers",
            value: data.reach?.guilds,
            stats: data.growth?.growth?.guilds,
        },
        {
            label: "Member Reach",
            value: data.reach?.members,
            stats: data.growth?.growth?.members,
        },
    ]);
    const formatChange = function (value, percentage = false) {
        if (value == null) return "Unavailable";
        let result = formatNumber(value);
        if (percentage) result = Number(value).toFixed(2) + "%";
        if (value > 0) result = "+" + result;
        return result;
    };
    let growthCoverage = $derived(
        data.growth?.history?.filter((entry) => entry.complete).length ?? 0,
    );
</script>

<div class="view-stack">
    <div class="panel-heading">
        <div>
            <h2>Network growth</h2>
            <p>Historical snapshots · UTC</p>
        </div>
        <div class="filters">
            {#each ["24h", "7d", "30d", "90d", "1y"] as period}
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
    <div class="growth-metrics">
        {#each growthMetrics as metric}
            <div class="metric">
                <span>{metric.label}</span>
                <strong>{formatNumber(metric.value)}</strong>
                <small>Current online reach</small>
                <div class="growth-change">
                    <span
                        class:positive={metric.stats?.change > 0}
                        class:negative={metric.stats?.change < 0}
                    >
                        {formatChange(metric.stats?.change)}
                    </span>
                    <span
                        class:positive={metric.stats?.percentage > 0}
                        class:negative={metric.stats?.percentage < 0}
                    >
                        {formatChange(metric.stats?.percentage, true)}
                    </span>
                </div>
                <small>Change between complete historical snapshots</small>
            </div>
        {/each}
    </div>
    {#if !data.botId}
        <div class="filters">
            <a
                class="filter"
                class:active={data.groupBy !== "bot"}
                href={filterURL(data.period, "total")}
            >
                Total
            </a>
            <a
                class="filter"
                class:active={data.groupBy === "bot"}
                href={filterURL(data.period, "bot")}
            >
                By bot
            </a>
        </div>
    {/if}
    {#if data.growth?.groupBy === "bot" && !data.botId}
        <div>
            <div class="filters" role="group" aria-label="Growth chart display">
                {#each [{ id: "total", label: "Total" }, { id: "net", label: "Net change" }, { id: "percent", label: "Relative %" }] as mode}
                    <button
                        type="button"
                        class="filter"
                        class:active={growthMode === mode.id}
                        aria-pressed={growthMode === mode.id}
                        onclick={() => growthMode = mode.id}
                    >{mode.label}</button>
                {/each}
            </div>
            {#if growthMode !== "total"}
                <p>Change from each bot's first available observation. Missing observations remain gaps.</p>
            {/if}
            {#if growthMode === "percent"}
                <p>Series with a zero starting value are unavailable in percentage mode.</p>
            {/if}
        </div>
    {/if}
    {#each [{ label: "Server growth", config: serverGrowthConfig }, { label: "Member growth", config: memberGrowthConfig }] as chart}
        <section class="panel">
            <div class="panel-heading"><h2>{chart.label}</h2></div>
            {#if chart.config}
                <Chart config={chart.config} height={300} />
            {:else}
                <div class="empty">Insufficient growth data.</div>
            {/if}
        </section>
    {/each}
    <section class="panel">
        <h2>Data coverage</h2>
        {#if data.growth?.history?.length}
            <p>
                {growthCoverage} of {data.growth.history.length} intervals have complete
                reporting coverage.
            </p>
        {:else}
            <p>Historical coverage is unavailable.</p>
        {/if}
        {#if data.growth?.growth?.from != null && data.growth?.growth?.to != null}
            <p>
                Growth calculated from {new Date(data.growth.growth.from)
                    .toISOString()
                    .slice(0, 16)
                    .replace("T", " ")} to {new Date(data.growth.growth.to)
                    .toISOString()
                    .slice(0, 16)
                    .replace("T", " ")} UTC.
            </p>
        {/if}
        <p class="note">
            Missing observations are not treated as zero. The current interval
            is partial. Member reach may include overlapping memberships.
        </p>
    </section>
</div>
