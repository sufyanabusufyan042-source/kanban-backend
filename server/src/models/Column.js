const mongoose = require("mongoose");
const { Schema } = mongoose;

const ColumnSchema = new Schema(
  {
    boardId: {
      type: Schema.Types.ObjectId,
      ref: "Board",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    position: {
      type: Number,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Column = mongoose.model("Column", ColumnSchema);

module.exports = { Column };
