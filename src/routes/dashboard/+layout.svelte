<script>
    import Sidebar from "#lib/components/Sidebar.svelte";

    let { data, children } = $props();
</script>

<div class="dashboard">
    <Sidebar user={data.user} isAdmin={data.isAdmin} pathname={data.pathname} />

    <div class="workspace">
        <header class="topbar">
            <div class="breadcrumb">
                <span>Workspace</span>
                <span class="divider">/</span>
                <strong>Dashboard</strong>
            </div>

            <div class="session">
                <span class="status-dot"></span>
                Authenticated
            </div>
        </header>

        <main>
            {@render children()}
        </main>
    </div>
</div>

<style>
    .dashboard {
        display: flex;
        min-height: 100dvh;
    }

    .workspace {
        flex: 1;
        min-width: 0;
    }

    .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;

        height: 65px;
        padding: 0 32px;

        border-bottom: 1px solid var(--border);
        background: var(--background);
    }

    .breadcrumb {
        display: flex;
        align-items: center;
        gap: 12px;

        font-size: 13px;
        color: var(--text-secondary);
    }

    .breadcrumb strong {
        color: var(--text);
        font-weight: 500;
    }

    .divider {
        color: var(--text-muted);
    }

    .session {
        display: flex;
        align-items: center;
        gap: 8px;

        color: var(--text-secondary);
        font-size: 12px;
    }

    .status-dot {
        width: 7px;
        height: 7px;

        border-radius: 50%;
        background: var(--accent);
    }

    main {
        max-width: 1440px;
        margin: 0 auto;
        padding: 32px;
    }

    @media (max-width: 760px) {
        .dashboard {
            flex-direction: column;
        }

        .topbar {
            padding: 0 20px;
        }

        main {
            padding: 20px;
        }
    }
</style>
