import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Download, Mail } from 'lucide-react'
import { GithubIcon, LinkedinIcon } from '@/components/ui/icons'
import { Container } from '@/components/layout/Container'
import { RichText } from '@/components/ui/RichText'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { cn } from '@/lib/cn'
import { scrollToElement } from '@/lib/lenis'
import { ROUTES } from '@/constants/routes'
import { SOCIAL_LINKS } from '@/constants/social'
import { PROJECTS } from '@/data/projects'
import {
  RESUME_ACHIEVEMENTS,
  RESUME_CAPABILITIES,
  RESUME_EDUCATION,
  RESUME_EXPERIENCE,
  RESUME_SKILLS,
  RESUME_SUMMARY,
} from '@/data/resume'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { PAGE_META } from '@/constants/pageMeta'
import { useActiveSection } from '@/hooks/useActiveSection'

const PDF = '/Anurag_Bheemani_Resume.pdf'

const SECTIONS = [
  { id: 'experience', title: 'Experience' },
  { id: 'projects', title: 'Projects' },
  { id: 'skills', title: 'Skills' },
  { id: 'education', title: 'Education' },
  { id: 'achievements', title: 'Achievements' },
]
const SECTION_IDS = SECTIONS.map((s) => s.id)

const KEY_PROJECTS = ['orieon', 'paper-tail', 'faqit']
  .map((slug) => PROJECTS.find((p) => p.slug === slug))
  .filter((p): p is NonNullable<typeof p> => Boolean(p))

function ResumeSection({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-28 border-t border-border pt-10">
      <h2 className="mb-8 font-mono text-xs uppercase tracking-[0.18em] text-accent">{title}</h2>
      {children}
    </section>
  )
}

