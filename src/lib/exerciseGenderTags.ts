import type { Exercise, Gender } from '../types'

export type GenderTagMap = Record<string, Gender | null>

/**
 * Tags are keyed by exercise **name**, not id. Several ids share the same movement
 * under different body-part categories (e.g. "Kettlebell Swing" appears separately
 * for Back, Glutes, and Full Body), and a user tagging "Kettlebell Swing" once
 * expects it hidden everywhere, not just in whichever category they happened to tag.
 */
export function tagKey(exercise: Exercise): string {
  return exercise.name
}

/** The tag currently in effect for an exercise: a saved user override, else its shipped default. */
export function effectiveGenderTag(exercise: Exercise, tags: GenderTagMap): Gender | null {
  const key = tagKey(exercise)
  if (key in tags) return tags[key]
  return exercise.excludeFor?.[0] ?? null
}

/** Produces an exercise list with every user-set gender tag applied, for use by the generator. */
export function applyGenderTags(exercises: Exercise[], tags: GenderTagMap): Exercise[] {
  if (Object.keys(tags).length === 0) return exercises
  return exercises.map((exercise) => {
    const key = tagKey(exercise)
    if (!(key in tags)) return exercise
    const tag = tags[key]
    return { ...exercise, excludeFor: tag ? [tag] : undefined }
  })
}
