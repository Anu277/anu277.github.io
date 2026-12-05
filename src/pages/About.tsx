import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { useGSAP } from '@gsap/react'
import { gsap } from '@/lib/gsap'
import { Container } from '@/components/layout/Container'
import { Reveal } from '@/components/animations/Reveal'
import { buttonVariants } from '@/components/ui/buttonVariants'
import { cn } from '@/lib/cn'
import { ROUTES } from '@/constants/routes'
import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { useReducedMotion } from '@/hooks/useReducedMotion'
import portrait from '@/assets/images/portrait-halftone-dark.png'
import '@/components/preview/preview.css'

const FACTS = [
  { label: 'Role', value: 'AI Engineer' },
  { label: 'Based in', value: 'Hyderabad, India' },
  { label: 'Education', value: 'B.Tech CS (AI & ML), 2025' },
  { label: 'Open to', value: 'AI, ML, software and forward deployed engineering roles' },
]

const TIMELINE = [
  {
    when: '2021 – 2025',
    title: 'B.Tech, Computer Science (AI & ML)',
    place: 'JNTU Hyderabad',
    body: 'Where I first got into machine learning, and figured out I liked building things more than reading about them.',
  },
  {
    when: 'Jul – Dec 2024',
    title: 'Web Developer Intern',
    place: 'GLOOMDEV · remote',
    body: 'Built a full-stack e-commerce platform with Razorpay payments, and my first LLM chatbot with LangChain and Gemini. This is where backend fundamentals came from.',
  },
  {
    when: '2025 – now',
    title: 'Orieon, my own product',
    place: 'Independent · in beta testing',
    body: 'An offline AI video player for Windows that transcribes, translates, searches and answers questions about any video, all on your own computer.',
    link: { label: 'Orieon case study', to: ROUTES.project('orieon') },
  },
  {
    when: 'Nov 2025 – Jul 2026',
    title: 'AI Engineer',
    place: 'Eizen AI · Hyderabad and Vantara, Gujarat',
    body: 'Computer vision in production: bear-behaviour recognition, a leopard detector taken from 83% to 92% accuracy, and a video model made 7.2× faster on NVIDIA hardware.',
    link: { label: 'See the projects', to: ROUTES.projects },
  },
  {
    when: 'Now',
    title: 'Building with LLMs',
    place: 'Agents, RAG and local AI',
    body: 'PaperTail, a research assistant that checks its own answers, plus more work on running language models well on ordinary hardware.',
    link: { label: 'PaperTail case study', to: ROUTES.project('paper-tail') },
    current: true,
  },
]

const STRENGTHS = [
  { skill: 'LLM agents and RAG', proof: 'PaperTail', to: ROUTES.project('paper-tail') },
  { skill: 'Local and on-device AI', proof: 'Orieon', to: ROUTES.project('orieon') },
  { skill: 'Computer vision', proof: 'Bear behaviour recognition', to: ROUTES.project('bear-behavior-recognition') },
  { skill: 'Inference optimisation', proof: '7.2× with TensorRT', to: ROUTES.project('deepstream-tensorrt-optimization') },
  { skill: 'AI tooling and infrastructure', proof: 'Annotation platform', to: ROUTES.project('ai-annotation-platform') },
]

const EXPLORING = [
  'Agentic AI systems',
  'On-device generative AI',
  'Efficient LLM inference',
  'LLM evaluation and reliability',
  'AI-native developer tools',
]

