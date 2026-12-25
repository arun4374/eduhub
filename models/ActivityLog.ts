import mongoose, {
  Schema,
  type Document as MongooseDocument,
  models,
  model,
} from "mongoose"

export type ActivityAction =
  | "login"
  | "profile_update"
  | "password_change"
  | "bookmark_add"
  | "bookmark_remove"
  | "report_submit"
  | "contribution_submit"
  | "data_export"
  | "account_deactivate"
  | "study_sync"
  | "forum_post"
  | "forum_reply"

export interface IActivityLog extends MongooseDocument {
  userId?: mongoose.Types.ObjectId
  email: string
  action: ActivityAction
  title: string
  detail?: string
  href?: string
  createdAt: Date
}

const ActivityLogSchema = new Schema<IActivityLog>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      index: true,
    },
    email: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    action: {
      type: String,
      enum: [
        "login",
        "profile_update",
        "password_change",
        "bookmark_add",
        "bookmark_remove",
        "report_submit",
        "contribution_submit",
        "data_export",
        "account_deactivate",
        "study_sync",
        "forum_post",
        "forum_reply",
      ],
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    detail: {
      type: String,
      trim: true,
    },
    href: {
      type: String,
      trim: true,
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

ActivityLogSchema.index({ email: 1, createdAt: -1 })

export default (models.ActivityLog as mongoose.Model<IActivityLog>) ||
  model<IActivityLog>("ActivityLog", ActivityLogSchema)
