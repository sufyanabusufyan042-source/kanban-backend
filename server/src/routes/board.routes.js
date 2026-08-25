const { Router } = require("express");
const { createBoard, getBoards, getBoard } = require("../services/board.service");

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const boards = await getBoards();
    res.json(boards);
  } catch (error) {
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.get("/:boardId", async (req, res) => {
  try {
    const board = await getBoard(req.params.boardId);
    res.json(board);
  } catch (error) {
    if (error.message === "BOARD_NOT_FOUND") {
      return res.status(404).json({ error: "BOARD_NOT_FOUND" });
    }
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) {
      return res.status(400).json({ error: "NAME_REQUIRED" });
    }

    const board = await createBoard(name);
    res.status(201).json(board);
  } catch (error) {
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

module.exports = router;
