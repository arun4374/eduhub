import mongoose, {
  Schema,
  type Document as MongooseDocument,
  models,
  model,
} from "mongoose"

export interface IImportantUnit {
  unitNumber: number
  unitTitle: string
  partA: string[]
  partB: string[]
  rareTopics: string[]
}

export interface IImportantQuestion extends MongooseDocument {
  title: string
  slug: string
  subjectCode: string
  subjectName: string
  department: string
  semester: string
  regulation: string
  examSession?: string
  authorName: string
  description?: string
  units: IImportantUnit[]
  partC: string[]
  syllabusMarkdown?: string
  tags: string[]
  views: number
  isPublished: boolean
  createdAt: Date
  updatedAt: Date
}

const ImportantUnitSchema = new Schema<IImportantUnit>(
  {
    unitNumber: { type: Number, required: true, min: 1, max: 10 },
    unitTitle: { type: String, trim: true, default: "" },
    partA: { type: [String], default: [] },
    partB: { type: [String], default: [] },
    rareTopics: { type: [String], default: [] },
  },
  { _id: false }
)

const ImportantQuestionSchema = new Schema<IImportantQuestion>(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    subjectCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    subjectName: { type: String, required: true, trim: true, maxlength: 160 },
    department: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    semester: { type: String, trim: true, default: "" },
    regulation: { type: String, trim: true, default: "2021" },
    examSession: { type: String, trim: true, default: "" },
    authorName: { type: String, trim: true, default: "Arivon Team" },
    description: { type: String, trim: true, default: "" },
    units: { type: [ImportantUnitSchema], default: [] },
    partC: { type: [String], default: [] },
    syllabusMarkdown: { type: String, default: "" },
    tags: { type: [String], default: [] },
    views: { type: Number, default: 0 },
    isPublished: { type: Boolean, default: true, index: true },
  },
  { timestamps: true }
)

export default (models.ImportantQuestion as mongoose.Model<IImportantQuestion>) ||
  model<IImportantQuestion>("ImportantQuestion", ImportantQuestionSchema)
