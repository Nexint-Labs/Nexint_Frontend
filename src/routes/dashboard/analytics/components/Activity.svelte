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
</script>

<div class="view-stack">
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
</div>
