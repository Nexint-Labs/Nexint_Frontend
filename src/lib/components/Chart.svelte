<script>
    import Chart from "chart.js/auto";

    let { config, height = 320 } = $props();

    let canvas = $state();

    $effect(() => {
        if (!canvas || !config) {
            return;
        }

        const chart = new Chart(canvas, config);

        return () => {
            chart.destroy();
        };
    });
</script>

<div class="chart" style:height={`${height}px`}>
    <canvas bind:this={canvas}></canvas>
</div>

<style>
    .chart {
        position: relative;
        width: 100%;
        min-width: 0;
    }
</style>