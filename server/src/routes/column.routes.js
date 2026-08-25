const { Router } = require("express");
const {
  createColumn,
  getColumns,
  updateColumn,
  deleteColumn,
} = require("../services/column.service");

const router = Router();

router.get("/", async (req, res) => {
  try {
    const boardId = req.query.boardId;

    if (!boardId) {
      return res.status(400).json({ error: "BOARD_ID_REQUIRED" });
    }

    const columns = await getColumns(boardId);
    res.json(columns);
  } catch (error) {
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { boardId, name, position } = req.body;

    if (!boardId || !name || position === undefined) {
      return res.status(400).json({ error: "BOARD_ID_NAME_POSITION_REQUIRED" });
    }

    const column = await createColumn(boardId, name, position);
    res.status(201).json(column);
  } catch (error) {
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.patch("/:columnId", async (req, res) => {
  try {
    const { name, position } = req.body;
    const column = await updateColumn(req.params.columnId, { name, position });

    if (!column) {
      return res.status(404).json({ error: "COLUMN_NOT_FOUND" });
    }

    res.json(column);
  } catch (error) {
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.delete("/:columnId", async (req, res) => {
  try {
    const column = await deleteColumn(req.params.columnId);

    if (!column) {
      return res.status(404).json({ error: "COLUMN_NOT_FOUND" });
    }

    res.status(204).send();
  } catch (error) {
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

module.exports = router;
