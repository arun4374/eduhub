// app/sitemap.ts
import type { MetadataRoute } from "next"
import { getQuestionPapers } from "@/lib/documents"
import { getAllSubjects } from "@/lib/subjects"
import { getArticles } from "@/lib/articles"
import { DEPARTMENTS } from "@/config/departments"
import dbConnect from "@/lib/dbConnect"
import ImportantQuestion from "@/models/ImportantQuestion"

// Canonical production host served directly by Vercel without redirect
const SITE_URL = "https://www.myarivon.in"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  // 1. Static Pages
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/question-papers`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${SITE_URL}/updates`, lastModified: now, changeFrequency: "hourly", priority: 0.95 },
    { url: `${SITE_URL}/results`, lastModified: now, changeFrequency: "daily", priority: 0.95 },
    { url: `${SITE_URL}/important-questions`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/department`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/syllabus/r2025`, lastModified: now, changeFrequency: "weekly", priority: 0.95 },
    { url: `${SITE_URL}/syllabus/r2021`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${SITE_URL}/syllabus/r2017`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/forum`, lastModified: now, changeFrequency: "daily", priority: 0.85 },
    { url: `${SITE_URL}/videos`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/articles`, lastModified: now, changeFrequency: "weekly", priority: 0.85 },
    { url: `${SITE_URL}/tools`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/tools/cgpa-calculator`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/tools/gpa-calculator`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/cgpa-to-percentage`, lastModified: now, changeFrequency: "monthly", priority: 0.85 },
    { url: `${SITE_URL}/tools/attendance`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/contribute`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/about`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/faq`, lastModified: now, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/contact`, lastModified: now, changeFrequency: "yearly", priority: 0.5 },
    { url: `${SITE_URL}/report`, lastModified: now, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/privacy-policy`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
    { url: `${SITE_URL}/terms-of-service`, lastModified: now, changeFrequency: "yearly", priority: 0.3 },
  ]

  // 2. Department Pages
  const departmentPages: MetadataRoute.Sitemap = DEPARTMENTS.map((dept) => ({
    url: `${SITE_URL}/department/${dept.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.85,
  }))

  // 3. Articles Pages
  let articlePages: MetadataRoute.Sitemap = []
  try {
    const { articles } = await getArticles({ limit: 500 })
    articlePages = articles
      .filter((a) => a.slug)
      .map((a) => ({
        url: `${SITE_URL}/articles/${a.slug}`,
        lastModified: new Date(a.publishedAt),
        changeFrequency: "monthly",
        priority: 0.75,
      }))
  } catch (err) {
    console.error("Sitemap: failed to fetch articles:", err)
  }

  // 4. Subject (Syllabus) Pages
  let subjectPages: MetadataRoute.Sitemap = []
  try {
    const subjects = await getAllSubjects()
    subjectPages = subjects
      .filter((subject) => subject.slug)
      .map((subject) => ({
        url: `${SITE_URL}/subject/${subject.slug}`,
        lastModified: new Date(subject.updatedAt),
        changeFrequency: "monthly",
        priority: 0.75,
      }))
  } catch (err) {
    console.error("Sitemap: failed to fetch subjects:", err)
  }

  // 5. Question Paper Pages
  let questionPaperPages: MetadataRoute.Sitemap = []
  try {
    const questionPapers = await getQuestionPapers()
    questionPaperPages = questionPapers
      .filter((doc) => doc.type === "question_paper" && (doc as any).slug)
      .map((doc) => ({
        url: `${SITE_URL}/question-papers/${(doc as any).slug}`,
        lastModified: new Date((doc as any).updatedAt || doc.createdAt),
        changeFrequency: "monthly",
        priority: 0.65,
      }))
  } catch (err) {
    console.error("Sitemap: failed to fetch question papers:", err)
  }

  // 6. Important Questions Pages
  let importantQuestionPages: MetadataRoute.Sitemap = []
  try {
    await dbConnect()
    const iqDocs = await ImportantQuestion.find({ isPublished: true })
      .select("slug updatedAt")
      .lean()
    importantQuestionPages = (iqDocs as any[])
      .filter((d) => d.slug)
      .map((d) => ({
        url: `${SITE_URL}/important-questions/${d.slug}`,
        lastModified: d.updatedAt ? new Date(d.updatedAt) : now,
        changeFrequency: "weekly",
        priority: 0.85,
      }))
  } catch (err) {
    console.error("Sitemap: failed to fetch important questions:", err)
  }

  return [
    ...staticPages,
    ...departmentPages,
    ...articlePages,
    ...subjectPages,
    ...questionPaperPages,
    ...importantQuestionPages,
  ]
}
