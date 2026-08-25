const { Card } = require("../models/Card");
const { Column } = require("../models/Column");
const { Board } = require("../models/Board");

// Cards don't come with a position from the socket contract (events.md's
// card:create payload has no position field), so when one isn't supplied
// we append the card to the end of its column.
async function getNextPosition(columnId) {
  const lastCard = await Card.findOne({ columnId }).sort({ position: -1 });
  return lastCard ? lastCard.position + 1000 : 1000;
}

async function bumpBoardVersion(boardId) {
  await Board.findByIdAndUpdate(boardId, { $inc: { boardVersion: 1 } });
}

async function createCard(data) {
  const position =
    data.position !== undefined && data.position !== null
      ? data.position
      : await getNextPosition(data.columnId);

  const card = await Card.create({
    boardId: data.boardId,
    columnId: data.columnId,
    title: data.title,
    description: data.description,
    position,
  });

  await bumpBoardVersion(data.boardId);

  return card;
}

async function getCard(cardId) {
  const card = await Card.findById(cardId);

  if (!card) {
    throw new Error("CARD_NOT_FOUND");
  }

  return card;
}

// Simple read-then-write version check.
// Prefer updateCard() below (atomic) for production use.
async function updateCardSimple(cardId, expectedVersion, data) {
  const card = await Card.findById(cardId);

  if (!card) {
    throw new Error("CARD_NOT_FOUND");
  }

  if (card.version !== expectedVersion) {
    throw new Error("VERSION_CONFLICT");
  }

  card.title = data.title ?? card.title;
  card.description = data.description ?? card.description;
  card.version += 1;

  await card.save();
  await bumpBoardVersion(card.boardId);

  return card;
}

// Atomic version-checked update: the version check and the write
// happen as a single MongoDB operation, avoiding a race between
// the read and the write.
async function updateCard(cardId, expectedVersion, data) {
  const updatedCard = await Card.findOneAndUpdate(
    { _id: cardId, version: expectedVersion },
    { $set: data, $inc: { version: 1 } },
    { new: true, runValidators: true }
  );

  if (!updatedCard) {
    const existingCard = await Card.findById(cardId);

    if (!existingCard) {
      throw new Error("CARD_NOT_FOUND");
    }

    throw new Error("VERSION_CONFLICT");
  }

  await bumpBoardVersion(updatedCard.boardId);

  return updatedCard;
}

async function deleteCard(cardId, expectedVersion) {
  const deletedCard = await Card.findOneAndDelete({
    _id: cardId,
    version: expectedVersion,
  });

  if (deletedCard) {
    await bumpBoardVersion(deletedCard.boardId);
    return deletedCard;
  }

  const card = await Card.findById(cardId);

  if (!card) {
    throw new Error("CARD_NOT_FOUND");
  }

  throw new Error("VERSION_CONFLICT");
}

async function moveCard(cardId, expectedVersion, columnId, position) {
  const column = await Column.findById(columnId);

  if (!column) {
    throw new Error("COLUMN_NOT_FOUND");
  }

  const updatedCard = await Card.findOneAndUpdate(
    { _id: cardId, version: expectedVersion },
    { $set: { columnId, position }, $inc: { version: 1 } },
    { new: true }
  );

  if (!updatedCard) {
    const card = await Card.findById(cardId);

    if (!card) {
      throw new Error("CARD_NOT_FOUND");
    }

    throw new Error("VERSION_CONFLICT");
  }

  await bumpBoardVersion(updatedCard.boardId);

  return updatedCard;
}

module.exports = {
  createCard,
  getCard,
  updateCardSimple,
  updateCard,
  deleteCard,
  moveCard,
  getNextPosition,
};
