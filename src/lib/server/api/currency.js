import {
    getAPI,
    queryAPI,
    postAPI
} from "#lib/server/api/fetch.js";

export const getCurrencyUser = async function (userId, name) {
    return await postAPI("/currency", {
        userId,
        name
    });
};

export const getLeaderboard = async function (depth = 10) {
    return await queryAPI("/currency", {
        depth
    });
};

export const getItemCatalog = async function () {
    return await getAPI("/currency/shop");
};