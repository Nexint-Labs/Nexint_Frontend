<script>
    import favicon from "#lib/assets/favicon.svg";
    import "#lib/styles/global.css";

    let { children } = $props();
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
    <meta name="theme-color" content="#101216" />
</svelte:head>

{@render children()}