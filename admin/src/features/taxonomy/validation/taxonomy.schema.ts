/**
 * @schema taxonomy forms
 * @feature taxonomy
 * @purpose Zod schemas for the category form (name required) and the season form (name required, start and end
 *          dates required, end not before start), mirroring the Swagger limits only.
 * @rules Uniqueness (409) and field errors (422) come from the Backend.
 * @used-by TaxonomyFormDialogs
 */
import { z } from "zod"

import { taxonomyLabels } from "@/features/taxonomy/labels"
import type { CategoryStatus } from "@/features/taxonomy/types/taxonomy.types"

const C = taxonomyLabels.categories
const S = taxonomyLabels.seasons

const required = (message: string) => z.string().refine((v) => v.trim().length > 0, { error: message })

export const categorySchema = z.object({
  name: required(C.nameRequired),
  status: z.custom<CategoryStatus>((v) => typeof v === "string"),
  allows_shipping: z.boolean(),
})

export const seasonSchema = z
  .object({
    name: required(S.nameRequired),
    start_date: required(S.dateRequired),
    end_date: required(S.dateRequired),
  })
  .refine((v) => !v.start_date || !v.end_date || v.end_date >= v.start_date, { error: S.endBeforeStart, path: ["end_date"] })
