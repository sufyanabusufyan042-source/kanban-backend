const mongoose = require("mongoose");
const { Schema } = mongoose;

const BoardSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    // Incremented on every successful create/update/move/delete of a
    // column or card on this board. Lets a reconnecting client compare
    // the boardVersion it last saw against the current one instead of
    // diffing every card individually. See events.md -> board:state.
    boardVersion: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const Board = mongoose.model("Board", BoardSchema);

module.exports = { Board };
