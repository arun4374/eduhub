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
    studyData: {
      cgpaRows: {
        type: [
          {
            id: String,
            label: String,
            gpa: String,
            credits: String,
          },
        ],
        default: [],
      },
      cgpaValue: { type: Number, default: null },
      attendanceConducted: { type: String, default: "" },
      attendanceAttended: { type: String, default: "" },
      attendancePercentage: { type: Number, default: null },
      updatedAt: { type: Date, default: null },
    },
    recentSubjects: {
      type: [
        {
          slug: { type: String, required: true, trim: true },
          code: { type: String, required: true, trim: true },
          name: { type: String, required: true, trim: true },
          department: { type: String, default: "", trim: true },
          semester: { type: Number, default: null },
          viewedAt: { type: Date, default: Date.now },
        },
      ],
      default: [],
    },
  },
  {
    timestamps: true,
  }
)

module.exports =
  mongoose.models.Profile || mongoose.model("Profile", profileSchema)
