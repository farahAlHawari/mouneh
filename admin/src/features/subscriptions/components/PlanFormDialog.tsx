/**
 * @component PlanFormDialog
 * @feature subscriptions
 * @purpose Add / edit a subscription plan: name, type, grandma, box, season, price, duration, deliveries and a
 *          picture (URL or uploaded file).
 * @props plan (null = add), onClose.
 * @rules - Checked by planSchema (react-hook-form + zodResolver via useZodForm); an image URL left as loaded is
 *          not re-checked. The box must belong to the chosen grandma.
 *        - Saves with the plan's updated_at (optimistic version); the file uploads once, before saving.
 * @uses FormDialog, form fields, PlanPhoto, useZodForm, useSavePlan, plan lookups
 * @used-by PlansPage
 */
import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { plansApi } from "@/features/subscriptions/api/subscriptions.api"
import { PlanPhoto } from "@/features/subscriptions/components/PlanPhoto"
import { parsePlanType, usePlanBoxes, usePlanGrandmas, usePlanSeasons, useSavePlan } from "@/features/subscriptions/hooks/useSubscriptions"
import { planCadence, planStatuses, planTypes, subscriptionLabels as labels } from "@/features/subscriptions/labels"
import type { LookupOption, Plan } from "@/features/subscriptions/types/subscription.types"
import { initialPlanFields, planSchema, type PlanFields } from "@/features/subscriptions/validation/subscription.schema"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { FormDialog } from "@/shared/components/form-dialog/FormDialog"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextField } from "@/shared/components/form-fields/TextField"
import { toApiError } from "@/shared/lib/api/api-error"
import { useZodForm } from "@/shared/lib/forms/use-zod-form"

const L = labels.plan
const noSeason = "__none__"
const imageTypes = ["image/jpeg", "image/png", "image/webp"]
const maxBytes = 5 * 1024 * 1024
const typeOptions = Object.entries(planTypes).map(([value, label]) => ({ value, label }))

/** planSchema, where an image URL left as loaded is not re-checked (it is sent back unchanged). */
function planFormSchema(initial: PlanFields) {
  return z
    .custom<PlanFields>((value) => typeof value === "object" && value !== null)
    .transform((values) => ({ ...values, image_url: values.image_url === initial.image_url ? "" : values.image_url }))
    .pipe(planSchema)
}

function optionsWithCurrent(data: LookupOption[] | undefined, current?: LookupOption) {
  const values = data ?? []
  const options = current && !values.some(({ id }) => id === current.id) ? [...values, current] : values
  return options.map(({ id, name }) => ({ value: id, label: name }))
}

