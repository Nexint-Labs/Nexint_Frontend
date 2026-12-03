<script>
    import Chart from "#lib/components/charts/Chart.svelte";
    import { abbrevBalance } from "#lib/helpers/abbrevValues.js";

    let { data, form } = $props();

    let account = $derived(form?.account ?? null);
    let ranking = $state("bank");

    const formatCurrency = function (value) {
        if (value == null) {
            return "Unavailable";
        }

        const amount = Number(value);

        if (!Number.isFinite(amount)) {
            return "Unavailable";
        }

        return abbrevBalance(amount).displayValue;
    };

    let netWorth = $derived(
        Number(account?.balance ?? 0) +
            Number(account?.bank ?? 0) +
            Number(account?.itemNetWorth ?? 0),
    );

    let bankPercentage = $derived.by(() => {
        if (!account || account.bankCapacity <= 0) {
            return 0;
        }

        return Math.max(
            0,
            Math.min(100, (account.bank / account.bankCapacity) * 100),
        );
    });

    let leaderboard = $derived.by(() => {
        if (!data.leaderboard) {
            return [];
        }

        if (ranking === "bank") {
            return data.leaderboard.bank;
        }

        return data.leaderboard.balance;
    });

    let wealthConfig = $derived.by(() => {
        if (!account || netWorth <= 0) {
            return null;
        }

        if (
            account.balance < 0 ||
            account.bank < 0 ||
            account.itemNetWorth < 0
        ) {
            return null;
        }

        return {
            type: "doughnut",

            data: {
                labels: ["Wallet", "Bank", "Inventory"],

                datasets: [
                    {
                        data: [
                            account.balance,
                            account.bank,
                            account.itemNetWorth,
                        ],

                        backgroundColor: ["#39c5bb", "#579bfc", "#f5c542"],

                        borderColor: "#191d25",
                        borderWidth: 3,
                    },
                ],
            },

            options: {
                responsive: true,
                maintainAspectRatio: false,
                cutout: "72%",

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
            },
        };
    });
</script>

<svelte:head>
    <title>Economy | Nexint Dashboard</title>
</svelte:head>

