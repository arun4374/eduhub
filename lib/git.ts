import "server-only"
import { execFileSync } from "child_process"
import path from "path"

// Cache to avoid running git multiple times for the same file during a single build
const dateCache = new Map<string, Date>()

/**
 * Returns the date of the most recent git commit that modified `filePath` itself.
 * Unrelated commits elsewhere in the repository do NOT change this date.
 *
 * If git is unavailable or the clone is shallow without history for this file,
 * returns `fallbackDate` (when provided) instead of the current build date so
 * unrelated deployments never falsely bump the "Last Updated" label.
 */
export function getLastUpdatedDateForFile(
  filePath: string,
  fallbackDate?: string | Date
): Date {
  const absoluteFilePath = path.resolve(filePath)
  const fallbackKey = fallbackDate ? String(fallbackDate) : ""
  const cacheKey = `${absoluteFilePath}::${fallbackKey}`

  if (dateCache.has(cacheKey)) {
    return dateCache.get(cacheKey)!
  }

  try {
    const repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], {
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim()

    // Always use POSIX forward slashes for git pathspecs (important on Windows)
    const relativeFilePath = path
      .relative(repoRoot, absoluteFilePath)
      .split(path.sep)
      .join("/")

    // Check commit history strictly for this single file (no shell interpolation)
    const lastCommitDateStr = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", relativeFilePath],
      {
        cwd: repoRoot,
        stdio: ["ignore", "pipe", "ignore"],
      }
    )
      .toString()
      .trim()

    if (lastCommitDateStr) {
      const parsed = new Date(lastCommitDateStr)
      if (!Number.isNaN(parsed.getTime())) {
        dateCache.set(cacheKey, parsed)
        return parsed
      }
    }
  } catch {
    console.warn(
      `Could not read git last-updated date for ${filePath}. Using fallback date.`
    )
  }

  const fallback =
    fallbackDate instanceof Date
      ? fallbackDate
      : fallbackDate
      ? new Date(fallbackDate)
      : new Date()

  const safeDate = Number.isNaN(fallback.getTime()) ? new Date() : fallback
  dateCache.set(cacheKey, safeDate)
  return safeDate
}
