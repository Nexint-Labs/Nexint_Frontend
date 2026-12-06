<script>
    import "./analytics.css";

    import Overview from "./components/Overview.svelte";
    import Growth from "./components/Growth.svelte";
    import Engagement from "./components/Engagement.svelte";
    import Performance from "./components/Performance.svelte";

    import { getBotName as resolveBotName } from "#lib/config/bots.js";

    let { data } = $props();

    const views = [
        {
            value: "overview",
            label: "Overview",
            desc: "Network at a glance",
        },
        {
            value: "growth",
            label: "Growth",
            desc: "Servers and member reach",
        },
        {
            value: "engagement",
            label: "Engagement",
            desc: "Commands and modules",
        },
        {
            value: "performance",
            label: "Performance",
            desc: "Latency and failures",
        },
    ];

    const getBotName = function (id) {
        return resolveBotName(data.bots, id);
    };

    const filterURL = function (
        period,
        groupBy,
        botId = data.botId,
        view = data.view,
        metric = data.metric,
    ) {
        if (view !== "growth" && view !== "performance") {
            if (!["24h", "7d", "30d"].includes(period)) {
                period = "30d";
            }
        }

        if (view === "growth" && groupBy === "module") {
            groupBy = "total";
        }

        if (botId && groupBy === "bot") {
            groupBy = "total";
        }

        if (view === "performance") {
            groupBy = "total";

            if (period === "1y") {
                period = "90d";
            }
        }

        const params = new URLSearchParams({
            period,
            groupBy,
            view,
        });

        if (botId) {
            params.set("botId", botId);
        }

        if (view === "performance") {
            params.set("metric", metric ?? "response");

            if (data.view === "performance" && data.module) {
                params.set("module", data.module);
            }
        }

        return `/dashboard/analytics?${params}`;
    };

    let visibleBots = $derived(
        data.bots.filter(
            (bot) => bot.registered !== false || bot.id === data.botId,
        ),
    );
</script>

<svelte:head>
    <title>Analytics | Nexint Dashboard</title>
</svelte:head>

<div class="page analytics-page">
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

        {#each visibleBots as bot}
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

    <nav class="analytics-tabs" aria-label="Analytics views">
        {#each views as view}
            <a
                class="filter"
                class:active={data.view === view.value}
                href={filterURL(
                    data.period,
                    data.groupBy,
                    data.botId,
                    view.value,
                )}
            >
                <strong>{view.label}</strong>
                <small>{view.desc}</small>
            </a>
        {/each}
    </nav>

    {#if data.view === "growth"}
        <Growth {data} {filterURL} />
    {:else if data.view === "engagement"}
        <Engagement {data} {filterURL} />
    {:else if data.view === "performance"}
        <Performance {data} {filterURL} />
    {:else}
        <Overview {data} {filterURL} />
    {/if}

    <footer>Powered by NexAPIv2 · Nexint Network</footer>
</div>
