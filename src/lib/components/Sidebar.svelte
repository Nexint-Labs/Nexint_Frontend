<script>
    let { user, isAdmin, pathname } = $props();
</script>

<aside class="sidebar">
    <a class="brand" href="/dashboard">
        <span class="brand-icon">N</span>

        <div>
            <strong>Nexint<span>.</span></strong>
            <small>Control Panel</small>
        </div>
    </a>

    <nav>
        <div class="nav-group">
            <span class="nav-label">WORKSPACE</span>

            <a
                class="nav-item"
                class:active={pathname === "/dashboard"}
                href="/dashboard"
            >
                <span class="nav-icon">▦</span>
                Overview
            </a>

            <a
                class="nav-item"
                class:active={pathname === "/dashboard/analytics"}
                href="/dashboard/analytics"
            >
                <span class="nav-icon">▥</span>
                Analytics
            </a>

            <a
                class="nav-item"
                class:active={pathname === "/dashboard/economy"}
                href="/dashboard/economy"
            >
                <span class="nav-icon">◎</span>
                Economy
            </a>
        </div>

        <div class="nav-group">
            <span class="nav-label">ACCOUNT</span>

            <a
                class="nav-item"
                class:active={pathname === "/dashboard/profile"}
                href="/dashboard/profile"
            >
                <span class="nav-icon">◎</span>
                Profile
            </a>

            <a
                class="nav-item"
                class:active={pathname === "/dashboard/settings"}
                href="/dashboard/settings"
            >
                <span class="nav-icon">⚙</span>
                Settings
            </a>
        </div>

        {#if isAdmin}
            <div class="nav-group">
                <span class="nav-label">MANAGEMENT</span>

                <a
                    class="nav-item"
                    class:active={pathname === "/dashboard/administration"}
                    href="/dashboard/administration"
                >
                    <span class="nav-icon">◇</span>
                    Administration
                </a>
            </div>
        {/if}
    </nav>

    <div class="sidebar-footer">
        {#if user}
            <div class="account">
                <div class="account-avatar">
                    {#if user.avatar}
                        <img
                            src={`https://cdn.discordapp.com/avatars/${user.id}/${user.avatar}.png?size=64`}
                            alt="Discord avatar"
                        />
                    {:else}
                        {user.username.charAt(0).toUpperCase()}
                    {/if}
                </div>

                <div class="account-info">
                    <strong>{user.displayName}</strong>
                    <small>@{user.username}</small>
                </div>
            </div>
        {/if}

        <form method="POST" action="/auth/logout">
            <button type="submit"> Sign out </button>
        </form>

        <p class="version">Nexint Network · v0.0.1</p>
    </div>
</aside>

<style>
    .sidebar {
        display: flex;
        flex-direction: column;

        width: var(--sidebar-width);
        height: 100dvh;

        position: sticky;
        top: 0;

        padding: 24px 16px;
        overflow-y: auto;

        background: var(--sidebar);
        border-right: 1px solid var(--border);
    }

    .brand {
        display: flex;
        align-items: center;
        gap: 12px;

        padding: 0 8px;
        margin-bottom: 36px;
    }

    .brand-icon {
        display: grid;
        place-items: center;

        width: 42px;
        height: 42px;

        border-radius: 10px;
        background: var(--accent);
        color: var(--background);

        font-size: 24px;
        font-weight: 800;
    }

    .brand strong {
        display: block;
        font-size: 22px;
        letter-spacing: -1px;
    }

    .brand strong span {
        color: var(--accent);
    }

    .brand small {
        color: var(--text-secondary);
        font-size: 11px;
    }

    .nav-group {
        display: flex;
        flex-direction: column;
        gap: 5px;

        margin-bottom: 26px;
    }

    .nav-label {
        padding: 0 12px;
        margin-bottom: 6px;

        color: var(--text-muted);

        font-size: 10px;
        font-weight: 600;
        letter-spacing: 1.5px;
    }

    .nav-item {
        display: flex;
        align-items: center;
        gap: 12px;

        padding: 12px;
        border-radius: 8px;

        color: var(--text-secondary);
        font-size: 14px;
    }

    .nav-item.active {
        background: var(--accent-muted);
        color: var(--accent);
        font-weight: 600;
    }

    .nav-item.disabled {
        opacity: 0.5;
        cursor: default;
    }

    .nav-item small {
        margin-left: auto;
        font-size: 10px;
    }

    .nav-icon {
        width: 18px;
        font-size: 18px;
        text-align: center;
    }

    .sidebar-footer {
        margin-top: auto;
        padding-top: 20px;
        border-top: 1px solid var(--border);
    }

    .account {
        display: flex;
        align-items: center;
        gap: 10px;

        margin-bottom: 16px;
    }

    .account-avatar {
        display: grid;
        place-items: center;

        width: 38px;
        height: 38px;
        flex-shrink: 0;

        border-radius: 50%;
        overflow: hidden;

        background: var(--accent-muted);
        color: var(--accent);
    }

    .account-avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .account-info {
        min-width: 0;
    }

    .account-info strong,
    .account-info small {
        display: block;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }

    .account-info strong {
        font-size: 13px;
    }

    .account-info small {
        color: var(--text-secondary);
        font-size: 11px;
    }

    form button {
        width: 100%;
    }

    .version {
        margin-top: 16px;
        text-align: center;
        font-size: 10px;
        color: var(--text-muted);
    }

    @media (max-width: 760px) {
        .sidebar {
            width: 100%;
            height: auto;
            position: static;

            padding: 16px;

            border-right: none;
            border-bottom: 1px solid var(--border);
        }

        .brand {
            margin-bottom: 16px;
        }

        nav {
            display: block;
        }

        .sidebar-footer {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
        }

        .account {
            margin-bottom: 0;
        }

        .version {
            display: none;
        }
    }
</style>
