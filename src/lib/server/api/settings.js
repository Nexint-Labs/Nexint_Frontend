import {
    queryAPI,
    patchAPI,
    delAPI
} from "#lib/server/api/fetch.js";

export const getUserSettings = async function (userId) {
    return await queryAPI("/settings/user", {
        userId
    });
};

export const getSettingsDefinitions = async function () {
    return await queryAPI("/settings/definitions");
};

export const setUserSettings = async function (
    userId,
    settings
) {
    return await patchAPI("/settings/user", {
        userId,
        settings
    });
};

export const resetUserSettings = async function (userId) {
    return await delAPI("/settings/user", {
        userId
    });
};