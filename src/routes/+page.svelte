<script>
    let { data } = $props();
</script>

<svelte:head>
    <title>Nexint Network</title>
</svelte:head>

<main>
    <h1>Nexint Network</h1>

    <p>
        Manage your Nexint account and explore
        network statistics.
    </p>

    {#if data.user}
        <p>Welcome, {data.user.displayName}!</p>

        <a href="/dashboard">
            Open Dashboard
        </a>
    {:else}
        <a
            href="/auth/discord"
            class="discord-login"
        >
            Sign in with Discord
        </a>
    {/if}
</main>

<style>
    main {
        min-height: 90vh;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: system-ui, sans-serif;
    }

    .discord-login {
        background: #5865f2;
        color: white;
        padding: 14px 24px;
        border-radius: 8px;
        text-decoration: none;
        font-weight: 600;
    }

    .discord-login:hover {
        background: #4752c4;
    }
</style>