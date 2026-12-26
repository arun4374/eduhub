export interface DepartmentConfig {
  slug: string
  shortName: "CSE" | "ECE" | "EEE" | "MECH" | "CIVIL" | "IT" | "AIDS" | "CYBER"
  fullName: string
  bannerImage: string
  description: string
  iconName: "Laptop" | "Cpu" | "Zap" | "Settings" | "Building" | "Globe" | "Brain" | "Shield"
}

export const DEPARTMENTS: DepartmentConfig[] = [
  {
    slug: "cse",
    shortName: "CSE",
    fullName: "Computer Science",
    bannerImage: "/assets/department/cse.webp",
    description: "Access curated lecture notes, syllabus checklists, and standard question papers for Computer Science and Engineering (CSE), Regulation 2021.",
    iconName: "Laptop",
  },
  {
    slug: "ece",
    shortName: "ECE",
    fullName: "Electronics",
    bannerImage: "/assets/department/ece.webp",
    description: "Browse academic assets, reference books, and previous year assessments for Electronics and Communication Engineering (ECE).",
    iconName: "Cpu",
  },
  {
    slug: "eee",
    shortName: "EEE",
    fullName: "Electrical",
    bannerImage: "/assets/department/eee.jpg",
    description: "Find Power Systems, Control Engineering, and AC/DC Electrical Machines resources formatted for Electrical and Electronics Engineering (EEE).",
    iconName: "Zap",
  },
  {
    slug: "mech",
    shortName: "MECH",
    fullName: "Mechanical",
    bannerImage: "/assets/department/mech.jpg",
    description: "Get thermodynamic tables, CAD design briefs, and Kinematics of Machinery calculations tailored for Mechanical Engineering (MECH).",
    iconName: "Settings",
  },
  {
    slug: "civil",
    shortName: "CIVIL",
    fullName: "Civil",
    bannerImage: "/assets/department/civil.jpg",
    description: "Obtain Fluid Mechanics guides, Mechanics of Solids equations, and Levelling/Surveying field worksheets for Civil Engineering (CIVIL).",
    iconName: "Building",
  },
  {
    slug: "it",
    shortName: "IT",
    fullName: "Information Tech",
    bannerImage: "/assets/department/cse.webp",
    description: "Access lecture notes, syllabus guides, and previous year question papers for Information Technology (IT) under Regulations 2025, 2021 & 2017.",
    iconName: "Globe",
  },
  {
    slug: "aids",
    shortName: "AIDS",
    fullName: "AI & Data Science",
    bannerImage: "/assets/department/cse.webp",
    description: "Download Artificial Intelligence, Machine Learning, Data Science notes, syllabus, and question papers for B.Tech AI & DS (AIDS).",
    iconName: "Brain",
  },
  {
    slug: "cyber",
    shortName: "CYBER",
    fullName: "Cyber Security",
    bannerImage: "/assets/department/cse.webp",
    description: "Find Cryptography, Network Security, Ethical Hacking notes, syllabus, and previous exam question papers for Cyber Security (CSE-CS).",
    iconName: "Shield",
  },
];

export function resolveDepartmentConfig(raw?: string | null): DepartmentConfig | null {
  if (!raw) return null
  const val = raw.trim().toLowerCase()
  if (!val) return null

  return (
    DEPARTMENTS.find(
      (d) =>
        d.slug === val ||
        d.shortName.toLowerCase() === val ||
        d.fullName.toLowerCase() === val ||
        val.includes(d.fullName.toLowerCase()) ||
        val.startsWith(d.slug)
    ) || null
  )
}