function Timeline() {
  const ref = useRef<HTMLOListElement>(null)
  const reducedMotion = useReducedMotion()

  useGSAP(
    () => {
      if (reducedMotion || !ref.current) return
      gsap.fromTo('[data-fill]', { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: ref.current, start: 'top 70%', end: 'bottom 60%', scrub: true },
      })
      gsap.utils.toArray<HTMLElement>('[data-entry]').forEach((entry) => {
        gsap.fromTo(entry, { opacity: 0.35 }, {
          opacity: 1,
          duration: 0.4,
          scrollTrigger: { trigger: entry, start: 'top 65%', toggleActions: 'play none none reverse' },
        })
        const dot = entry.querySelector('[data-dot]')
        if (dot) {
          gsap.fromTo(dot, { backgroundColor: 'var(--color-border)' }, {
            backgroundColor: 'var(--color-accent)',
            duration: 0.3,
            scrollTrigger: { trigger: entry, start: 'top 65%', toggleActions: 'play none none reverse' },
          })
        }
      })
    },
    { scope: ref, dependencies: [reducedMotion] },
  )

  return (
    <ol ref={ref} className="relative">
      <span className="absolute bottom-2 left-[5px] top-2 w-px bg-border" aria-hidden="true" />
      <span data-fill className="absolute bottom-2 left-[5px] top-2 w-px origin-top bg-accent" style={{ transform: reducedMotion ? 'none' : undefined }} aria-hidden="true" />
      {TIMELINE.map((item) => (
        <li key={item.title} data-entry className="relative pb-14 pl-10 last:pb-0">
          <span data-dot className={cn('absolute left-0 top-1.5 size-[11px]', reducedMotion ? 'bg-accent' : 'bg-border')} aria-hidden="true" />
          <p className="mb-2 font-mono text-xs text-accent">{item.when}</p>
          <h3 className="mb-1 text-xl font-medium tracking-tight text-text-primary sm:text-2xl">
            {item.title}
            {item.current && <span className="ml-3 inline-block translate-y-[-3px] border border-accent/50 px-2 py-0.5 align-middle font-mono text-[10px] font-normal text-accent">current</span>}
          </h3>
          <p className="mb-3 text-sm text-text-muted">{item.place}</p>
          <p className="max-w-[60ch] leading-relaxed text-text-secondary">{item.body}</p>
          {item.link && (
            <Link to={item.link.to} className="mt-3 inline-flex items-center gap-1.5 text-sm text-accent hover:text-accent-hover">
              {item.link.label} <ArrowRight className="size-3.5" />
            </Link>
          )}
        </li>
      ))}
    </ol>
  )
}

