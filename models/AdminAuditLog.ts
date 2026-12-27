import mongoose, {
  Schema,
  type Document as MongooseDocument,
  models,
  model,
} from "mongoose"

export interface IAdminAuditLog extends MongooseDocument {
  actorEmail: string
  actorName?: string
  action: string
  section: string
  target?: string
  details?: string
  createdAt: Date
}

const AdminAuditLogSchema = new Schema<IAdminAuditLog>(
  {
    actorEmail: { type: String, required: true, trim: true, lowercase: true },
    actorName: { type: String, trim: true, default: "" },
    action: { type: String, required: true, trim: true },
    section: { type: String, required: true, trim: true, index: true },
    target: { type: String, trim: true, default: "" },
    details: { type: String, trim: true, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
)

// Auto-expire audit logs after 90 days to keep MongoDB storage lean
AdminAuditLogSchema.index(
  { createdAt: 1 },
  { expireAfterSeconds: 60 * 60 * 24 * 90 }
)

export default (models.AdminAuditLog as mongoose.Model<IAdminAuditLog>) ||
  model<IAdminAuditLog>("AdminAuditLog", AdminAuditLogSchema)