export function Resume() {
  useDocumentMeta(PAGE_META.resume.title, PAGE_META.resume.description)
  const active = useActiveSection(SECTION_IDS)

  const jump = (id: string) => {
    const el = document.getElementById(id)
    if (el) scrollToElement(el, -110)
  }

  return (
    <>
      {/* Header */}
      <section className="border-b border-border">
        <Container className="py-16 md:py-20">
          <p className="section-kicker">Resume</p>
          <h1 className="mb-3 text-4xl font-semibold leading-[1.05] tracking-[-0.045em] text-text-primary sm:text-6xl">Anurag Bheemani</h1>
          <p className="mb-7 text-lg text-text-secondary sm:text-xl">AI Engineer · Hyderabad, India</p>
          <p className="mb-9 max-w-[64ch] leading-relaxed text-text-secondary">{RESUME_SUMMARY}</p>
          <div className="flex flex-wrap gap-3">
            <a href={PDF} download="Anurag_Bheemani_Resume.pdf" className={cn(buttonVariants(), 'px-6')}>
              <Download className="size-4" /> Download PDF
            </a>
            <Link to={ROUTES.contact} className={cn(buttonVariants({ variant: 'outline' }), 'px-6')}>Get in touch</Link>
          </div>
        </Container>
      </section>

      <section className="py-14 md:py-20">
        <Container className="grid gap-12 lg:grid-cols-[14rem_1fr] lg:gap-20">
          {/* Sidebar */}
          <aside className="hidden lg:block">
            <div className="sticky top-28 space-y-10">
              <nav aria-label="Resume sections">
                <p className="mb-4 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Jump to</p>
                <ol className="space-y-1 border-l border-border">
                  {SECTIONS.map((s) => (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => jump(s.id)}
                        className={cn('-ml-px block border-l py-1.5 pl-4 text-left text-sm transition-colors', active === s.id ? 'border-accent text-text-primary' : 'border-transparent text-text-muted hover:text-text-secondary')}
                      >
                        {s.title}
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
              <div className="space-y-3 border-t border-border pt-8 text-sm">
                <a href={PDF} download="Anurag_Bheemani_Resume.pdf" className="flex items-center gap-2.5 text-accent hover:text-accent-hover"><Download className="size-4" /> Download PDF</a>
                <a href={`mailto:${SOCIAL_LINKS.email}`} className="flex items-center gap-2.5 text-text-secondary hover:text-accent"><Mail className="size-4" /> Email</a>
                <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-text-secondary hover:text-accent"><LinkedinIcon className="size-4" /> LinkedIn</a>
                <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 text-text-secondary hover:text-accent"><GithubIcon className="size-4" /> GitHub</a>
              </div>
            </div>
          </aside>

          {/* Document */}
          <div className="min-w-0 max-w-3xl space-y-16">
            <ResumeSection id="experience" title="Experience">
              <div className="space-y-14">
                {RESUME_EXPERIENCE.map((exp) => (
                  <article key={exp.company}>
                    <div className="mb-1 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                      <h3 className="text-2xl font-medium tracking-tight text-text-primary">{exp.role}</h3>
                      <p className="font-mono text-xs text-text-muted">{exp.period}</p>
                    </div>
                    <p className="mb-6 text-text-secondary"><span className="text-text-primary">{exp.company}</span> · {exp.location}</p>
                    <ul className="space-y-3.5">
                      {exp.highlights.map((point) => (
                        <li key={point} className="flex gap-4 leading-relaxed text-text-secondary">
                          <span className="mt-3 h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
                          <span><RichText text={point} /></span>
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </ResumeSection>

            <ResumeSection id="projects" title="Projects">
              <ul className="space-y-8">
                {KEY_PROJECTS.map((p) => (
                  <li key={p.slug}>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
                      <Link to={ROUTES.project(p.slug)} className="group inline-flex items-center gap-2 text-xl font-medium tracking-tight text-text-primary hover:text-accent">
                        {p.title} <ArrowUpRight className="size-4 text-text-muted group-hover:text-accent" />
                      </Link>
                      <span className="flex items-center gap-3">
                        {p.status !== 'Shipped' && <StatusBadge status={p.status} />}
                        <span className="font-mono text-xs text-text-muted">{p.duration}</span>
                      </span>
                    </div>
                    <p className="mb-2 leading-relaxed text-text-secondary">{p.summary}</p>
                    <p className="font-mono text-xs text-text-muted">{p.technologies.slice(0, 6).join(' · ')}</p>
                  </li>
                ))}
              </ul>
              <Link to={ROUTES.projects} className="mt-8 inline-flex items-center gap-2 text-sm text-accent hover:text-accent-hover">All projects <ArrowRight className="size-4" /></Link>
            </ResumeSection>

            <ResumeSection id="skills" title="Skills">
              <div className="mb-12 grid gap-px border border-border bg-border sm:grid-cols-2">
                {RESUME_CAPABILITIES.map((c) => (
                  <div key={c.title} className="flex flex-col bg-background p-6">
                    <h3 className="mb-2 font-medium text-text-primary">{c.title}</h3>
                    <p className="mb-4 text-sm leading-relaxed text-text-secondary">{c.summary}</p>
                    <Link to={c.proofHref} className="mt-auto inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-hover">
                      Used in {c.proofLabel} <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                ))}
              </div>
              <dl className="divide-y divide-border border-y border-border">
                {Object.entries(RESUME_SKILLS).map(([category, skills]) => (
                  <div key={category} className="grid gap-2 py-4 sm:grid-cols-[12rem_1fr] sm:gap-6">
                    <dt className="text-sm text-text-muted">{category}</dt>
                    <dd className="text-sm leading-relaxed text-text-primary">{skills.join(' · ')}</dd>
                  </div>
                ))}
              </dl>
            </ResumeSection>

            <ResumeSection id="education" title="Education">
              <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h3 className="text-xl font-medium tracking-tight text-text-primary">{RESUME_EDUCATION.degree}</h3>
                <p className="font-mono text-xs text-text-muted">{RESUME_EDUCATION.period}</p>
              </div>
              <p className="mt-1 text-text-secondary">{RESUME_EDUCATION.school} · {RESUME_EDUCATION.detail}</p>
            </ResumeSection>

            <ResumeSection id="achievements" title="Achievements">
              <ul className="space-y-3.5">
                {RESUME_ACHIEVEMENTS.map((item) => (
                  <li key={item} className="flex gap-4 leading-relaxed text-text-secondary">
                    <span className="mt-3 h-px w-3 shrink-0 bg-accent" aria-hidden="true" />
                    {item}
                  </li>
                ))}
              </ul>
            </ResumeSection>
          </div>
        </Container>
      </section>
    </>
  )
}