export function About() {
  useDocumentMeta(
    'About, Anurag Bheemani',
    'Anurag Bheemani is an AI engineer in Hyderabad building LLM agents, RAG and local AI, with a background in production computer vision.',
  )

  return (
    <>
      {/* Intro */}
      <section className="border-b border-border">
        <Container className="grid items-center gap-14 py-16 md:grid-cols-[1.15fr_0.85fr] md:py-24 lg:gap-20">
          <Reveal>
            <p className="section-kicker">About</p>
            <h1 className="mb-7 text-4xl font-semibold leading-[1.05] tracking-[-0.04em] text-text-primary text-balance sm:text-6xl">
              I&apos;m Anurag, an AI engineer in Hyderabad.
            </h1>
            <p className="mb-4 max-w-[58ch] text-lg leading-relaxed text-text-secondary">
              I build AI products on LLMs: agents, retrieval systems that cite their sources, and models that run fully offline on your own machine.
            </p>
            <p className="max-w-[58ch] text-lg leading-relaxed text-text-secondary">
              I got here through computer vision, shipping detection and video models to real cameras and edge devices. That taught me the lesson I still work by: getting a model to work in a notebook is the easy part. Making it reliable, fast and useful is the real job.
            </p>
          </Reveal>

          <Reveal type="scale" delay={0.1}>
            <div className="relative mx-auto w-full max-w-md p-5">
              <span className="pv-bracket-lg tl" /><span className="pv-bracket-lg tr" />
              <span className="pv-bracket-lg bl" /><span className="pv-bracket-lg br" />
              <img src={portrait} alt="Portrait of Anurag Bheemani" className="aspect-square w-full object-cover" width={900} height={900} />
            </div>
          </Reveal>
        </Container>

        <Container>
          <dl className="grid grid-cols-2 border-t border-border md:grid-cols-4">
            {FACTS.map((fact, i) => (
              <div key={fact.label} className={cn('border-border py-6 pr-4', i % 2 === 1 && 'border-l pl-4', 'md:border-l-0 md:pl-0', i > 0 && 'md:border-l md:pl-6')}>
                <dt className="mb-1 font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted">{fact.label}</dt>
                <dd className="text-sm text-text-primary sm:text-base">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {/* How I got here */}
      <section className="border-b border-border py-20 md:py-28">
        <Container className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="section-kicker">How I got here</p>
            <h2 className="mb-5 text-3xl font-medium tracking-tight sm:text-4xl">From backend code, to cameras, to language models.</h2>
            <p className="max-w-[44ch] leading-relaxed text-text-secondary">Each step added a layer. Backend work taught me to ship. Computer vision taught me that real-world data is messy. Now I build LLM systems with both lessons in mind.</p>
          </div>
          <Timeline />
        </Container>
      </section>

      {/* How I work */}
      <section className="border-b border-border py-20 md:py-28">
        <Container>
          <Reveal className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <p className="section-kicker">How I work</p>
              <h2 className="text-3xl font-medium tracking-tight sm:text-4xl">Use the right system, not the fashionable one.</h2>
            </div>
            <div className="flex max-w-[62ch] flex-col gap-5 border-l-2 border-accent pl-7 text-lg leading-relaxed text-text-secondary">
              <p>I don&apos;t chase the newest model. I care about whether it solves the problem.</p>
              <p>Sometimes that means a self-supervised video encoder. Sometimes a rule-based system. Sometimes a flat file is a better fit than a vector database, and sometimes ONNX beats the framework it came from.</p>
              <p className="text-text-primary">The interesting part isn&apos;t the technology. It&apos;s knowing when to use it.</p>
            </div>
          </Reveal>
        </Container>
      </section>

      {/* Strengths and learning */}
      <section className="border-b border-border py-20 md:py-28">
        <Container className="grid gap-16 lg:grid-cols-2 lg:gap-20">
          <Reveal>
            <p className="section-kicker">What I&apos;m good at</p>
            <h2 className="mb-8 text-3xl font-medium tracking-tight">With proof attached.</h2>
            <ul className="border-t border-border">
              {STRENGTHS.map((item) => (
                <li key={item.skill}>
                  <Link to={item.to} className="group flex items-center justify-between gap-4 border-b border-border py-4">
                    <span className="text-text-primary">{item.skill}</span>
                    <span className="flex items-center gap-2 text-right font-mono text-xs text-text-muted transition group-hover:text-accent">
                      {item.proof} <ArrowUpRight className="size-3.5 shrink-0" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="section-kicker">What I&apos;m learning now</p>
            <h2 className="mb-8 text-3xl font-medium tracking-tight">Where my curiosity is.</h2>
            <ul className="border-t border-border">
              {EXPLORING.map((item, i) => (
                <li key={item} className="flex items-center gap-4 border-b border-border py-4 text-text-secondary">
                  <span className="font-mono text-xs text-text-muted">0{i + 1}</span>
                  {item}
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      {/* Next step */}
      <section className="py-20 md:py-28">
        <Container>
          <Reveal className="flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="section-kicker">Next step</p>
              <h2 className="max-w-2xl text-3xl font-medium tracking-tight sm:text-4xl">I&apos;m looking for a team building real products.</h2>
              <p className="mt-4 max-w-[58ch] leading-relaxed text-text-secondary">AI engineering is my first choice, and I&apos;m also open to ML, software and forward deployed engineering roles. If that fits your team, I&apos;d like to hear about it.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={ROUTES.contact} className={cn(buttonVariants(), 'px-6')}>Get in touch <ArrowRight className="size-4" /></Link>
              <Link to={ROUTES.resume} className={cn(buttonVariants({ variant: 'outline' }), 'px-6')}>View resume</Link>
            </div>
          </Reveal>
        </Container>
      </section>
    </>
  )
}
