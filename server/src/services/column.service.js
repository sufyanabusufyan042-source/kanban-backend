const { Column } = require("../models/Column");
const { Board } = require("../models/Board");

async function bumpBoardVersion(boardId) {
  await Board.findByIdAndUpdate(boardId, { $inc: { boardVersion: 1 } });
}

async function createColumn(boardId, name, position) {
  const column = await Column.create({ boardId, name, position });
  await bumpBoardVersion(boardId);
  return column;
}

async function getColumns(boardId) {
  return Column.find({ boardId }).sort({ position: 1 });
}

async function updateColumn(columnId, data) {
  const column = await Column.findByIdAndUpdate(columnId, data, {
    new: true,
    runValidators: true,
  });

  if (column) {
    await bumpBoardVersion(column.boardId);
  }

  return column;
}

async function deleteColumn(columnId) {
  const column = await Column.findByIdAndDelete(columnId);

  if (column) {
    await bumpBoardVersion(column.boardId);
  }

  return column;
}

module.exports = { createColumn, getColumns, updateColumn, deleteColumn };
