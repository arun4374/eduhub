import type { Metadata } from "next"
import Link from "next/link"
import path from "path"
import { getLastUpdatedDateForFile } from "@/lib/git"
import {
  FileText,
  GraduationCap,
  ShieldAlert,
  Calculator,
  Copyright,
  MessageSquare,
  ExternalLink,
  AlertTriangle,
  Gavel,
  XCircle,
  Landmark,
  RefreshCw,
  Mail,
  Calendar,
} from "lucide-react"

// Explicit fallback date used only if git history isn't available (e.g. shallow CI clone).
// Update this ONLY when you change the Terms of Service text below.
const TERMS_LAST_UPDATED_FALLBACK = "2026-12-20T00:00:00+05:30"

export const metadata: Metadata = {
  title: "Terms of Service | Arivon",
  description:
    "Terms and Conditions for using Arivon (myarivon.in), including Anna University study materials, question papers, syllabus guides, and student calculators.",
  alternates: {
    canonical: "https://www.myarivon.in/terms-of-service",
  },
}

const sections = [
  { id: "acceptance", title: "1. Acceptance of Terms" },
  { id: "educational-scope", title: "2. Educational Scope" },
  { id: "acceptable-use", title: "3. Acceptable Use" },
  { id: "calculators-accuracy", title: "4. Calculators & Accuracy" },
  { id: "intellectual-property", title: "5. Intellectual Property" },
  { id: "user-content", title: "6. User Submissions" },
  { id: "third-party-links", title: "7. External Links" },
  { id: "disclaimers", title: "8. Disclaimers & Liability" },
  { id: "indemnification", title: "9. Indemnification" },
  { id: "termination", title: "10. Termination" },
  { id: "governing-law", title: "11. Governing Law" },
  { id: "policy-changes", title: "12. Changes to Terms" },
  { id: "contact", title: "13. Contact Us" },
]

function SectionCard({
  id,
  icon: Icon,
  title,
  children,
}: {
  id: string
  icon: React.ComponentType<{ className?: string }>
  title: string
  children: React.ReactNode
}) {
  return (
    <section
      id={id}
      className="scroll-mt-24 p-6 sm:p-8 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-white dark:bg-[#161618]"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shrink-0">
          <Icon className="h-5 w-5" />
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-50 tracking-tight">
          {title}
        </h2>
      </div>
      <div className="prose prose-sm sm:prose-base dark:prose-invert max-w-none prose-p:text-gray-600 dark:prose-p:text-gray-400 prose-li:text-gray-600 dark:prose-li:text-gray-400 prose-strong:text-gray-900 dark:prose-strong:text-gray-100 prose-a:font-semibold prose-a:text-indigo-600 dark:prose-a:text-indigo-400 hover:prose-a:underline">
        {children}
      </div>
    </section>
  )
}

