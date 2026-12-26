'use client'

import React, { useState, type FormEvent } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  Loader2,
  Save,
  LogOut,
  ArrowUpRight,
  GraduationCap,
} from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Alertcard as AlertCard, type AlertType } from "@/components/ui/Alertcard"
import { resolveDepartmentConfig } from "@/config/departments"

interface ProfileFormProps {
  initialUser: {
    name: string
    email: string
    picture?: string
    department?: string
    semester?: string
    institute?: string
  }
}

const DEPARTMENTS = ["CSE", "ECE", "EEE", "MECH", "CIVIL", "IT", "AIDS", "CYBER"]
const SEMESTERS = ["1", "2", "3", "4", "5", "6", "7", "8"]

const inputClass =
  "h-11 rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20 text-sm"

export function ProfileForm({ initialUser }: ProfileFormProps) {
  const router = useRouter()
  const [name, setName] = useState(initialUser.name || "")
  const [department, setDepartment] = useState(
    resolveDepartmentConfig(initialUser.department)?.shortName ||
      initialUser.department ||
      ""
  )
  const [semester, setSemester] = useState(initialUser.semester || "")
  const [institute, setInstitute] = useState(initialUser.institute || "")
  const [saving, setSaving] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(
    null
  )

  const handleSave = async (e: FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setAlert(null)

    try {
      const res = await fetch(
        `/api/profile?email=${encodeURIComponent(initialUser.email)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            department: department || undefined,
            semester: semester || undefined,
            institute: institute.trim(),
          }),
        }
      )
      const data = await res.json()
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Could not update profile.")
      }
      setAlert({ type: "success", message: "Profile saved successfully!" })
      router.refresh()
    } catch (error: any) {
      setAlert({
        type: "error",
        message: error.message || "Failed to save changes.",
      })
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = async () => {
    setSigningOut(true)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      window.location.href = "/"
    } catch {
      setSigningOut(false)
    }
  }

  return (
    <>
      <div className="space-y-6">
        {/* User Summary Card */}
        <div className="p-6 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-4 min-w-0">
            {initialUser.picture ? (
              <img
                src={initialUser.picture}
                alt={name || "Student"}
                className="h-14 w-14 rounded-2xl object-cover border border-gray-200 dark:border-zinc-700 shrink-0"
              />
            ) : (
              <div className="h-14 w-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-xl font-bold shrink-0">
                {(name || initialUser.email).charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-gray-900 dark:text-gray-50 truncate">
                {name || "Student"}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 truncate">
                {initialUser.email}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {(() => {
              const deptConfig = resolveDepartmentConfig(department)
              if (!deptConfig) return null
              return (
                <Link
                  href={`/department/${deptConfig.slug}`}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-500/25 transition-colors"
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>My {deptConfig.shortName} Subjects</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              )
            })()}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={signingOut}
              className="h-9 px-3.5 rounded-xl border-gray-200 dark:border-zinc-700 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5 mr-1.5" />
              <span>{signingOut ? "Signing out..." : "Sign out"}</span>
            </Button>
          </div>
        </div>

        {/* Profile Details Form */}
        <form
          onSubmit={handleSave}
          className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618] shadow-sm space-y-5"
        >
          <div className="pb-3 border-b border-gray-100 dark:border-zinc-800/80">
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-50">
              Academic Preferences
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
              Keep your branch and semester up to date for quick shortcuts.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Full Name</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your name"
                className={inputClass}
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-institute">College / Institute</Label>
              <Input
                id="profile-institute"
                value={institute}
                onChange={(e) => setInstitute(e.target.value)}
                placeholder="e.g. CEG, MIT, or your college"
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="profile-dept">Department</Label>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger id="profile-dept" className={inputClass}>
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  {DEPARTMENTS.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-sem">Current Semester</Label>
              <Select value={semester} onValueChange={setSemester}>
                <SelectTrigger id="profile-sem" className={inputClass}>
                  <SelectValue placeholder="Select semester" />
                </SelectTrigger>
                <SelectContent>
                  {SEMESTERS.map((s) => (
                    <SelectItem key={s} value={s}>
                      Semester {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto h-10 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </form>
      </div>

      <AlertCard
        open={!!alert}
        type={alert?.type ?? "info"}
        message={alert?.message ?? ""}
        onClose={() => setAlert(null)}
        autoCloseMs={alert?.type === "success" ? 4000 : undefined}
      />
    </>
  )
}
