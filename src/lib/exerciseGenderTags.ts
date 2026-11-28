import type { Exercise, Gender } from '../types'

export type GenderTagMap = Record<string, Gender | null>

/** The tag currently in effect for an exercise: a saved user override, else its shipped default. */
export function effectiveGenderTag(exercise: Exercise, tags: GenderTagMap): Gender | null {
  if (exercise.id in tags) return tags[exercise.id]
  return exercise.excludeFor?.[0] ?? null
}

/** Produces an exercise list with every user-set gender tag applied, for use by the generator. */
export function applyGenderTags(exercises: Exercise[], tags: GenderTagMap): Exercise[] {
  if (Object.keys(tags).length === 0) return exercises
  return exercises.map((exercise) => {
    if (!(exercise.id in tags)) return exercise
    const tag = tags[exercise.id]
    return { ...exercise, excludeFor: tag ? [tag] : undefined }
  })
}
