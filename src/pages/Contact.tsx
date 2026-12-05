import { useEffect, useState } from 'react'
import { ArrowUpRight, Check, Copy, Download, Mail } from 'lucide-react'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/animations/Reveal'
import { ContributionGraph } from '@/components/sections/ContributionGraph'
import { GithubIcon, LinkedinIcon } from '@/components/ui/icons'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { cn } from '@/lib/cn'
import { SOCIAL_LINKS } from '@/constants/social'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import '@/components/preview/preview.css'

const OTHER_LINKS = [
  { label: 'LinkedIn', value: 'in/anurag-bheemani', href: SOCIAL_LINKS.linkedin, icon: LinkedinIcon, external: true },
  { label: 'GitHub', value: 'anu277', href: SOCIAL_LINKS.github, icon: GithubIcon, external: true },
  { label: 'Resume', value: 'Download PDF', href: '/Anurag_Bheemani_Resume.pdf', icon: Download, external: false },
]

function useHyderabadTime() {
  const format = () => new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }).format(new Date())
  const [time, setTime] = useState(format)
  useEffect(() => {
    const timer = window.setInterval(() => setTime(format()), 15000)
    return () => window.clearInterval(timer)
  }, [])
  return time
}

function CopyEmailButton() {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(SOCIAL_LINKS.email)
    } catch {
      const field = document.createElement('textarea')
      field.value = SOCIAL_LINKS.email
      document.body.appendChild(field)
      field.select()
      document.execCommand('copy')
      field.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2200)
  }

  return (
    <button type="button" onClick={copy} className={cn(buttonVariants(), 'min-w-40 px-6')} aria-live="polite">
      {copied ? <><Check className="size-4" /> Copied</> : <><Copy className="size-4" /> Copy email</>}
    </button>
  )
}

export function Contact() {
  useDocumentMeta('Contact, Anurag Bheemani', 'Contact Anurag Bheemani about AI, ML, software and forward deployed engineering roles. Email, LinkedIn and GitHub.')
  const time = useHyderabadTime()

  return (
    <>
      <section className="border-b border-border">
        <Container className="py-16 md:py-24">
          <p className="section-kicker">Contact</p>
          <h1 className="mb-8 text-[4.5rem] font-semibold leading-[0.95] tracking-[-0.06em] text-text-primary sm:text-[7rem] lg:text-[9rem]">
            Let’s talk<span className="text-accent">.</span>
          </h1>
          <p className="mb-14 max-w-[60ch] text-lg leading-relaxed text-text-secondary sm:text-xl">
            I&apos;m open to full-time roles as an AI engineer, ML engineer, software engineer, or forward deployed engineer. AI is where I do my best work, but what matters most to me is building real products with a good team. Email is the fastest way to reach me.
          </p>

          {/* Email */}
          <div className="relative px-5 py-6 sm:p-10">
            <span className="pv-bracket-lg tl" /><span className="pv-bracket-lg tr" />
            <span className="pv-bracket-lg bl" /><span className="pv-bracket-lg br" />
            <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Email</p>
            <a href={`mailto:${SOCIAL_LINKS.email}`} className="mb-8 block break-words text-[1.2rem] font-medium tracking-tight text-text-primary transition hover:text-accent sm:text-4xl lg:text-5xl">
              {SOCIAL_LINKS.email.split('@')[0]}<wbr />@{SOCIAL_LINKS.email.split('@')[1]}
            </a>
            <div className="flex flex-wrap gap-3">
              <CopyEmailButton />
              <a href={`mailto:${SOCIAL_LINKS.email}`} className={cn(buttonVariants({ variant: 'outline' }), 'px-6')}>
                <Mail className="size-4" /> Open email app
              </a>
            </div>
          </div>
        </Container>
      </section>

      <section className="border-b border-border py-16 md:py-20">
        <Container className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Elsewhere</p>
            <ul className="border-t border-border">
              {OTHER_LINKS.map(({ label, value, href, icon: Icon, external }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : { download: 'Anurag_Bheemani_Resume.pdf' })}
                    className="group flex items-center justify-between gap-4 border-b border-border py-5"
                  >
                    <span className="flex items-center gap-4">
                      <Icon className="size-5 text-text-muted transition group-hover:text-accent" />
                      <span className="text-lg text-text-primary transition group-hover:text-accent">{label}</span>
                    </span>
                    <span className="flex items-center gap-2 font-mono text-xs text-text-muted">
                      {value} <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1}>
            <p className="mb-6 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">Good to know</p>
            <dl className="divide-y divide-border border-y border-border">
              <div className="flex items-center justify-between gap-4 py-5">
                <dt className="text-text-secondary">Status</dt>
                <dd className="flex items-center gap-2.5 text-text-primary"><span className="size-2 rounded-full bg-success" aria-hidden="true" />Open to full-time roles</dd>
              </div>
              <div className="flex items-start justify-between gap-4 py-5">
                <dt className="shrink-0 text-text-secondary">Roles</dt>
                <dd className="text-right text-text-primary">AI engineer <span className="text-text-muted">(first choice)</span>, ML engineer, software engineer, forward deployed engineer</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-5">
                <dt className="text-text-secondary">Based in</dt>
                <dd className="text-text-primary">Hyderabad, India</dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-5">
                <dt className="text-text-secondary">My time now</dt>
                <dd className="font-mono text-text-primary">{time} <span className="text-text-muted">IST</span></dd>
              </div>
            </dl>
            <p className="mt-6 text-sm leading-relaxed text-text-muted">
              When you write, it helps to mention the role, the team, and what you&apos;re building.
            </p>
          </Reveal>
        </Container>
      </section>

      <section className="py-16 md:py-20">
        <Container>
          <p className="section-kicker">Building in public</p>
          <h2 className="mb-3 text-2xl font-medium tracking-tight sm:text-3xl">What I&apos;ve been shipping on GitHub.</h2>
          <p className="mb-8 max-w-[60ch] text-text-secondary">My public contributions over the past year.</p>
          <ContributionGraph username="anu277" />
        </Container>
      </section>
    </>
  )
}
