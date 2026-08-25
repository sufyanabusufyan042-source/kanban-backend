const { Board } = require("../models/Board");
const { Column } = require("../models/Column");
const { Card } = require("../models/Card");

async function createBoard(name) {
  return Board.create({ name });
}

async function getBoards() {
  return Board.find().sort({ createdAt: 1 });
}

// Nested shape: used by the REST route GET /boards/:id, where a client
// wants columns with their cards already grouped for rendering.
async function getBoard(boardId) {
  const board = await Board.findById(boardId);

  if (!board) {
    throw new Error("BOARD_NOT_FOUND");
  }

  const columns = await Column.find({ boardId: board._id }).sort({
    position: 1,
  });

  const result = [];

  for (const column of columns) {
    const cards = await Card.find({ columnId: column._id }).sort({
      position: 1,
    });

    result.push({
      ...column.toObject(),
      cards,
    });
  }

  return {
    ...board.toObject(),
    columns: result,
  };
}

// Flat shape: matches events.md's board:state payload exactly
// ({ board, columns, cards, boardVersion }), used by the Socket.IO
// board:join / board:resync handlers in socket/events/board.js.
async function getBoardState(boardId) {
  const board = await Board.findById(boardId);

  if (!board) {
    throw new Error("BOARD_NOT_FOUND");
  }

  const columns = await Column.find({ boardId: board._id }).sort({
    position: 1,
  });

  const cards = await Card.find({ boardId: board._id }).sort({
    position: 1,
  });

  return {
    board: board.toObject(),
    columns: columns.map((c) => c.toObject()),
    cards: cards.map((c) => c.toObject()),
    boardVersion: board.boardVersion,
  };
}

module.exports = { createBoard, getBoards, getBoard, getBoardState };
