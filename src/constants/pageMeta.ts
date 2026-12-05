/**
 * Titles and descriptions for every page. Used by the pages at runtime (useDocumentMeta)
 * and by scripts/generate-static-routes.mjs, so search engines and link previews
 * (which don't run JavaScript) see the same text.
 *
 * Google usually shows the first ~155-160 characters, so the key words come first;
 * link previews (LinkedIn, WhatsApp, Slack) show more of the rest.
 */
import type { Project } from '@/types/project'
import type { ResearchNote } from '@/types/research'
import type { CaseStudy } from '@/types/caseStudy'

export const PAGE_META = {
  home: {
    title: 'Anurag Bheemani | AI Engineer',
    description:
      'Anurag Bheemani is an AI engineer in Hyderabad. He built Orieon, an offline AI video player for Windows now in beta, and PaperTail, a research assistant that checks its own answers. Background in production computer vision at Eizen AI.',
  },
  about: {
    title: 'About Anurag Bheemani',
    description:
      'About Anurag Bheemani, an AI engineer in Hyderabad. He built computer vision systems at Eizen AI and now builds LLM agents, RAG and local AI products. B.Tech, JNTU. Open to AI, ML, software and FDE roles.',
  },
  projects: {
    title: 'Projects by Anurag Bheemani',
    description:
      'Projects by Anurag Bheemani: Orieon, an offline AI video player in beta; PaperTail, a research assistant that checks its own answers; and production computer vision, OCR and edge AI work at Eizen AI.',
  },
  research: {
    title: 'Experiments by Anurag Bheemani',
    description:
      'Engineering write-ups by Anurag Bheemani: why Orieon skips a vector database, making local LLMs feel instant, moving from Tesseract to PaddleOCR, and more. The problem, the options, and what was measured.',
  },
  resume: {
    title: 'Resume of Anurag Bheemani',
    description:
      'Resume of Anurag Bheemani, AI engineer in Hyderabad: his own product Orieon (offline AI video player, in beta), PaperTail, experience at Eizen AI and GLOOMDEV, skills and education. PDF download.',
  },
  contact: {
    title: 'Contact Anurag Bheemani',
    description:
      'Contact Anurag Bheemani, AI engineer in Hyderabad (IST). Open to full-time AI engineer roles first, and to ML, software and forward deployed engineering roles. Email, LinkedIn and GitHub.',
  },
} as const

/** Full browser/tab title, matching what useDocumentMeta shows. */
export const fullTitle = (title: string) => (title.includes('|') ? title : `${title} | AI Engineer`)

/** Trim long text to a preview-friendly length, cutting at a word. */
export function clampDescription(text: string, max = 230) {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const cut = clean.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.–-]+$/, '')}…`
}

export const projectMeta = (project: Project, caseStudy?: CaseStudy) => ({
  title: `${project.title} | Anurag Bheemani`,
  description: clampDescription(caseStudy?.executiveSummary ?? project.summary),
})

export const noteMeta = (note: ResearchNote) => ({
  title: `${note.title} | Anurag Bheemani`,
  description: clampDescription(`${note.summary} A write-up by Anurag Bheemani.`),
})
