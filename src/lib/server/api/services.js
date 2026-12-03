import { queryAPI } from "#lib/server/api/fetch.js";

export const getServices = async function () {
    return await queryAPI("/services");
};