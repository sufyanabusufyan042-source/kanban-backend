const { Router } = require("express");
const {
  createCard,
  getCard,
  updateCard,
  deleteCard,
  moveCard,
} = require("../services/card.service");

const router = Router();

router.get("/:cardId", async (req, res) => {
  try {
    const card = await getCard(req.params.cardId);
    res.json(card);
  } catch (error) {
    if (error.message === "CARD_NOT_FOUND") {
      return res.status(404).json({ error: "CARD_NOT_FOUND" });
    }
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.post("/", async (req, res) => {
  try {
    const { boardId, columnId, title, description, position } = req.body;

    if (!boardId || !columnId || !title || position === undefined) {
      return res.status(400).json({
        error: "BOARD_ID_COLUMN_ID_TITLE_POSITION_REQUIRED",
      });
    }

    const card = await createCard({
      boardId,
      columnId,
      title,
      description,
      position,
    });

    res.status(201).json(card);
  } catch (error) {
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.patch("/:cardId", async (req, res) => {
  try {
    const { version, title, description } = req.body;

    if (version === undefined) {
      return res.status(400).json({ error: "VERSION_REQUIRED" });
    }

    const card = await updateCard(req.params.cardId, version, {
      title,
      description,
    });

    res.json(card);
  } catch (error) {
    if (error.message === "CARD_NOT_FOUND") {
      return res.status(404).json({ error: "CARD_NOT_FOUND" });
    }
    if (error.message === "VERSION_CONFLICT") {
      return res.status(409).json({ error: "VERSION_CONFLICT" });
    }
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.delete("/:cardId", async (req, res) => {
  try {
    const { version } = req.body;

    if (version === undefined) {
      return res.status(400).json({ error: "VERSION_REQUIRED" });
    }

    await deleteCard(req.params.cardId, version);
    res.status(204).send();
  } catch (error) {
    if (error.message === "CARD_NOT_FOUND") {
      return res.status(404).json({ error: "CARD_NOT_FOUND" });
    }
    if (error.message === "VERSION_CONFLICT") {
      return res.status(409).json({ error: "VERSION_CONFLICT" });
    }
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

router.patch("/:cardId/move", async (req, res) => {
  try {
    const { version, columnId, position } = req.body;

    if (version === undefined || !columnId || position === undefined) {
      return res.status(400).json({
        error: "VERSION_COLUMN_ID_POSITION_REQUIRED",
      });
    }

    const card = await moveCard(req.params.cardId, version, columnId, position);
    res.json(card);
  } catch (error) {
    if (error.message === "CARD_NOT_FOUND") {
      return res.status(404).json({ error: "CARD_NOT_FOUND" });
    }
    if (error.message === "COLUMN_NOT_FOUND") {
      return res.status(404).json({ error: "COLUMN_NOT_FOUND" });
    }
    if (error.message === "VERSION_CONFLICT") {
      return res.status(409).json({ error: "VERSION_CONFLICT" });
    }
    res.status(500).json({ error: "INTERNAL_SERVER_ERROR" });
  }
});

module.exports = router;
