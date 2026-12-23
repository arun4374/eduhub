import type { Metadata } from "next"
import Link from "next/link"
import { UploadCloud, ArrowRight } from "lucide-react"
import {
  ImportantQuestionsClient,
  type ImportantQuestionSubject,
} from "@/components/important-questions/ImportantQuestionsClient"

export const metadata: Metadata = {
  title: "Important Questions — Anna University | Arivon",
  description:
    "Browse high-priority Part A (2-mark) and Part B/C (13 & 15-mark) repeated exam questions for Anna University CSE, ECE, EEE, MECH, and CIVIL subjects.",
  alternates: {
    canonical: "https://www.myarivon.in/important-questions",
  },
}

const curatedSubjects: ImportantQuestionSubject[] = [
  {
    code: "CS3401",
    name: "Algorithms",
    department: "CSE",
    semester: "4",
    regulation: "2021",
    topics: [
      {
        unit: "Unit 1 — Introduction & Efficiency",
        twoMarks: [
          "Define Big-O, Big-Omega, and Big-Theta notations.",
          "What is an algorithm? State its essential properties.",
        ],
        longMarks: [
          "Explain asymptotic notations with graphs and examples.",
          "Write the algorithm for mathematical analysis of recursive algorithms using Tower of Hanoi.",
        ],
      },
      {
        unit: "Unit 2 — Brute Force & Divide-and-Conquer",
        twoMarks: [
          "State the Master Theorem.",
          "Differentiate between brute force and divide-and-conquer approaches.",
        ],
        longMarks: [
          "Explain Merge Sort and Quick Sort algorithms with time complexity analysis.",
          "Solve the Closest Pair of Points problem using divide-and-conquer.",
        ],
      },
    ],
  },
  {
    code: "CS3492",
    name: "Database Management Systems",
    department: "CSE",
    semester: "4",
    regulation: "2021",
    topics: [
      {
        unit: "Unit 1 — Relational Model & SQL",
        twoMarks: [
          "Differentiate between DDL, DML, and DCL commands.",
          "Define primary key, foreign key, and candidate key.",
        ],
        longMarks: [
          "Explain the three-schema architecture of DBMS with a neat diagram.",
          "Write SQL queries covering joins, aggregate functions, and nested subqueries.",
        ],
      },
      {
        unit: "Unit 2 — Normalization & Transactions",
        twoMarks: [
          "What is a functional dependency? Define BCNF.",
          "State the ACID properties of a transaction.",
        ],
        longMarks: [
          "Explain 1NF, 2NF, 3NF, and BCNF with suitable examples.",
          "Discuss Two-Phase Locking (2PL) protocol and deadlock handling.",
        ],
      },
    ],
  },
  {
    code: "EC3452",
    name: "Electromagnetic Fields",
    department: "ECE",
    semester: "4",
    regulation: "2021",
    topics: [
      {
        unit: "Unit 1 — Electrostatics",
        twoMarks: [
          "State Coulomb's Law and Gauss's Law.",
          "Define electric flux density and permittivity.",
        ],
        longMarks: [
          "Derive the electric field intensity due to an infinite line charge and sheet of charge.",
          "State and prove Divergence Theorem with an engineering application.",
        ],
      },
    ],
  },
  {
    code: "EE3301",
    name: "Electromagnetic Fields",
    department: "EEE",
    semester: "3",
    regulation: "2021",
    topics: [
      {
        unit: "Unit 1 — Magnetostatics & Maxwell's Equations",
        twoMarks: [
          "State Biot-Savart Law and Ampere's Circuital Law.",
          "Write Maxwell's equations in differential and integral form.",
        ],
        longMarks: [
          "Derive the magnetic field intensity at a point on the axis of a circular loop.",
          "Explain boundary conditions for electric and magnetic fields.",
        ],
      },
    ],
  },
  {
    code: "ME3491",
    name: "Theory of Machines",
    department: "MECH",
    semester: "4",
    regulation: "2021",
    topics: [
      {
        unit: "Unit 1 — Kinematics & Gears",
        twoMarks: [
          "Define kinematic link, pair, and inversion.",
          "State the law of gearing.",
        ],
        longMarks: [
          "Derive the expression for the length of path of contact and contact ratio of involute gears.",
          "Explain velocity and acceleration analysis of a slider-crank mechanism.",
        ],
      },
    ],
  },
  {
    code: "CE3401",
    name: "Applied Hydraulics Engineering",
    department: "CIVIL",
    semester: "4",
    regulation: "2021",
    topics: [
      {
        unit: "Unit 1 — Uniform Flow in Open Channels",
        twoMarks: [
          "Differentiate between open channel flow and pipe flow.",
          "Write Chezy's and Manning's formulas.",
        ],
        longMarks: [
          "Derive the condition for the most economical rectangular and trapezoidal channel sections.",
          "Explain specific energy curve and critical flow depth with a neat sketch.",
        ],
      },
    ],
  },
]

export default function ImportantQuestionsPage() {
  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 sm:pt-32 sm:pb-20 space-y-10">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-3">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Exam Prep
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Important Questions
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            High-priority Part A (2-mark) and Part B/C (13 &amp; 15-mark)
            questions organized by subject code and branch for fast revision.
          </p>
        </div>

        <ImportantQuestionsClient subjects={curatedSubjects} />

        {/* Contribute More CTA */}
        <div className="p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#161618] flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-gray-900 dark:text-gray-50">
                Have important questions for another subject?
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                Upload your PDF or Drive link and we&apos;ll add it after review.
              </p>
            </div>
          </div>
          <Link
            href="/contribute"
            className="inline-flex items-center justify-center gap-1.5 h-10 px-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-sm font-semibold transition-colors shrink-0"
          >
            <span>Contribute</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </main>
  )
}
