export const getBot = function (bots, id) {
    return bots.find(bot => bot.id === id);
};

export const getBotName = function (bots, id) {
    return getBot(bots, id)?.name ?? id;
};

export const getBotColor = function (bots, id) {
    return getBot(bots, id)?.color ?? "#929baa";
};