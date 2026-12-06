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

    import Activity from "./Activity.svelte";
</script>

<div class="view-stack">
    <Activity {data} {filterURL} />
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
</div>
