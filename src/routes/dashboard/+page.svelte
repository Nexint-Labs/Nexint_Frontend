<script>
    let { data } = $props();

    let avatarURL = $derived(
        data.user.avatar
            ? `https://cdn.discordapp.com/avatars/${data.user.id}/${data.user.avatar}.png?size=128`
            : null
    );
</script>

<svelte:head>
    <title>Nexint Dashboard</title>
</svelte:head>

<main>
    {#if avatarURL}
        <img
            src={avatarURL}
            alt="Discord avatar"
            width="96"
            height="96"
        />
    {/if}

    <h1>Welcome, {data.user.displayName}!</h1>

    <p>Username: {data.user.username}</p>
    <p>Discord ID: {data.user.id}</p>

    {#if data.isAdmin}
        <p>Administrator</p>
    {:else}
        <p>Member</p>
    {/if}

    <form method="POST" action="/auth/logout">
        <button type="submit">
            Sign out
        </button>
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
</style>