import { PROJECTS } from '@/data/projects'
import { RESEARCH_NOTES } from '@/data/research'
import type { Project } from '@/types/project'
import type { ResearchNote } from '@/types/research'

export interface NoteGroup {
  id: string
  label: string
  intro: string
  notes: ResearchNote[]
}

export const projectFor = (note: ResearchNote): Project | undefined =>
  PROJECTS.find((p) => p.slug === note.relatedProjectSlug)

/** Notes grouped by where the work happened: own products first, then company work. */
export function groupedNotes(): NoteGroup[] {
  const own = RESEARCH_NOTES.filter((n) => projectFor(n)?.origin === 'Personal')
  const eizen = RESEARCH_NOTES.filter((n) => projectFor(n)?.company === 'Eizen AI')
  const rest = RESEARCH_NOTES.filter((n) => !own.includes(n) && !eizen.includes(n))
  return [
    { id: 'own', label: 'From building Orieon', intro: 'Running AI fully offline on an ordinary Windows PC.', notes: own },
    { id: 'eizen', label: 'From my work at Eizen AI', intro: 'Computer vision problems from real deployments.', notes: eizen },
    { id: 'other', label: 'Other', intro: '', notes: rest },
  ].filter((g) => g.notes.length > 0)
}

/** Flat reading order matching the Experiments page. */
export const orderedNotes = (): ResearchNote[] => groupedNotes().flatMap((g) => g.notes)
