import mongoose, {
  Schema,
  type Document as MongooseDocument,
  models,
  model,
} from "mongoose"

export type MaterialType =
  | "question_paper"
  | "notes"
  | "syllabus"
  | "important_questions"
  | "other"

export type ContributionDepartment =
  | "CSE"
  | "ECE"
  | "EEE"
  | "MECH"
  | "CIVIL"
  | "IT"
  | "AIDS"
  | "CYBER"
  | "OTHER"

export type ContributionStatus = "pending" | "approved" | "rejected"

export const MATERIAL_TYPES: MaterialType[] = [
  "question_paper",
  "notes",
  "syllabus",
  "important_questions",
  "other",
]

export const CONTRIBUTION_DEPARTMENTS: ContributionDepartment[] = [
  "CSE",
  "ECE",
  "EEE",
  "MECH",
  "CIVIL",
  "IT",
  "AIDS",
  "CYBER",
  "OTHER",
]

export const CONTRIBUTION_STATUSES: ContributionStatus[] = [
  "pending",
  "approved",
  "rejected",
]

export interface IContribution extends MongooseDocument {
  submissionId: string
  contributorName: string
  contributorEmail: string
  college?: string
  materialType: MaterialType
  department: ContributionDepartment
  regulation: string
  semester: string
  subjectCode: string
  subjectName: string
  examPeriod?: string
  externalLink?: string
  fileName?: string
  fileSize?: number
  notes?: string
  status: ContributionStatus
  createdAt: Date
  updatedAt: Date
}

const ContributionSchema = new Schema<IContribution>(
  {
    submissionId: { type: String, required: true, unique: true, index: true },
    contributorName: { type: String, required: true, trim: true },
    contributorEmail: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    college: { type: String, trim: true },
    materialType: {
      type: String,
      enum: MATERIAL_TYPES,
      required: true,
    },
    department: {
      type: String,
      enum: CONTRIBUTION_DEPARTMENTS,
      required: true,
      index: true,
    },
    regulation: { type: String, required: true, trim: true },
    semester: { type: String, required: true, trim: true },
    subjectCode: {
      type: String,
      required: true,
      trim: true,
      uppercase: true,
      index: true,
    },
    subjectName: { type: String, required: true, trim: true },
    examPeriod: { type: String, trim: true },
    externalLink: { type: String, trim: true },
    fileName: { type: String, trim: true },
    fileSize: { type: Number },
    notes: { type: String, trim: true },
    status: {
      type: String,
      enum: CONTRIBUTION_STATUSES,
      default: "pending",
      index: true,
    },
  },
  { timestamps: true }
)

export default (models.Contribution as mongoose.Model<IContribution>) ||
  model<IContribution>("Contribution", ContributionSchema)
