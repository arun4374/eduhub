import type { Metadata } from "next"
import Link from "next/link"
import path from "path"
import { getLastUpdatedDateForFile } from "@/lib/git"
import {
  Info,
  Database,
  Cookie,
  Cog,
  Server,
  Shield,
  ExternalLink,
  GraduationCap,
  UserCheck,
  RefreshCw,
  Mail,
  Calendar,
} from "lucide-react"

// Explicit fallback date used only if git history isn't available (e.g. shallow CI clone).
// Update this ONLY when you change the Privacy Policy text below.
const PRIVACY_LAST_UPDATED_FALLBACK = "2026-12-20T00:00:00+05:30"

export const metadata: Metadata = {
  title: "Privacy Policy | Arivon",
  description:
    "Learn how Arivon (myarivon.in) collects, uses, stores, and protects your information across our Anna University study resources, calculators, and forms.",
  alternates: {
    canonical: "https://www.myarivon.in/privacy-policy",
  },
}

const sections = [
  { id: "introduction", title: "1. Introduction" },
  { id: "information-collected", title: "2. Information We Collect" },
  { id: "cookies-storage", title: "3. Cookies & Local Storage" },
  { id: "how-we-use", title: "4. How We Use Information" },
  { id: "third-party-services", title: "5. Third-Party Services" },
  { id: "storage-security", title: "6. Data Retention & Security" },
  { id: "external-links", title: "7. Academic Content & Links" },
  { id: "students-privacy", title: "8. Students & Children" },
  { id: "your-rights", title: "9. Your Privacy Rights" },
  { id: "policy-changes", title: "10. Policy Changes" },
  { id: "contact", title: "11. Contact Us" },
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

export default function PrivacyPolicyPage() {
  const filePath = path.join(process.cwd(), "app", "privacy-policy", "page.tsx")
  const lastUpdatedDate = getLastUpdatedDateForFile(
    filePath,
    PRIVACY_LAST_UPDATED_FALLBACK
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
            Privacy Policy
          </h1>
          <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed">
            A clear overview of how Arivon collects, uses, and protects your
            information when you browse study materials, use our calculators, or
            contact us.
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
          aria-label="Privacy policy sections"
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

        {/* Policy Sections */}
        <div className="space-y-5">
          <SectionCard id="introduction" icon={Info} title="1. Introduction">
            <p>
              Welcome to <strong>Arivon</strong> (&ldquo;we&rdquo;,
              &ldquo;our&rdquo;, or &ldquo;us&rdquo;). This Privacy Policy
              explains how we handle information when you visit{" "}
              <strong>myarivon.in</strong> or use the Arivon mobile app to
              access Anna University question papers, notes, syllabus
              checklists, articles, and academic calculators.
            </p>
            <p>
              We believe in collecting only the minimum information needed to
              keep the platform helpful, fast, and free from spam or abuse. By
              using Arivon, you agree to the practices described on this page.
            </p>
          </SectionCard>

          <SectionCard
            id="information-collected"
            icon={Database}
            title="2. Information We Collect"
          >
            <p>
              You can browse question papers, departments, syllabus details, and
              articles <strong>without creating an account</strong>. We only
              collect information in the following situations:
            </p>
            <ul>
              <li>
                <strong>Contact Form Submissions:</strong> When you contact us
                via <Link href="/contact">/contact</Link>, we collect your name,
                email address, phone number, role (Student, Faculty, Developer,
                or Other), and message content so we can reply.
              </li>
              <li>
                <strong>Issue &amp; Bug Reports:</strong> When you submit a
                report on <Link href="/report">/report</Link>, we collect your
                name, email, the page URL with the issue, description, and any
                optional PDF or screenshot attachment (up to 5 MB). A ticket ID
                is generated so you can check status on{" "}
                <Link href="/report/status">/report/status</Link>.
              </li>
              <li>
                <strong>Comments &amp; Feedback:</strong> If you submit a
                comment or feedback on an article or resource page, we store the
                content you choose to post along with the display details you
                provide.
              </li>
              <li>
                <strong>Calculator Inputs (Local Only):</strong> Values you
                enter into the GPA, CGPA, and Attendance calculators are
                processed directly in your browser. We do not store your grades
                or attendance numbers on our servers.
              </li>
              <li>
                <strong>Aggregate Counters &amp; Usage Data:</strong> We keep
                anonymous aggregate counts (such as total site visitors and
                mobile app early-access interest) and receive privacy-friendly
                traffic insights (page views, browser/device category, general
                performance) to understand which resources help students most.
              </li>
              <li>
                <strong>Security &amp; Rate-Limiting Data:</strong> When you
                submit a form, your IP address may be checked temporarily for
                rate limiting and spam prevention.
              </li>
            </ul>
          </SectionCard>

          <SectionCard
            id="cookies-storage"
            icon={Cookie}
            title="3. Cookies & Local Storage"
          >
            <p>
              Arivon uses minimal browser storage and essential technologies to
              provide a smooth experience:
            </p>
            <ul>
              <li>
                <strong>Theme Preference:</strong> Your light, dark, or system
                color theme is saved locally in your browser so the site
                remembers your choice on future visits.
              </li>
              <li>
                <strong>Security &amp; Bot Protection:</strong> Our contact form
                uses Google reCAPTCHA v3 to verify real visitors and block
                automated spam.
              </li>
              <li>
                <strong>No Cross-Site Ad Tracking:</strong> Arivon does not sell
                your personal data or build advertising profiles across other
                websites.
              </li>
            </ul>
            <p>
              You can clear or block cookies and local storage anytime through
              your browser settings. Doing so may reset preferences like dark
              mode or affect form verification.
            </p>
          </SectionCard>

          <SectionCard
            id="how-we-use"
            icon={Cog}
            title="4. How We Use Information"
          >
            <ul>
              <li>
                To respond to your questions, feedback, and collaboration
                requests.
              </li>
              <li>
                To investigate broken PDFs, incorrect syllabus details, or
                website bugs and update ticket statuses.
              </li>
              <li>
                To protect forms and APIs from spam, bots, and abusive traffic.
              </li>
              <li>
                To measure overall site usage and prioritize new subjects,
                question papers, and tools for Anna University students.
              </li>
              <li>
                To maintain reliability, diagnose errors, and improve page load
                performance across desktop and mobile devices.
              </li>
            </ul>
          </SectionCard>

          <SectionCard
            id="third-party-services"
            icon={Server}
            title="5. Third-Party Services & Processors"
          >
            <p>
              We rely on trusted infrastructure providers to operate Arivon.
              Each service processes data only as needed for its role:
            </p>
            <ul>
              <li>
                <strong>Vercel &amp; Vercel Analytics:</strong> Hosts the web
                application and provides aggregate, privacy-friendly traffic and
                performance metrics.
              </li>
              <li>
                <strong>MongoDB:</strong> Stores subject metadata, issue reports
                and status history, comments, and aggregate counters.
              </li>
              <li>
                <strong>EmailJS:</strong> Delivers messages submitted through
                the contact form to our support inbox.
              </li>
              <li>
                <strong>Google reCAPTCHA v3:</strong> Protects the contact form
                from automated spam. Use of reCAPTCHA is subject to Google&apos;s{" "}
                <a
                  href="https://policies.google.com/privacy"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Privacy Policy
                </a>{" "}
                and{" "}
                <a
                  href="https://policies.google.com/terms"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Terms of Service
                </a>
                .
              </li>
            </ul>
          </SectionCard>

          <SectionCard
            id="storage-security"
            icon={Shield}
            title="6. Data Retention & Security"
          >
            <p>
              We use HTTPS encryption in transit, environment-protected API
              credentials, input validation, and rate limiting to safeguard data
              submitted through Arivon.
            </p>
            <ul>
              <li>
                <strong>Contact inquiries</strong> are kept only as long as
                needed to respond and follow up on your request.
              </li>
              <li>
                <strong>Issue reports and attachments</strong> are retained so
                you can track ticket progress and we can verify fixes.
              </li>
              <li>
                <strong>Temporary rate-limit entries</strong> are kept only for
                short rolling windows (e.g., up to 1 hour) to prevent abuse.
              </li>
            </ul>
            <p>
              No online service can guarantee 100% security, so please avoid
              including sensitive personal documents, passwords, or financial
              details in contact messages or report attachments.
            </p>
          </SectionCard>

          <SectionCard
            id="external-links"
            icon={ExternalLink}
            title="7. Academic Content & External Links"
          >
            <p>
              Arivon is an independent student resource hub and is{" "}
              <strong>not officially affiliated with Anna University</strong>.
              Our pages may link to external websites, official circulars, cloud
              PDF hosts, or app stores not operated by us.
            </p>
            <p>
              Once you leave <strong>myarivon.in</strong>, we are not
              responsible for the privacy practices or content of third-party
              websites. We recommend reviewing their privacy policies before
              sharing personal information.
            </p>
          </SectionCard>

          <SectionCard
            id="students-privacy"
            icon={GraduationCap}
            title="8. Students & Children's Privacy"
          >
            <p>
              Arivon is designed for college and university engineering
              students. We do not knowingly collect personal information from
              children under 13 years of age. If you believe a child has
              submitted personal information through our forms, please contact us
              and we will promptly delete it.
            </p>
          </SectionCard>

          <SectionCard
            id="your-rights"
            icon={UserCheck}
            title="9. Your Privacy Rights"
          >
            <p>
              In line with applicable data protection principles (including
              India&apos;s Digital Personal Data Protection framework and GDPR
              standards), you may request to:
            </p>
            <ul>
              <li>
                <strong>Access</strong> a copy of personal information you have
                submitted to us.
              </li>
              <li>
                <strong>Correct</strong> inaccurate details in a report or
                contact submission.
              </li>
              <li>
                <strong>Delete</strong> your personal information (such as an
                old report or attachment), unless we must retain it by law.
              </li>
              <li>
                <strong>Withdraw consent</strong> or object to specific
                processing where applicable.
              </li>
            </ul>
            <p>
              To exercise any of these rights, email{" "}
              <a href="mailto:support@myarivon.in">support@myarivon.in</a> from
              the address associated with your submission. We aim to respond
              within 30 days.
            </p>
          </SectionCard>

          <SectionCard
            id="policy-changes"
            icon={RefreshCw}
            title="10. Changes to This Privacy Policy"
          >
            <p>
              We may update this Privacy Policy whenever our features, data
              practices, or legal requirements change. The{" "}
              <strong>Last updated</strong> date at the top of this page
              reflects <strong>only</strong> revisions made directly to this
              Privacy Policy file in our repository &mdash; unrelated code
              updates or redesigns elsewhere on the website do not change this
              date.
            </p>
          </SectionCard>

          <SectionCard id="contact" icon={Mail} title="11. Contact Us">
            <p>
              If you have questions about this Privacy Policy, a data request,
              or a privacy concern, reach out using any of the options below:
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
