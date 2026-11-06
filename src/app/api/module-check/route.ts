import { fail, failFromError, ok, parseBody } from '@/lib/api'
import { generateRecallQuestion } from '@/lib/ai/structured'
import { newId } from '@/lib/ids'
import { MODULE_CHECK_QUESTIONS } from '@/lib/rules'
import { moduleCheckInput } from '@/lib/validation'
import { conceptsForModuleLessons } from '@/lib/services/concepts'
import { getModuleDetail } from '@/lib/services/courses'

export const dynamic = 'force-dynamic'

/**
 * Starts a module check: one run id plus four questions drawn from concepts
 * linked to the module's lessons. Answers are graded through /api/recall with
 * the run id attached, which is what makes the run countable.
 */
export async function POST(request: Request) {
  const parsed = await parseBody(request, moduleCheckInput)
  if (!parsed.ok) return parsed.response

  const detail = await getModuleDetail(parsed.data.moduleId)
  if (!detail) return fail(404, 'That module no longer exists.')

  const candidates = await conceptsForModuleLessons(detail.lessons.map((l) => l.id))
  if (candidates.length === 0) {
    return fail(
      422,
      'No concepts are linked to this module’s lessons yet. Add concepts to the register and link them to a lesson first.',
    )
  }

  // Four DISTINCT concepts. Repeating one to fill the quota would ask the same
  // question four times and march its Leitner box from 0 to 4 in one sitting.
  if (candidates.length < MODULE_CHECK_QUESTIONS) {
    return fail(
      422,
      `A module check asks ${MODULE_CHECK_QUESTIONS} questions on different concepts, and only ${candidates.length} concept(s) are linked to this module's lessons. Link more concepts to its lessons in the register first.`,
    )
  }

  // Least recently recalled first, so a check does not ask the same four.
  const ordered = [...candidates].sort((a, b) =>
    (a.lastRecalledAt ?? '').localeCompare(b.lastRecalledAt ?? ''),
  )
  const chosen = ordered.slice(0, MODULE_CHECK_QUESTIONS)

  try {
    const questions = await Promise.all(
      chosen.map(async (concept) => ({
        conceptId: concept.id,
        concept: concept.concept,
        ...(await generateRecallQuestion({
          concept: concept.concept,
          establishedName: concept.establishedName,
          myVersion: concept.myVersion,
          whereItBreaks: concept.whereItBreaks,
        })),
      })),
    )
    return ok({ runId: newId(), moduleId: detail.module.id, questions })
  } catch (error) {
    return failFromError(error)
  }
}
