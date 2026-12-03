import {
    queryAPI,
    postAPI
} from "#lib/server/api/fetch.js";

export const getServices = async function () {
    return await queryAPI("/services");
};

export const serviceAction = async function (name, action) {
    return await postAPI("/services/action", {
        name,
        action
    });
};