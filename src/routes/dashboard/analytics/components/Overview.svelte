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

    import Activity from "./Activity.svelte";
</script>

<div class="view-stack">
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
        <h2>Performance · 24h</h2>
        <p>
            Measured executions: {formatNumber(
                data.performance?.summary?.executions,
            )} · Success rate: {#if data.performance?.summary?.successRate != null}{Number(
                    data.performance.summary.successRate,
                ).toFixed(2)}%{:else}Unavailable{/if}
        </p>
        <a
            class="filter"
            href={filterURL("24h", "total", data.botId, "performance")}
        >
            Open performance
        </a>
    </section>
    <Activity {data} {filterURL} />
</div>