export function PlanFormDialog({ plan, onClose }: { plan: Plan | null; onClose: () => void }) {
  const [initial] = useState(() => initialPlanFields(plan))
  const [version] = useState(plan?.updated_at)
  const [schema] = useState(() => planFormSchema(initial))
  const { form, values, set: setField, error, parse } = useZodForm(schema, initial)
  const [fileError, setFileError] = useState<string>()
  const [file, setFile] = useState<File>()
  const [preview, setPreview] = useState<string>()
  const [urlPreview, setUrlPreview] = useState(initial.image_url)
  const uploadedUrl = useRef<string>(undefined)
  const save = useSavePlan(plan?.id, version)
  const grandmas = usePlanGrandmas()
  const seasons = usePlanSeasons()
  const boxes = usePlanBoxes(values.grandma_id)
  const lookupErrors = [grandmas, seasons, boxes].filter((query) => query.error)
  const currentSeason = plan?.season_id ? { id: plan.season_id, name: `#${plan.season_id}` } : undefined
  const currentBox = plan?.grandma.id === values.grandma_id ? plan?.box : undefined
  const boxOptions = optionsWithCurrent(boxes.data, currentBox)

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview)
  }, [preview])

  function chooseFile(next?: File) {
    setFile(undefined)
    setPreview(undefined)
    setFileError(undefined)
    uploadedUrl.current = undefined
    if (!next) return
    if (!imageTypes.includes(next.type) || next.size === 0 || next.size > maxBytes) {
      setFileError(L.fileError)
      return
    }
    setField("image_url", "")
    setUrlPreview("")
    setFile(next)
    setPreview(URL.createObjectURL(next))
  }

  async function submit() {
    const unchangedImage = values.image_url === initial.image_url
    const result = await parse()
    if (!result.ok) return false
    if (!boxOptions.some(({ value }) => value === result.data.box_id)) {
      form.setError("box_id", { message: L.invalidBox })
      return false
    }
    if (file && !uploadedUrl.current) {
      try {
        uploadedUrl.current = await plansApi.upload(file)
      } catch (error) {
        const apiError = toApiError(error)
        toast.error(apiError.message)
        throw apiError
      }
    }
    const imageUrl = uploadedUrl.current ?? (unchangedImage ? initial.image_url || undefined : result.data.image_url)
    await save.run({
      ...result.data,
      name: values.name === initial.name ? initial.name : result.data.name,
      image_url: imageUrl,
    })
  }

  return (
    <FormDialog
      title={plan ? L.edit : L.add}
      description={plan ? L.readOnlyPrice : L.priceHint}
      wide
      onClose={onClose}
      onSubmit={submit}
      submitDisabled={Boolean(fileError)}
    >
      {lookupErrors.length > 0 && (
        <ErrorState title={labels.lookupError} description={lookupErrors[0]?.error?.message} bordered={false}
          onRetry={() => lookupErrors.forEach((query) => query.refetch())}
          isRetrying={lookupErrors.some((query) => query.isRetrying)} />
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={L.name} apiField="name" required value={values.name} error={error("name")}
          onChange={(event) => setField("name", event.target.value)} />
        <SelectField label={L.type} apiField="plan_type" required value={values.plan_type} options={typeOptions}
          description={planCadence[values.plan_type]} disabled={save.isPending} error={error("plan_type")}
          onValueChange={(value) => {
            const type = parsePlanType(value)
            if (type) setField("plan_type", type)
          }} />
        <SelectField label={L.grandma} apiField="grandma_id" required value={values.grandma_id}
          options={optionsWithCurrent(grandmas.data, plan?.grandma)} disabled={save.isPending || (grandmas.isLoading && !plan)}
          error={error("grandma_id")}
          onValueChange={(value) => {
            setField("grandma_id", value)
            setField("box_id", "")
          }} />
        <SelectField label={L.box} apiField="box_id" required value={values.box_id} options={boxOptions}
          disabled={save.isPending || boxOptions.length === 0}
          description={!values.grandma_id ? L.pickGrandma : !boxes.isLoading && !boxes.error && boxOptions.length === 0 ? L.noBoxes : undefined}
          error={error("box_id")} onValueChange={(value) => setField("box_id", value)} />
        <SelectField
          label={L.season}
          apiField="season_id"
          value={values.season_id || noSeason}
          options={[{ value: noSeason, label: L.noneSeason }, ...optionsWithCurrent(seasons.data, currentSeason)]}
          disabled={save.isPending || seasons.isLoading}
          error={error("season_id")}
          onValueChange={(value) => setField("season_id", value === noSeason ? "" : value)}
        />
        <SelectField label={labels.status} apiField="availability_status" value={values.availability_status}
          options={[{ value: values.availability_status, label: planStatuses[values.availability_status].label }]}
          disabled onValueChange={() => {}} />
        <NumberField label={L.cost} apiField="price" required min={0} step="0.01" value={values.price} error={error("price")}
          onChange={(event) => setField("price", event.target.value)} />
        <NumberField label={L.days} apiField="duration_days" required min={1} step={1} value={values.duration_days}
          error={error("duration_days")} onChange={(event) => setField("duration_days", event.target.value)} />
        <NumberField label={L.count} apiField="deliveries_count" required min={1} step={1} value={values.deliveries_count}
          error={error("deliveries_count")} onChange={(event) => setField("deliveries_count", event.target.value)} />
      </div>

      <div className="flex items-start gap-3 border-t pt-4">
        <PlanPhoto url={preview ?? urlPreview} className="size-20" />
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <TextField label={L.imageUrl} apiField="image_url" description={L.imageHint} dir="ltr" inputMode="url"
            value={values.image_url} error={error("image_url")}
            onChange={(event) => {
              chooseFile()
              setField("image_url", event.target.value)
            }}
            onBlur={(event) => setUrlPreview(event.target.value.trim())} />
          <TextField label={L.file} type="file" accept="image/jpeg,image/png,image/webp,.jpeg,.jpg,.png,.webp"
            description={L.fileHint} error={fileError}
            onChange={(event) => {
              chooseFile(event.target.files?.[0])
              event.target.value = ""
            }} />
          {file && <p className="text-sm break-all text-muted-foreground"><bdi>{file.name}</bdi></p>}
          {(file || values.image_url || fileError) && (
            <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => {
              chooseFile()
              setField("image_url", "")
              setUrlPreview("")
            }}>{L.removeImage}</Button>
          )}
          {initial.image_url && !values.image_url && !file && <p className="text-sm text-muted-foreground">{L.removeImageNote}</p>}
        </div>
      </div>
    </FormDialog>
  )
}
