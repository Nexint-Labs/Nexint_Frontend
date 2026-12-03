
<script>
    import { onMount } from "svelte";
    import ServiceStatus from "#lib/components/ServiceStatus.svelte";
    import { log } from "@nexint/lumina/core/log.mjs";

    let {
        services = [],
        available = false,
        isAdmin = false,
        onRefresh = null
    } = $props();

    let liveServices = $state(null);
    let streamConnected = $state(false);

    onMount(() => {
        let url = "/api/services/stream";

        if (isAdmin) {
            url += "?details=true";
        }

        const events = new EventSource(url);

        events.onopen = function () {
            streamConnected = true;
        };

        events.addEventListener("services", event => {
            try {
                const result = JSON.parse(event.data);

                if (!Array.isArray(result)) return;

                liveServices = result;
                streamConnected = true;
            } catch (error) {
                log.error("Invalid service event:", error);
            }
        });

        events.onerror = function () {
            streamConnected = false;
            liveServices = null;
        };

        const timer = setInterval(() => {
            if (streamConnected) return;
            if (!onRefresh) return;
            if (document.visibilityState !== "visible") return;

            void onRefresh();
        }, 30000);

        return () => {
            events.close();
            clearInterval(timer);
        };
    });
</script>

<ServiceStatus
    services={liveServices ?? services}
    available={liveServices !== null || available}
    {isAdmin}
    live={streamConnected && liveServices !== null}
/>
