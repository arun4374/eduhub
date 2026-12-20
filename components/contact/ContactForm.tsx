"use client"

import { useState, type FormEvent } from "react"
import { useGoogleReCaptcha } from "react-google-recaptcha-v3"
import { Loader2, Send } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Label } from "../ui/label"
import { Alertcard as AlertCard, type AlertType } from "@/components/ui/Alertcard"

const positions = ["Student", "Faculty", "Developer", "Other"]
const EMAIL_REGEX = /^[\w-.]+@([\w-]+\.)+[\w-]{2,}$/

type FormData = {
  name: string
  email: string
  phone: string
  position: string
  message: string
  honeypot: string
}

type FieldKey = keyof Omit<FormData, "honeypot">

export function ContactForm() {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    position: "Student",
    message: "",
    honeypot: "",
  })
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle")
  const [alert, setAlert] = useState<{ type: AlertType; message: string } | null>(null)
  const [errors, setErrors] = useState<Partial<Record<FieldKey, string>>>({})
  const { executeRecaptcha } = useGoogleReCaptcha()

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target as { name: keyof FormData; value: string }
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (name !== "honeypot" && errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }
  }

  const handlePositionChange = (value: string) => {
    setFormData((prev) => ({ ...prev, position: value }))
    if (errors.position) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next.position
        return next
      })
    }
  }

  // Mirrors server-side validation in app/api/contact/route.js
  const validateSingleField = (name: FieldKey, value: string): string | undefined => {
    switch (name) {
      case "name":
        return !value.trim() ? "Full Name is required." : undefined
      case "email":
        if (!value.trim()) return "Email is required."
        if (!EMAIL_REGEX.test(value.trim())) return "Enter a valid email address."
        return undefined
      case "phone": {
        const digits = value.trim().replace(/\D/g, "")
        if (!digits) return "Phone number is required."
        if (digits.length < 10) return "Enter a valid phone number (at least 10 digits)."
        return undefined
      }
      case "position":
        return !positions.includes(value) ? "Please select a valid role." : undefined
      case "message":
        if (!value.trim()) return "Message cannot be empty."
        if (value.trim().length < 10) return "Message must be at least 10 characters."
        return undefined
      default:
        return undefined
    }
  }

  const handleBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target as { name: FieldKey; value: string }
    const error = validateSingleField(name, value)
    setErrors((prev) => {
      const next = { ...prev }
      if (error) {
        next[name] = error
      } else {
        delete next[name]
      }
      return next
    })
  }

  const validateForm = () => {
    const newErrors: Partial<Record<FieldKey, string>> = {
      name: validateSingleField("name", formData.name),
      email: validateSingleField("email", formData.email),
      phone: validateSingleField("phone", formData.phone),
      position: validateSingleField("position", formData.position),
      message: validateSingleField("message", formData.message),
    }
    const filtered = Object.fromEntries(
      Object.entries(newErrors).filter(([, v]) => v != null)
    ) as Partial<Record<FieldKey, string>>
    setErrors(filtered)
    return Object.keys(filtered).length === 0
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setAlert(null)

    if (!validateForm()) return

    // Silently handle honeypot bot submissions before calling reCAPTCHA
    if (formData.honeypot) {
      setStatus("success")
      setAlert({ type: "success", message: "Message sent successfully!" })
      return
    }

    setStatus("loading")

    if (!executeRecaptcha) {
      setStatus("error")
      setAlert({
        type: "error",
        message: "Verification is still loading. Please try again in a moment.",
      })
      return
    }

    try {
      const gRecaptchaToken = await executeRecaptcha("contactFormSubmit")

      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, gRecaptchaToken }),
      })

      let data: { success?: boolean; message?: string } = {}
      try {
        data = await res.json()
      } catch {
        data = {}
      }

      if (res.ok && data.success) {
        setStatus("success")
        setAlert({
          type: "success",
          message: data.message || "Message sent successfully!",
        })
        setFormData({
          name: "",
          email: "",
          phone: "",
          position: "Student",
          message: "",
          honeypot: "",
        })
        setErrors({})
      } else {
        setStatus("error")
        setAlert({
          type: "error",
          message: data.message || "Something went wrong. Please try again.",
        })
      }
    } catch {
      setStatus("error")
      setAlert({
        type: "error",
        message: "Failed to connect to the server. Please try again later.",
      })
    }
  }

  const inputClass =
    "h-11 rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20"

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <input
          type="text"
          name="honeypot"
          tabIndex={-1}
          autoComplete="off"
          value={formData.honeypot}
          onChange={handleChange}
          className="hidden"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Full Name
            </Label>
            <Input
              type="text"
              name="name"
              id="name"
              autoComplete="name"
              value={formData.name}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="Your name"
              className={inputClass}
            />
            {errors.name && <p className="text-xs text-red-500">{errors.name}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Email
            </Label>
            <Input
              type="email"
              name="email"
              id="email"
              autoComplete="email"
              value={formData.email}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="you@example.com"
              className={inputClass}
            />
            {errors.email && <p className="text-xs text-red-500">{errors.email}</p>}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Phone Number
            </Label>
            <Input
              type="tel"
              name="phone"
              id="phone"
              autoComplete="tel"
              value={formData.phone}
              onChange={handleChange}
              onBlur={handleBlur}
              placeholder="+91 98765 43210"
              className={inputClass}
            />
            {errors.phone && <p className="text-xs text-red-500">{errors.phone}</p>}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="position" className="text-sm font-medium text-gray-800 dark:text-gray-200">
              I am a
            </Label>
            <Select
              name="position"
              value={formData.position}
              onValueChange={handlePositionChange}
            >
              <SelectTrigger id="position" className={inputClass}>
                <SelectValue placeholder="Select your role" />
              </SelectTrigger>
              <SelectContent>
                {positions.map((pos) => (
                  <SelectItem key={pos} value={pos}>
                    {pos}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.position && (
              <p className="text-xs text-red-500">{errors.position}</p>
            )}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="message" className="text-sm font-medium text-gray-800 dark:text-gray-200">
              Message
            </Label>
            <span className="text-[11px] text-gray-400 dark:text-gray-500">
              Min 10 characters
            </span>
          </div>
          <Textarea
            id="message"
            name="message"
            rows={5}
            value={formData.message}
            onChange={handleChange}
            onBlur={handleBlur}
            placeholder="Tell us how we can help..."
            className="rounded-xl bg-gray-50/70 dark:bg-zinc-900/70 border-gray-200 dark:border-zinc-800 focus-visible:border-indigo-500 dark:focus-visible:border-indigo-400 focus-visible:ring-indigo-500/20 resize-none"
          />
          {errors.message && <p className="text-xs text-red-500">{errors.message}</p>}
        </div>

        <Button
          type="submit"
          disabled={status === "loading"}
          className="w-full h-11 rounded-xl font-semibold bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white cursor-pointer"
        >
          {status === "loading" ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Sending...
            </>
          ) : (
            <>
              <Send className="mr-2 h-4 w-4" />
              Send Message
            </>
          )}
        </Button>
      </form>

      <AlertCard
        open={!!alert}
        type={alert?.type ?? "info"}
        message={alert?.message ?? ""}
        onClose={() => setAlert(null)}
        autoCloseMs={alert?.type === "success" ? 5000 : undefined}
      />
    </>
  )
}
