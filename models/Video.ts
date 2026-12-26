import mongoose, {
  Schema,
  type Document as MongooseDocument,
  models,
  model,
} from "mongoose"

export interface IVideo extends MongooseDocument {
  title: string
  topic: string
  youtubeUrl: string
  videoId: string
  channelName: string
  department: string
  semester?: string
  subjectCode?: string
  unit?: string
  duration?: string
  createdAt: Date
  updatedAt: Date
}

const VideoSchema = new Schema<IVideo>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    topic: { type: String, required: true, trim: true, maxlength: 120 },
    youtubeUrl: { type: String, required: true, trim: true },
    videoId: { type: String, required: true, trim: true, index: true },
    channelName: { type: String, trim: true, default: "YouTube" },
    department: {
      type: String,
      trim: true,
      uppercase: true,
      default: "ALL",
      index: true,
    },
    semester: { type: String, trim: true, default: "" },
    subjectCode: { type: String, trim: true, uppercase: true, default: "" },
    unit: { type: String, trim: true, default: "" },
    duration: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
)

export default (models.Video as mongoose.Model<IVideo>) ||
  model<IVideo>("Video", VideoSchema)
