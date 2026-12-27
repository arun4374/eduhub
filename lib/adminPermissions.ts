export const ADMIN_PERMISSION_LIST = [
  {
    id: "subjects",
    label: "Subjects",
    description: "Add, edit, or delete subjects and syllabus",
  },
  {
    id: "documents",
    label: "QPs & Notes",
    description: "Add, edit, or delete question papers and notes",
  },
  {
    id: "videos",
    label: "Videos",
    description: "Add, edit, or delete YouTube videos and playlists",
  },
  {
    id: "important_questions",
    label: "Important Qs",
    description: "Add, edit, or delete Unit-wise Important Questions pages",
  },
  {
    id: "forum",
    label: "Forum",
    description: "Pin, lock, solve, or delete forum threads",
  },
  {
    id: "contributions",
    label: "Contributions",
    description: "Approve or reject student submissions",
  },
  {
    id: "reports",
    label: "Issue Reports",
    description: "Manage student bug and broken-link tickets",
  },
  {
    id: "updates",
    label: "Live Updates",
    description: "Publish, edit, pin, or delete exam announcements",
  },
  {
    id: "users",
    label: "Users",
    description: "View, deactivate, or reactivate user accounts",
  },
] as const

export type AdminPermission = (typeof ADMIN_PERMISSION_LIST)[number]["id"]

export const ALL_ADMIN_PERMISSIONS: AdminPermission[] = ADMIN_PERMISSION_LIST.map(
  (p) => p.id
)

const VALID_SET = new Set<string>(ALL_ADMIN_PERMISSIONS)

export function sanitizeAdminPermissions(raw: unknown): AdminPermission[] {
  if (!Array.isArray(raw)) return []
  const out = new Set<AdminPermission>()
  for (const item of raw) {
    if (typeof item === "string" && VALID_SET.has(item)) {
      out.add(item as AdminPermission)
    }
  }
  return Array.from(out)
}
