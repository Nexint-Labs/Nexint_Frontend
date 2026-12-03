import {
    queryAPI,
    postAPI
} from "#lib/server/api/fetch.js";

export const getNotifications = async function (
    userId,
    viewAll = false
) {
    return await queryAPI("/notifs", {
        userId,
        refresh: false,
        viewAll
    });
};

export const markNotificationsRead = async function (userId) {
    return await postAPI("/notifs", {
        userId,
        refresh: true
    });
};