<script>
    import { page } from "$app/state";

    const descriptions = {
        400: ["Bad request", "The request could not be processed."],
        401: ["Unauthorized", "Sign in to access this resource."],
        403: ["Forbidden", "You do not have permission to access this resource."],
        404: ["Page not found", "The requested page does not exist or has moved."],
        405: ["Method not allowed", "This operation is not supported here."],
        409: ["Conflict", "The request conflicts with the current state."],
        429: ["Too many requests", "Wait a moment before trying again."],
        500: ["Internal server error", "An unexpected error occurred on the dashboard."],
        502: ["Bad gateway", "An upstream service returned an invalid response or did not acknowledge the request."],
        503: ["Service unavailable", "The service is temporarily unavailable."],
        504: ["Gateway timeout", "An upstream service did not respond in time."]
    };

    let description = $derived(descriptions[page.status] ?? ["Request failed", "The request could not be completed."]);
</script>

<svelte:head>
    <title>{page.status} — {description[0]} | Nexint</title>
</svelte:head>

<main class="error-page">
    <span class="code">HTTP {page.status}</span>
    <h1>{description[0]}</h1>
    <p>{description[1]}</p>
    {#if page.status < 500 && page.error?.message && page.error.message !== description[0]}
        <p>{page.error.message}</p>
    {/if}
    <a href="/">Return home</a>
</main>

<style>
    .error-page {
        max-width: 560px;
        margin: 64px auto;
        padding: 24px;
        color: var(--text);
    }

    .code {
        color: var(--accent);
        font-size: 14px;
    }

    h1 {
        margin: 12px 0;
        font-size: 30px;
    }

    p {
        color: var(--text-secondary);
        margin-bottom: 12px;
        line-height: 1.6;
    }

    a {
        display: inline-block;
        margin-top: 16px;
        color: var(--accent);
    }
</style>
