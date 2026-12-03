import { redirect } from "@sveltejs/kit";
import { getMarriage } from "#lib/server/api/marriage.js";
import { queryUser } from "#lib/server/api/analytics.js";

export const load = async function ({ locals, setHeaders }) {
    if (!locals.user) {
        redirect(303, "/");
    }

    setHeaders({
        "Cache-Control": "private, no-store"
    });

    const result = await getMarriage(locals.user.id);

    let marriage = {
        status: "unavailable",
        partnerId: null,
        partnerName: null,
        date: null
    };

    if (!result.error && Array.isArray(result.members)) {
        const partnerId = result.members.find(
            id => id !== locals.user.id
        );

        if (partnerId) {
            const partner = await queryUser(partnerId);

            let partnerName = partnerId;

            if (!partner.error && partner.content?.name) {
                partnerName = partner.content.name;
            }

            marriage = {
                status: "married",
                partnerId,
                partnerName,
                date: result.date
            };
        }
    } else if (result.desc === "You are not married.") {
        marriage.status = "single";
    } else if (result.status === 410) {
        marriage.status = "private";
    }

    return {
        user: {
            id: locals.user.id,
            username: locals.user.username,
            displayName: locals.user.displayName,
            avatar: locals.user.avatar
        },

        marriage,
        isAdmin: locals.isAdmin
    };
};