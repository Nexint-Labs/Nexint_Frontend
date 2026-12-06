<script>
    import Chart from "#lib/components/charts/Chart.svelte";
    import { getBotName } from "#lib/config/bots.js";
    let { data, filterURL } = $props();
    let search = $state("");
    let sort = $state("executions");
    let summary = $derived(data.performance?.summary);
    const format = function (value, suffix = "", digits = 0) {
        if (value == null) return "Unavailable";
        return (
            Number(value).toLocaleString(undefined, {
                maximumFractionDigits: digits,
            }) + suffix
        );
    };
    const percentile = function (value) {
        if (value == null) return "Unavailable";
        return "≤ " + format(value, " ms");
    };
    const moduleURL = function (module) {
        const params = new URLSearchParams({
            view: "performance",
            period: data.period,
            groupBy: "total",
        });
        if (data.botId) params.set("botId", data.botId);
        if (module) params.set("module", module);
        return `/dashboard/analytics?${params}`;
    };
    let modules = $derived.by(() => {
        const rows = (data.performance?.modules ?? []).filter((row) =>
            row.module.toLowerCase().includes(search.toLowerCase()),
        );
        return rows.sort((a, b) => (b[sort] ?? -1) - (a[sort] ?? -1));
    });
    const options = function (unit) {
        return {
            responsive: true,
            maintainAspectRatio: false,
            interaction: { mode: "index", intersect: false },
            plugins: {
                legend: { position: "bottom", labels: { color: "#929baa" } },
            },
            scales: {
                x: {
                    grid: { display: false },
                    ticks: { color: "#929baa", maxTicksLimit: 12 },
                },
                y: {
                    beginAtZero: true,
                    grid: { color: "#2a303a" },
                    ticks: { color: "#929baa" },
                    title: { display: true, text: unit, color: "#929baa" },
                },
            },
        };
    };
    const line = function (fields, unit) {
        const history = data.performance?.history ?? [];
        if (!history.some((row) => row.executions > 0)) return null;
        return {
            type: "line",
            data: {
                labels: history.map((row) => {
                    const date = new Date(row.timestamp).toISOString();
                    if (data.period === "24h") return date.slice(11, 16);
                    return date.slice(5, 10);
                }),
                datasets: fields.map((field) => ({
                    label: field.label,
                    data: history.map((row) => {
                        if (!row.executions) return null;
                        return row[field.key] ?? null;
                    }),
                    borderColor: field.color,
                    backgroundColor: field.color,
                    spanGaps: false,
                    tension: 0,
                    pointRadius: 2,
                })),
            },
            options: options(unit),
        };
    };
    let latency = $derived(
        line(
            [
                { key: "averageDuration", label: "Average", color: "#39c5bb" },
                { key: "p95", label: "P95 upper bound", color: "#8b8de8" },
                { key: "p99", label: "P99 upper bound", color: "#f5c542" },
            ],
            "ms",
        ),
    );
    let failures = $derived(
        line(
            [{ key: "errorRate", label: "Error rate", color: "#e85d75" }],
            "%",
        ),
    );
    let volume = $derived(
        line(
            [
                {
                    key: "executions",
                    label: "Measured executions",
                    color: "#39c5bb",
                },
                { key: "errors", label: "Failed executions", color: "#e85d75" },
            ],
            "Executions",
        ),
    );
    let distribution = $derived.by(() => {
        if (!summary?.executions) return null;
        const buckets = [
            "10",
            "25",
            "50",
            "100",
            "250",
            "500",
            "1000",
            "2500",
            "5000",
            "10000",
            "30000",
            "overflow",
        ];
        const values = buckets.map((key) =>
            Number(summary.histogram?.[key] ?? 0),
        );
        if (values.reduce((a, b) => a + b, 0) !== summary.executions)
            return null;
        return {
            type: "bar",
            data: {
                labels: buckets.map((key) => {
                    if (key === "overflow") return ">30000";
                    return "≤" + key;
                }),
                datasets: [
                    {
                        label: "Executions per bucket",
                        data: values,
                        backgroundColor: "#39c5bb",
                    },
                ],
            },
            options: options("Executions"),
        };
    });
</script>

