<script>
    let { data } = $props();

    let avatarURL = $derived(
        data.user.avatar
            ? `https://cdn.discordapp.com/avatars/${data.user.id}/${data.user.avatar}.png?size=256`
            : null,
    );
</script>

<svelte:head>
    <title>Profile | Nexint Dashboard</title>
</svelte:head>

<div class="page">
    <header>
        <h1>Profile</h1>
        <p>Your identity across the Nexint network.</p>
    </header>

    <section class="profile">
        <div class="avatar">
            {#if avatarURL}
                <img src={avatarURL} alt="Discord avatar" />
            {:else}
                {data.user.username.charAt(0).toUpperCase()}
            {/if}
        </div>

        <div class="identity">
            <span class="eyebrow">NEXINT ACCOUNT</span>
            <h2>{data.user.displayName}</h2>
            <p>@{data.user.username}</p>

            <div class="roles">
                <span class:admin={data.isAdmin} class="role">
                    {data.isAdmin ? "Administrator" : "Member"}
                </span>
                <span class="role connected">Discord connected</span>
            </div>
        </div>
    </section>

    <section class="details">
        <h2>Account details</h2>
        <p>Your connected Discord identity.</p>

        <div class="details-card">
            <div class="detail">
                <span>Display name</span>
                <strong>{data.user.displayName}</strong>
            </div>

            <div class="detail">
                <span>Username</span>
                <strong>@{data.user.username}</strong>
            </div>

            <div class="detail">
                <span>Discord ID</span>
                <strong class="mono">{data.user.id}</strong>
            </div>

            <div class="detail">
                <span>Authentication</span>
                <strong class="connected">Discord OAuth2</strong>
            </div>

            <div class="detail">
                <span>Account role</span>
                <strong>
                    {data.isAdmin ? "Administrator" : "Member"}
                </strong>
            </div>
        </div>
    </section>

    <section class="details">
        <h2>Marriage</h2>
        <p>Your marriage across the Nexint network.</p>

        <div class="details-card">
            <div class="detail">
                <span>Relationship status</span>

                {#if data.marriage.status === "married"}
                    <strong class="connected">💍 Married</strong>
                {:else if data.marriage.status === "single"}
                    <strong>Single</strong>
                {:else if data.marriage.status === "private"}
                    <strong>Private</strong>
                {:else}
                    <strong>Unavailable</strong>
                {/if}
            </div>

            {#if data.marriage.status === "married"}
                <div class="detail">
                    <span>Partner</span>

                    <strong>
                        <a
                            href={`https://discord.com/users/${data.marriage.partnerId}`}
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            {data.marriage.partnerName}
                        </a>
                    </strong>
                </div>

                <div class="detail">
                    <span>Married since</span>

                    <strong>
                        {new Date(data.marriage.date).toLocaleDateString()}
                    </strong>
                </div>
            {/if}
        </div>
    </section>

    <footer>
        Profile information is provided by Discord OAuth2. This page is
        read-only.
    </footer>
</div>

<style>
    .page {
        display: flex;
        flex-direction: column;
        gap: 32px;
        max-width: 1000px;
    }

    header h1 {
        font-size: 30px;
        font-weight: 650;
        letter-spacing: -1px;
    }

    header p,
    .details > p {
        margin-top: 6px;
        color: var(--text-secondary);
        font-size: 14px;
    }

    .profile {
        display: flex;
        align-items: center;
        gap: 24px;
        padding: 32px;
        background: linear-gradient(115deg, #1b3538, #1a2029 75%);
        border: 1px solid #314247;
        border-radius: var(--radius);
    }

    .avatar {
        display: grid;
        place-items: center;
        width: 96px;
        height: 96px;
        flex-shrink: 0;
        border-radius: 50%;
        border: 2px solid var(--accent);
        overflow: hidden;
        background: var(--accent-muted);
        color: var(--accent);
        font-size: 36px;
        font-weight: 700;
    }

    .avatar img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }

    .identity {
        min-width: 0;
        overflow-wrap: anywhere;
    }

    .eyebrow {
        font-size: 10px;
        font-weight: 600;
        letter-spacing: 2px;
        color: var(--accent);
    }

    .identity h2 {
        margin: 8px 0 4px;
        font-size: 26px;
        letter-spacing: -0.6px;
    }

    .identity p {
        color: var(--text-secondary);
        font-size: 14px;
    }

    .roles {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        margin-top: 16px;
    }

    .role {
        padding: 5px 10px;
        background: #ffffff09;
        border: 1px solid #ffffff15;
        border-radius: 6px;
        color: var(--text-secondary);
        font-size: 11px;
    }

    .role.admin,
    .role.connected,
    .connected {
        color: var(--accent);
    }

    .details h2 {
        font-size: 19px;
        font-weight: 600;
    }

    .details-card {
        margin-top: 16px;
        padding: 8px 24px;
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: var(--radius);
    }

    .detail {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 16px;
        padding: 18px 0;
        border-bottom: 1px solid var(--border);
        font-size: 14px;
    }

    .detail:last-child {
        border-bottom: none;
    }

    .detail span {
        color: var(--text-secondary);
    }

    .detail strong {
        font-weight: 500;
        text-align: right;
        overflow-wrap: anywhere;
    }

    .mono {
        font-family: monospace;
        font-size: 13px;
    }

    footer {
        padding: 16px 0;
        border-top: 1px solid var(--border);
        color: var(--text-muted);
        font-size: 12px;
    }

    @media (max-width: 760px) {
        .profile {
            padding: 24px;
            flex-direction: column;
            align-items: flex-start;
        }

        .identity h2 {
            font-size: 22px;
        }

        .detail {
            flex-wrap: wrap;
        }
    }

    .detail a {
        color: var(--accent);
        text-decoration: none;
    }

    .detail a:hover {
        text-decoration: underline;
    }
</style>