export default function TermsOfServicePage() {
  const filePath = path.join(
    process.cwd(),
    "app",
    "terms-of-service",
    "page.tsx"
  )
  const lastUpdatedDate = getLastUpdatedDateForFile(
    filePath,
    TERMS_LAST_UPDATED_FALLBACK
  )
  const formattedDate = lastUpdatedDate.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  })

  return (
    <main className="relative min-h-[70vh] bg-white dark:bg-[#0F0F0F] transition-colors duration-200 overflow-hidden">
      {/* Subtle top radial glow */}
      <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-72 w-[48rem] rounded-full bg-gradient-to-tr from-indigo-500/10 via-violet-500/10 to-sky-500/5 dark:from-indigo-500/15 dark:via-violet-500/10 dark:to-sky-500/5 blur-3xl" />

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-12 sm:pt-32 sm:pb-16 space-y-8">
        {/* Centered Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <div className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30">
            Legal
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-gray-900 dark:text-gray-50 tracking-tight">
            Terms of Service
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            The rules, guidelines, and disclaimers governing your use of Arivon
            (myarivon.in) and its academic resources and tools.
          </p>
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gray-50 dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-xs font-medium text-gray-600 dark:text-gray-400">
            <Calendar className="h-3.5 w-3.5 text-indigo-500" />
            <span>
              Last updated:{" "}
              <strong className="font-semibold text-gray-900 dark:text-gray-100">
                {formattedDate}
              </strong>
            </span>
          </div>
        </div>

        {/* Quick Contents */}
        <nav
          aria-label="Terms of service sections"
          className="p-5 rounded-3xl border border-gray-200 dark:border-zinc-800 bg-gray-50/70 dark:bg-[#141416]"
        >
          <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3 px-1">
            Quick Navigation
          </p>
          <div className="flex flex-wrap gap-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="px-3 py-1.5 rounded-full text-xs font-medium bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-800 text-gray-700 dark:text-gray-300 hover:border-indigo-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                {section.title}
              </a>
            ))}
          </div>
        </nav>

        {/* Terms Sections */}
        <div className="space-y-5">
          <SectionCard
            id="acceptance"
            icon={FileText}
            title="1. Acceptance of Terms"
          >
            <p>
              These Terms of Service (&ldquo;Terms&rdquo;) govern your access to
              and use of <strong>Arivon</strong> (&ldquo;we&rdquo;,
              &ldquo;our&rdquo;, or &ldquo;us&rdquo;) via{" "}
              <strong>myarivon.in</strong> and any official Arivon mobile
              application.
            </p>
            <p>
              By browsing or using any feature on Arivon, you agree to be bound
              by these Terms and our{" "}
              <Link href="/privacy-policy">Privacy Policy</Link>. If you do not
              agree, please discontinue using the platform.
            </p>
          </SectionCard>

          <SectionCard
            id="educational-scope"
            icon={GraduationCap}
            title="2. Educational Scope & Non-Affiliation"
          >
            <p>
              Arivon is an independent, student-focused educational resource hub
              providing question papers, study notes, syllabus checklists,
              articles, and academic calculators tailored for engineering
              students.
            </p>
            <p>
              Arivon is <strong>not officially affiliated with, endorsed by, or
              sponsored by Anna University</strong> or any affiliated college.
              For official exam schedules, regulations, circulars, and results,
              always verify directly with official university portals.
            </p>
          </SectionCard>

          <SectionCard
            id="acceptable-use"
            icon={ShieldAlert}
            title="3. Acceptable Use"
          >
            <p>
              You agree to use Arivon strictly for lawful, personal, and
              non-commercial educational purposes. You must not:
            </p>
            <ul>
              <li>
                Attempt to hack, disrupt, scrape excessively, bypass rate
                limits, or interfere with servers, APIs, or security controls.
              </li>
              <li>
                Upload malware, spam, or abusive files through the contact or
                issue-reporting forms.
              </li>
              <li>
                Bulk-copy, resell, or redistribute curated Arivon pages, branding,
                or compiled datasets as your own commercial product without
                written permission.
              </li>
              <li>
                Misrepresent yourself or impersonate Arivon staff or faculty.
              </li>
            </ul>
          </SectionCard>

          <SectionCard
            id="calculators-accuracy"
            icon={Calculator}
            title="4. Calculators & Academic Accuracy"
          >
            <p>
              Our GPA, CGPA, and Attendance calculators are provided as helpful
              estimation tools based on commonly used Anna University grade
              points and credit schemes.
            </p>
            <p>
              Regulations, credit weights, and university policies can change
              between batches and departments. Always cross-check final grades,
              credits, and attendance eligibility with your college department
              or official university mark sheets.
            </p>
          </SectionCard>

          <SectionCard
            id="intellectual-property"
            icon={Copyright}
            title="5. Intellectual Property & Takedown Requests"
          >
            <p>
              The Arivon brand name, logo, interface design, original articles,
              and source code are owned by Arivon and protected by applicable
              intellectual property laws.
            </p>
            <p>
              Third-party academic materials (such as previous semester exam
              papers or reference resources) remain the property of their
              respective owners and are shared solely for educational reference.
              If you are a copyright holder and believe any material should be
              updated, credited, or removed, please contact us at{" "}
              <a href="mailto:support@myarivon.in">support@myarivon.in</a> or
              via <Link href="/report">/report</Link> and we will review it
              promptly.
            </p>
          </SectionCard>

          <SectionCard
            id="user-content"
            icon={MessageSquare}
            title="6. User Submissions & Moderation"
          >
            <p>
              When you submit a comment, contact inquiry, bug report, or
              optional attachment, you confirm that you have the right to share
              that content and that it does not infringe third-party rights.
            </p>
            <p>
              You may not submit content that is unlawful, defamatory, obscene,
              harassing, misleading, or promotes academic dishonesty. We reserve
              the right to moderate, edit, or remove any submission that
              violates these Terms without prior notice.
            </p>
          </SectionCard>

          <SectionCard
            id="third-party-links"
            icon={ExternalLink}
            title="7. Third-Party Links & Services"
          >
            <p>
              Arivon may include links to external websites, document hosts,
              official circulars, or app stores not controlled by us. We do not
              guarantee the accuracy, availability, or safety of third-party
              websites and are not responsible for any damages resulting from
              their use.
            </p>
          </SectionCard>

          <SectionCard
            id="disclaimers"
            icon={AlertTriangle}
            title="8. Disclaimers & Limitation of Liability"
          >
            <p>
              Arivon and all study resources are provided on an{" "}
              <strong>&ldquo;as is&rdquo; and &ldquo;as available&rdquo;</strong>{" "}
              basis without warranties of any kind. We do not guarantee that
              every file, syllabus unit, or page will be uninterrupted,
              up-to-date, or error-free.
            </p>
            <p>
              To the maximum extent permitted by law, Arivon and its
              contributors shall not be liable for any direct, indirect,
              incidental, or consequential damages (including academic outcomes,
              missed deadlines, or loss of data) arising from your use of the
              platform.
            </p>
          </SectionCard>

          <SectionCard
            id="indemnification"
            icon={Gavel}
            title="9. Indemnification"
          >
            <p>
              You agree to indemnify and hold harmless Arivon and its
              contributors from any claims, liabilities, or expenses arising out
              of your misuse of the platform, violation of these Terms, or
              infringement of any third-party right.
            </p>
          </SectionCard>

          <SectionCard id="termination" icon={XCircle} title="10. Termination">
            <p>
              You may stop using Arivon at any time. We reserve the right to
              restrict, suspend, or block access to any part of the platform
              (including rate-limiting or blocking abusive traffic) if these
              Terms are violated, without prior notice.
            </p>
          </SectionCard>

          <SectionCard
            id="governing-law"
            icon={Landmark}
            title="11. Governing Law"
          >
            <p>
              These Terms are governed by and construed in accordance with the
              laws of <strong>India</strong>. Any disputes arising in connection
              with Arivon shall be subject to the exclusive jurisdiction of the
              competent courts in Tamil Nadu, India.
            </p>
          </SectionCard>

          <SectionCard
            id="policy-changes"
            icon={RefreshCw}
            title="12. Changes to These Terms"
          >
            <p>
              We may revise these Terms as Arivon evolves. The{" "}
              <strong>Last updated</strong> date at the top of this page
              reflects <strong>only</strong> commits made directly to this Terms
              of Service file in our repository &mdash; unrelated changes
              elsewhere on the website do not alter this date.
            </p>
          </SectionCard>

          <SectionCard id="contact" icon={Mail} title="13. Contact Us">
            <p>
              Questions about these Terms or a content takedown request? Reach
              us through any of the options below:
            </p>
            <ul>
              <li>
                Email:{" "}
                <a href="mailto:support@myarivon.in">support@myarivon.in</a>
              </li>
              <li>
                Contact Form: <Link href="/contact">myarivon.in/contact</Link>
              </li>
              <li>
                Report an Issue: <Link href="/report">myarivon.in/report</Link>
              </li>
            </ul>
          </SectionCard>
        </div>
      </div>
    </main>
  )
}
