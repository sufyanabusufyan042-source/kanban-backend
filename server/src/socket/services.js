// Bridges the REST-layer services (async, throw Error("CODE") on failure)
// to the shape socket/events/board.js and socket/events/card.js expect
// (getBoardState resolves to a plain object; the write functions resolve
// to either { card } on success or { error, latestCard } on failure).
//
// This is the only file that needs to know about both worlds — nothing
// in ../services/*.js or ../routes/*.js changes because of Socket.IO.

const boardService = require("../services/board.service");
const cardService = require("../services/card.service");

async function getBoardState(boardId) {
  return boardService.getBoardState(boardId);
}

// events.md's card:create payload has no position — card.service.js
// fills in an end-of-column default when none is given.
async function createCard(boardId, { columnId, title, description }) {
  return cardService.createCard({ boardId, columnId, title, description });
}

async function updateCard(boardId, cardId, version, changes) {
  try {
    const card = await cardService.updateCard(cardId, version, changes);
    return { card };
  } catch (err) {
    return { error: err.message, latestCard: await safeGetCard(cardId) };
  }
}

async function deleteCard(boardId, cardId, version) {
  try {
    await cardService.deleteCard(cardId, version);
    return {};
  } catch (err) {
    return { error: err.message, latestCard: await safeGetCard(cardId) };
  }
}

// events.md's card:move sends { fromColumn, toColumn, position };
// fromColumn is for the client's own move-out animation and isn't
// needed server-side, so only toColumn and position are used here.
async function moveCard(boardId, cardId, version, { toColumn, position }) {
  try {
    const card = await cardService.moveCard(cardId, version, toColumn, position);
    return { card };
  } catch (err) {
    return { error: err.message, latestCard: await safeGetCard(cardId) };
  }
}

async function safeGetCard(cardId) {
  try {
    return await cardService.getCard(cardId);
  } catch {
    return null;
  }
}

module.exports = {
  getBoardState,
  createCard,
  updateCard,
  deleteCard,
  moveCard,
};