<div class="view-stack">
    <div class="toolbar">
        <h2>Performance · UTC</h2>
        <div class="filters">
            {#each ["24h", "7d", "30d", "90d"] as period}<a
                    class="filter"
                    class:active={data.period === period}
                    href={filterURL(period, "total")}
                >
                    {period}
                </a>{/each}
        </div>
    </div>
    {#if data.module}<div class="toolbar">
            Module: {data.module}
            <a class="filter" href={moduleURL(null)}>Clear module filter</a>
        </div>{/if}
    {#if !data.performance}<div class="panel empty">
            Performance data is unavailable.
        </div>
    {:else}
        <div class="metrics">
            {#each [{ label: "Measured executions", value: format(summary?.executions) }, { label: "Success rate", value: format(summary?.successRate, "%", 2) }, { label: "Average latency", value: format(summary?.averageDuration, " ms", 2) }, { label: "P95 latency", value: percentile(summary?.p95) }, { label: "P99 latency", value: percentile(summary?.p99) }, { label: "Maximum latency", value: format(summary?.maxDuration, " ms") }] as metric}
                <div class="metric">
                    <span>{metric.label}</span><strong>{metric.value}</strong>
                </div>
            {/each}
        </div>
        {#each [{ title: "Execution latency", config: latency }, { title: "Error rate", config: failures }, { title: "Execution volume", config: volume }, { title: "Latency distribution (ms)", config: distribution }] as chart}
            <section class="panel">
                <div class="panel-heading"><h2>{chart.title}</h2></div>
                {#if chart.config}<Chart
                        config={chart.config}
                        height={280}
                    />{:else}<div class="empty">
                        No usable measurements.
                    </div>{/if}
            </section>
        {/each}
        <section class="panel">
            <div class="panel-heading"><h2>Performance by module</h2></div>
            <div class="toolbar">
                <input
                    aria-label="Search modules"
                    placeholder="Search modules"
                    bind:value={search}
                /><label>
                    Sort by <select bind:value={sort}>
                        <option value="executions">Executions</option><option
                            value="averageDuration"
                        >
                            Average latency
                        </option><option value="p95">P95</option><option
                            value="maxDuration"
                        >
                            Maximum latency
                        </option><option value="errors">Errors</option><option
                            value="errorRate"
                        >
                            Error rate
                        </option>
                    </select>
                </label>
            </div>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Module</th><th>Executions</th><th>
                                Average
                            </th><th>P95</th><th>Maximum</th><th>Errors</th><th>
                                Error rate
                            </th>
                        </tr>
                    </thead><tbody>
                        {#each modules as row}<tr>
                                <td>
                                    <a href={moduleURL(row.module)}>
                                        {row.module}
                                    </a>
                                </td><td>{format(row.executions)}</td><td>
                                    {format(row.averageDuration, " ms", 2)}
                                </td><td>{percentile(row.p95)}</td><td>
                                    {format(row.maxDuration, " ms")}
                                </td><td>{format(row.errors)}</td><td>
                                    {format(row.errorRate, "%", 2)}
                                </td>
                            </tr>{:else}<tr>
                                <td colspan="7">No matching measurements.</td>
                            </tr>{/each}
                    </tbody>
                </table>
            </div>
        </section>
        <section class="panel">
            <h2>Performance by bot</h2>
            <div class="table-wrap">
                <table>
                    <thead>
                        <tr>
                            <th>Bot</th><th>Executions</th><th>Average</th><th>
                                P95
                            </th><th>Error rate</th>
                        </tr>
                    </thead><tbody>
                        {#each data.performance.bots ?? [] as row}<tr>
                                <td>
                                    <a
                                        href={filterURL(
                                            data.period,
                                            "total",
                                            row.botId,
                                        )}
                                    >
                                        {getBotName(data.bots, row.botId)}
                                    </a>
                                </td><td>{format(row.executions)}</td><td>
                                    {format(row.averageDuration, " ms", 2)}
                                </td><td>{percentile(row.p95)}</td><td>
                                    {format(row.errorRate, "%", 2)}
                                </td>
                            </tr>{:else}<tr>
                                <td colspan="5">No measurements.</td>
                            </tr>{/each}
                    </tbody>
                </table>
            </div>
        </section>
        <p class="note">
            Percentiles are histogram upper bounds. Empty intervals are not
            evidence of uptime. The current interval is partial. Opted-out users
            and executions without duration are excluded.
        </p>
    {/if}
</div>
