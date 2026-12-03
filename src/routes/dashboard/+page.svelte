<script>
    let { data } = $props();

    let avatarURL = $derived(
        data.user.avatar
            ? `https://cdn.discordapp.com/avatars/${data.user.id}/${data.user.avatar}.png?size=128`
            : null,
    );
</script>

<svelte:head>
    <title>Nexint Dashboard</title>
</svelte:head>

<main>
    {#if avatarURL}
        <img src={avatarURL} alt="Discord avatar" width="96" height="96" />
    {/if}

    <h1>Welcome, {data.user.displayName}!</h1>

    <p>Username: {data.user.username}</p>
    <p>Discord ID: {data.user.id}</p>

    {#if data.isAdmin}
        <p>Administrator</p>
    {:else}
        <p>Member</p>
    {/if}

    <section class="analytics">
        <h2>Your Nexint Statistics</h2>

        {#if data.analytics}
            <div class="stats">
                <div class="stat">
                    <span>Commands Used</span>

                    <strong>
                        {Number(data.analytics.value).toLocaleString()}
                    </strong>
                </div>

                <div class="stat">
                    <span>First Recorded Activity</span>

                    <strong>
                        {new Date(
                            data.analytics.registerDate,
                        ).toLocaleDateString()}
                    </strong>
                </div>

                <div class="stat">
                    <span>Last Active</span>

                    <strong>
                        {new Date(data.analytics.lastUsed).toLocaleString()}
                    </strong>
                </div>
            </div>
        {:else if data.analyticsStatus === "opted_out"}
            <p>You have opted out of analytics tracking.</p>
        {:else if data.analyticsStatus === "not_found"}
            <p>You have no recorded command activity yet.</p>
        {:else}
            <p>Analytics are temporarily unavailable.</p>
        {/if}
    </section>

    <form method="POST" action="/auth/logout">
        <button type="submit"> Sign out </button>
    </form>
</main>

<style>
    main {
        padding: 40px;
        font-family: system-ui, sans-serif;
    }

    img {
        border-radius: 50%;
    }

    .analytics {
        margin: 32px 0;
    }

    .stats {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));

        gap: 16px;
    }

    .stat {
        display: flex;
        flex-direction: column;
        gap: 12px;

        padding: 24px;
        border: 1px solid #383a40;
        border-radius: 12px;

        background: #202225;
        color: #f2f3f5;
    }

    .stat span {
        font-size: 14px;
        color: #b5bac1;
    }

    .stat strong {
        font-size: 24px;
    }
</style>
