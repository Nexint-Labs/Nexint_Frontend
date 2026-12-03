export const bots = [
    {
        id: "1459057307215331359",
        name: "Miku",
        color: "#39c5bb"
    },
    {
        id: "1502561636513480724",
        name: "Teto",
        color: "#e85d75"
    },
    {
        id: "1566650242907119707",
        name: "Neru",
        color: "#e8e65d"
    },
    {
        id: "1462609882279575705",
        name: "Kanade",
        color: "#e2e2e2"
    }
];

export const getBot = function (id) {
    return bots.find(bot => bot.id === id);
};

export const getBotName = function (id) {
    return getBot(id)?.name ?? id;
};

export const getBotColor = function (id) {
    return getBot(id)?.color ?? "#929baa";
};