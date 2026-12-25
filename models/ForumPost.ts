import mongoose, {
  Schema,
  type Document as MongooseDocument,
  models,
  model,
} from "mongoose"

export const FORUM_CATEGORIES = [
  "exams",
  "results",
  "subjects",
  "placements",
  "general",
] as const

export type ForumCategory = (typeof FORUM_CATEGORIES)[number]

export interface IForumReply {
  _id: mongoose.Types.ObjectId
  authorId: string
  authorName: string
  authorEmail: string
  authorPicture?: string
  body: string
  upvotes: string[]
  createdAt: Date
}

export interface IForumPost extends MongooseDocument {
  title: string
  slug: string
  body: string
  category: ForumCategory
  department?: string
  subjectCode?: string
  authorId: string
  authorName: string
  authorEmail: string
  authorPicture?: string
  upvotes: string[]
  replies: IForumReply[]
  isSolved: boolean
  isPinned: boolean
  isLocked: boolean
  views: number
  createdAt: Date
  updatedAt: Date
}

const ForumReplySchema = new Schema<IForumReply>(
  {
    authorId: { type: String, required: true },
    authorName: { type: String, required: true, trim: true },
    authorEmail: { type: String, required: true, lowercase: true, trim: true },
    authorPicture: { type: String, default: "" },
    body: { type: String, required: true, trim: true, maxlength: 2000 },
    upvotes: { type: [String], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
)

const ForumPostSchema = new Schema<IForumPost>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    slug: { type: String, required: true, unique: true, index: true },
    body: { type: String, required: true, trim: true, maxlength: 4000 },
    category: {
      type: String,
      enum: FORUM_CATEGORIES,
      default: "general",
      index: true,
    },
    department: { type: String, trim: true, uppercase: true, default: "" },
    subjectCode: { type: String, trim: true, uppercase: true, default: "" },
    authorId: { type: String, required: true, index: true },
    authorName: { type: String, required: true, trim: true },
    authorEmail: { type: String, required: true, lowercase: true, trim: true },
    authorPicture: { type: String, default: "" },
    upvotes: { type: [String], default: [] },
    replies: { type: [ForumReplySchema], default: [] },
    isSolved: { type: Boolean, default: false, index: true },
    isPinned: { type: Boolean, default: false, index: true },
    isLocked: { type: Boolean, default: false },
    views: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
)

export default (models.ForumPost as mongoose.Model<IForumPost>) ||
  model<IForumPost>("ForumPost", ForumPostSchema)
