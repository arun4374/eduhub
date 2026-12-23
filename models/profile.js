const mongoose = require("mongoose")

const bookmarkSchema = new mongoose.Schema(
  {
    kind: {
      type: String,
      enum: ["subject", "qp"],
      required: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    code: {
      type: String,
      trim: true,
      default: "",
    },
    href: {
      type: String,
      required: true,
      trim: true,
    },
    savedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false }
)

const profileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    department: {
      type: String,
      trim: true,
    },
    semester: {
      type: String,
      trim: true,
    },
    institute: {
      type: String,
      trim: true,
    },
    dateOfBirth: {
      type: Date,
    },
    bookmarks: {
      type: [bookmarkSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
)

module.exports =
  mongoose.models.Profile || mongoose.model("Profile", profileSchema)
