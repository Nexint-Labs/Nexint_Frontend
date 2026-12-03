import { redirect, fail } from "@sveltejs/kit";

import {
    getCurrencyUser,
    getLeaderboard,
    getItemCatalog
} from "#lib/server/api/currency.js";

const formatLeaderboard = function (records) {
    if (!Array.isArray(records)) {
        return [];
    }

    return records.map(record => ({
        name: record.name,
        value: record.value
    }));
};

export const load = async function ({
    locals,
    setHeaders
}) {
    if (!locals.user) {
        redirect(303, "/");
    }

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    const result = await getLeaderboard(10);

    let leaderboard = null;

    if (!result.error && result.content) {
        leaderboard = {
            balance: formatLeaderboard(result.content.balance),
            bank: formatLeaderboard(result.content.bank)
        };
    }

    return {
        leaderboard
    };
};

export const actions = {
    account: async function ({ locals }) {
        if (!locals.user) {
            redirect(303, "/");
        }

        const result = await getCurrencyUser(
            locals.user.id,
            locals.user.username
        );

        if (result.error || !result.content) {
            if (result.status === 410) {
                return fail(410, {
                    error: true,
                    message: "Your account is opted out of the economy system."
                });
            }

            return fail(502, {
                error: true,
                message: "Could not retrieve your economy account."
            });
        }

        const content = result.content;

        const catalog = await getItemCatalog();

        let items = [];

        if (!catalog.error && Array.isArray(catalog.content)) {
            items = catalog.content;
        }

        const inventory = [];

        if (Array.isArray(content.inv)) {
            for (const record of content.inv) {
                if (Number(record.value) <= 0) {
                    continue;
                }

                const item = items.find(entry =>
                    String(entry.id) === String(record.name) ||
                    entry.name === record.name
                );

                inventory.push({
                    id: record.name,
                    name: item?.name ?? `Item #${record.name}`,
                    value: record.value
                });
            }
        }

        return {
            account: {
                balance: content.balance?.value ?? 0,
                bank: content.bank?.value ?? 0,
                bankCapacity: content.bank?.maxValue ?? 0,
                itemNetWorth: content.itemNetWorth ?? 0,

                level: content.misc?.level ?? 1,
                exp: content.misc?.exp ?? 0,
                nextLevel: content.misc?.nextLevel ?? 0,
                robbable: content.misc?.robbable,

                job: content.jobInfo?.name ?? null,
                wage: content.job?.wage ?? null,

                inventory: inventory
            }
        };
    }
};