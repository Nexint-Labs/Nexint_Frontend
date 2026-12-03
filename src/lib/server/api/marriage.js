import { postAPI } from "./fetch.js";

export const getMarriage = async function (userId) {
    return await postAPI("/marriage/getStatus", {
        userId
    });
};