<div class="page">
    <header class="heading">
        <div>
            <h1>Economy</h1>
            <p>
                Manage your virtual currency account across the Nexint network.
            </p>
        </div>

        {#if account}
            <form method="POST" action="?/account">
                <button type="submit"> Refresh account </button>
            </form>
        {/if}
    </header>

    {#if form?.error}
        <div class="error" role="alert">
            {form.message}
        </div>
    {/if}

    {#if account}
        <section class="wealth">
            <span class="eyebrow"> TOTAL NET WORTH </span>

            <div class="wealth-value" title={formatNumber(netWorth)}>
                {formatCurrency(netWorth)}
            </div>

            <p>Coins · Including inventory value</p>

            <div class="wealth-breakdown">
                <div>
                    <span>Wallet balance</span>

                    <strong>
                        {formatNumber(account.balance)}
                    </strong>
                </div>

                <div>
                    <span>Bank balance</span>

                    <strong>
                        {formatNumber(account.bank)}
                    </strong>
                </div>

                <div>
                    <span>Inventory value</span>

                    <strong>
                        {formatNumber(account.itemNetWorth)}
                    </strong>
                </div>
            </div>
        </section>

        <section class="panel">
            <div class="panel-heading">
                <div>
                    <h2>Bank capacity</h2>
                    <p>Your available banking storage.</p>
                </div>

                <strong class="accent">
                    {bankPercentage.toFixed(1)}%
                </strong>
            </div>

            <div class="progress">
                <div
                    class="progress-value"
                    style:width={`${bankPercentage}%`}
                ></div>
            </div>

            <div class="capacity-labels">
                <span>
                    {formatNumber(account.bank)} used
                </span>

                <span>
                    {formatNumber(account.bankCapacity)} capacity
                </span>
            </div>
        </section>

        <div class="two-columns">
            <section class="panel">
                <div class="panel-heading">
                    <div>
                        <h2>Employment</h2>
                        <p>Your current economy job.</p>
                    </div>
                </div>

                {#if account.job}
                    <strong class="large-value">
                        {account.job}
                    </strong>

                    <p class="accent">
                        {formatNumber(account.wage)}
                        coins per work
                    </p>
                {:else}
                    <strong class="large-value"> Unemployed </strong>

                    <p>Apply for a job through a supported Nexint bot.</p>
                {/if}
            </section>

            <section class="panel">
                <div class="panel-heading">
                    <div>
                        <h2>Progression</h2>
                        <p>Your economy experience.</p>
                    </div>
                </div>

                <strong class="large-value">
                    Level {formatNumber(account.level)}
                </strong>

                <p>
                    {formatNumber(account.exp)} /
                    {formatNumber(account.nextLevel)} EXP
                </p>
            </section>
        </div>

        <div class="two-columns">
            <section class="panel">
                <div class="panel-heading">
                    <div>
                        <h2>Wealth distribution</h2>
                        <p>Allocation of your assets.</p>
                    </div>
                </div>

                {#if wealthConfig}
                    <Chart config={wealthConfig} height={280} />
                {:else}
                    <div class="empty">No distribution chart available.</div>
                {/if}
            </section>

            <section class="panel">
                <div class="panel-heading">
                    <div>
                        <h2>Inventory</h2>

                        <p>
                            {account.inventory.length}
                            distinct items
                        </p>
                    </div>
                </div>

                {#if account.inventory.length}
                    <div class="inventory">
                        {#each account.inventory as item}
                            <div class="inventory-item">
                                <span>{item.name}</span>

                                <strong>
                                    ×{formatNumber(item.value)}
                                </strong>
                            </div>
                        {/each}
                    </div>
                {:else}
                    <div class="empty">Your inventory is empty.</div>
                {/if}
            </section>
        </div>
    {:else}
        <section class="panel welcome">
            <div class="welcome-icon">◎</div>

            <h2>Your economy account</h2>

            <p>
                Access your wallet, bank, inventory and employment information.
            </p>

            <form method="POST" action="?/account">
                <button class="primary" type="submit">
                    Open economy account
                </button>
            </form>

            <small>
                If you do not have an economy account, one will be created for
                you.
            </small>
        </section>
    {/if}

    <section class="panel">
        <div class="panel-heading">
            <div>
                <h2>Network leaderboard</h2>
                <p>Top 10 accounts by selected balance.</p>
            </div>

            <div class="filters">
                <button
                    type="button"
                    class:active={ranking === "balance"}
                    onclick={() => (ranking = "balance")}
                >
                    Wallet
                </button>

                <button
                    type="button"
                    class:active={ranking === "bank"}
                    onclick={() => (ranking = "bank")}
                >
                    Bank
                </button>
            </div>
        </div>

        {#if leaderboard.length}
            <div class="leaderboard">
                <div class="leaderboard-header">
                    <span>Rank</span>
                    <span>Account</span>
                    <span>Balance</span>
                </div>

                {#each leaderboard as entry, index}
                    <div class="leaderboard-row">
                        <span class="rank" class:top={index === 0}>
                            #{index + 1}
                        </span>

                        <span class="username">
                            {entry.name}
                        </span>

                        <strong>
                            {formatNumber(entry.value)}
                        </strong>
                    </div>
                {/each}
            </div>
        {:else}
            <div class="empty">Leaderboard data is unavailable or empty.</div>
        {/if}
    </section>

    <footer>Powered by NexAPIv2 · Nexint Network</footer>
</div>

<style>
    .page {
        display: flex;
        flex-direction: column;
        gap: 24px;
    }

    .heading,
    .panel-heading {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 16px;
    }

    h1 {
        font-size: 30px;
        font-weight: 650;
        letter-spacing: -1px;
    }

    h2 {
        font-size: 18px;
        font-weight: 600;
    }

    p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 13px;
        line-height: 1.6;
    }

    .panel {
        padding: 24px;
        min-width: 0;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .panel-heading {
        margin-bottom: 24px;
    }

    .wealth {
        padding: 32px;
        background: linear-gradient(120deg, #1b3538, #1a2029 85%);
        border: 1px solid #314247;
        border-radius: var(--radius);
    }

    .eyebrow {
        color: var(--accent);
        font-size: 11px;
        font-weight: 600;
        letter-spacing: 1.5px;
    }

    .wealth-value {
        margin-top: 12px;
        font-size: clamp(28px, 5vw, 48px);
        font-weight: 650;
        letter-spacing: -1.5px;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }

    .wealth-breakdown {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;

        margin-top: 24px;
        padding-top: 24px;

        border-top: 1px solid #ffffff18;
    }

    .wealth-breakdown div {
        display: flex;
        flex-direction: column;
        gap: 8px;
    }

    .wealth-breakdown span {
        color: var(--text-secondary);
        font-size: 12px;
    }

    .wealth-breakdown strong {
        font-size: 22px;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }

    .accent {
        color: var(--accent);
    }

    .progress {
        height: 10px;
        overflow: hidden;
        background: var(--border);
        border-radius: 10px;
    }

    .progress-value {
        height: 100%;
        background: var(--accent);
        border-radius: 10px;
    }

    .capacity-labels {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        margin-top: 12px;
        color: var(--text-secondary);
        font-size: 12px;
    }

    .two-columns {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px;
    }

    .large-value {
        display: block;
        font-size: 26px;
        font-weight: 600;
    }

    .inventory {
        display: flex;
        flex-direction: column;
        max-height: 280px;
        overflow-y: auto;
    }

    .inventory-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 14px 0;
        border-bottom: 1px solid var(--border);
        font-size: 13px;
    }

    .inventory-item strong {
        color: var(--accent);
        font-weight: 500;
    }

    .filters {
        display: flex;
        gap: 6px;
    }

    .filters button {
        padding: 8px 14px;
        font-size: 12px;
    }

    .filters button.active {
        color: var(--accent);
        background: var(--accent-muted);
        border-color: #39c5bb44;
    }

    .leaderboard-header,
    .leaderboard-row {
        display: grid;
        grid-template-columns: 60px minmax(0, 1fr) auto;
        align-items: center;
        gap: 16px;
        padding: 16px 0;
    }

    .leaderboard-header {
        color: var(--text-muted);
        font-size: 11px;
        text-transform: uppercase;
        letter-spacing: 0.5px;
    }

    .leaderboard-row {
        border-top: 1px solid var(--border);
        font-size: 14px;
    }

    .leaderboard-row strong {
        text-align: right;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
    }

    .rank {
        color: var(--text-secondary);
    }

    .rank.top {
        color: #f5c542;
        font-weight: 600;
    }

    .username {
        overflow-wrap: anywhere;
    }

    .welcome {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 16px;
        padding: 48px 24px;
        text-align: center;
    }

    .welcome-icon {
        display: grid;
        place-items: center;
        width: 64px;
        height: 64px;
        background: var(--accent-muted);
        color: var(--accent);
        border-radius: 18px;
        font-size: 36px;
    }

    .welcome small {
        color: var(--text-muted);
        font-size: 11px;
    }

    .primary {
        color: var(--background);
        background: var(--accent);
        border-color: var(--accent);
        font-weight: 600;
    }

    .primary:hover {
        background: var(--accent-hover);
    }

    .empty {
        display: grid;
        place-items: center;
        min-height: 160px;
        color: var(--text-secondary);
        font-size: 13px;
        text-align: center;
    }

    .error {
        padding: 16px;
        color: var(--danger);
        background: #ed647510;
        border: 1px solid #ed647544;
        border-radius: 8px;
    }

    footer {
        padding: 16px 0;
        border-top: 1px solid var(--border);
        color: var(--text-muted);
        font-size: 12px;
    }

    @media (max-width: 900px) {
        .two-columns {
            grid-template-columns: 1fr;
        }
    }

    @media (max-width: 600px) {
        .wealth-breakdown {
            grid-template-columns: 1fr;
        }

        .heading,
        .panel-heading {
            align-items: flex-start;
            flex-direction: column;
        }

        .wealth,
        .panel {
            padding: 18px;
        }

        .leaderboard-header,
        .leaderboard-row {
            grid-template-columns: 32px minmax(0, 1fr) auto;
            gap: 8px;
            font-size: 12px;
        }
    }
</style>
