export function yearFromSemester(sem: string): "1st" | "2nd" | "3rd" | "4th" {
  const n = parseInt(sem, 10)
  if (n <= 2) return "1st"
  if (n <= 4) return "2nd"
  if (n <= 6) return "3rd"
  return "4th"
}

export function ordinalSemester(sem: string): string {
  const n = parseInt(sem, 10)
  if (n === 1) return "1st"
  if (n === 2) return "2nd"
  if (n === 3) return "3rd"
  if (n >= 4 && n <= 8) return `${n}th`
  return `${sem}`
}

export function getBatchYears(regulation: string): string {
  const start = parseInt(regulation, 10)
  if (Number.isFinite(start) && start >= 2000 && start <= 2100) {
    return `${start}, ${start + 1}, ${start + 2}, ${start + 3}`
  }
  return "2021, 2022, 2023, 2024"
}

export function generateSubjectDescription({
  name,
  code,
  department,
  semester,
  regulation,
}: {
  name: string
  code: string
  department: string
  semester: string
  regulation: string
}): string {
  const cleanName = name.trim() || "Subject Name"
  const cleanCode = code.trim().toUpperCase() || "CODE"
  const cleanDept = department.trim().toUpperCase() || "CSE"
  const cleanReg = regulation.trim() || "2021"
  const year = yearFromSemester(semester)
  const semOrd = ordinalSemester(semester)
  const batches = getBatchYears(cleanReg)

  return `Looking for ${cleanName} (${cleanCode}) study materials? You're in the right place. This page provides free access to ${cleanName} notes, previous year question papers, important questions, and syllabus for ${cleanDept} ${year} Year ${semOrd} Semester students under Anna University Regulation ${cleanReg}. All materials are suitable for ${batches} batch students from Anna University affiliated engineering colleges across Tamil Nadu. Download ${cleanCode} semester exam question papers, unit-wise notes, two-mark questions, 16-mark questions, and part-A & part-B questions to ace your university exams. Resources are regularly updated to match the latest Anna University exam patterns.`
}

export function generateTrendingKeywords({
  name,
  code,
  department,
  semester,
  regulation,
}: {
  name: string
  code: string
  department: string
  semester: string
  regulation: string
}): string[] {
  const cleanName = name.trim() || "Subject"
  const cleanCode = code.trim().toUpperCase() || "CODE"
  const cleanDept = department.trim().toUpperCase() || "CSE"
  const cleanReg = regulation.trim() || "2021"
  const year = yearFromSemester(semester)
  const semOrd = ordinalSemester(semester)

  return [
    `${cleanCode}`,
    `${cleanCode} question papers`,
    `${cleanCode} notes pdf download`,
    `${cleanCode} important questions`,
    `${cleanCode} syllabus regulation ${cleanReg}`,
    `${cleanName} Anna University notes`,
    `${cleanName} previous year question papers`,
    `${cleanName} 2 marks and 16 marks`,
    `${cleanName} part A part B questions`,
    `${cleanDept} ${semOrd} semester study materials`,
    `${cleanDept} ${year} year Regulation ${cleanReg}`,
    `Anna University ${cleanDept} R${cleanReg} notes`,
    `${cleanCode} solved question bank`,
    `Arivon ${cleanCode}`,
  ]
}

export function generateTrendingTags({
  name,
  code,
  department,
  semester,
  regulation,
}: {
  name: string
  code: string
  department: string
  semester: string
  regulation: string
}): string[] {
  const cleanName = name.trim() || "Subject"
  const cleanCode = code.trim().toUpperCase() || "CODE"
  const cleanDept = department.trim().toUpperCase() || "CSE"
  const cleanReg = regulation.trim() || "2021"
  const semOrd = ordinalSemester(semester)

  return [
    cleanCode,
    cleanName,
    cleanDept,
    `Sem ${semester}`,
    `${semOrd} Semester`,
    `Regulation ${cleanReg}`,
    `R${cleanReg}`,
    "Anna University",
    "Question Papers",
    "Lecture Notes",
    "Important Questions",
    "Syllabus",
    "Part A & Part B",
  ]
}

export function generateRandomCounts(): { views: number; downloads: number } {
  const views = Math.floor(380 + Math.random() * 1470) // 380 – 1,849
  const ratio = 0.35 + Math.random() * 0.3 // 35% – 65% of views
  const downloads = Math.max(120, Math.floor(views * ratio))
  return { views, downloads }
}
