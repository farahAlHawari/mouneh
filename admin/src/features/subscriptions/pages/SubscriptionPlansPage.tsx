/**
 * @page SubscriptionPlansPage
 * @feature subscriptions
 * @purpose Subscription plans list with add / edit / details / delete.
 * @rules Plan name buttons are at least 24px tall (a11y pass 2026-12-06).
 * @uses DataTable, PlanFormDialog, PlanPhoto
 * @used-by SubscriptionsLayout (part-a-routes.tsx)
 */
import { EyeIcon, PackageIcon, PencilIcon, PlusIcon, Trash2Icon } from "lucide-react"
import { useMemo, useState } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { PlanFormDialog } from "@/features/subscriptions/components/PlanFormDialog"
import { PlanPhoto } from "@/features/subscriptions/components/PlanPhoto"
import { parsePlanStatus, parsePlanType, usePlan, usePlanActions, usePlanGrandmas, usePlanList, usePlanSeasons } from "@/features/subscriptions/hooks/useSubscriptions"
import { planCadence, planStatuses, planTypes, subscriptionLabels as labels } from "@/features/subscriptions/labels"
import type { Plan } from "@/features/subscriptions/types/subscription.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { DataTableRowActions, type RowAction } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { DescriptionList } from "@/shared/components/description-list/DescriptionList"
import { ErrorState } from "@/shared/components/error-state/ErrorState"
import { LoadingState } from "@/shared/components/loading-state/LoadingState"
import { StatusBadge } from "@/shared/components/status-badge/StatusBadge"
import { usePermission } from "@/shared/hooks/usePermission"
import { formatAmount } from "@/shared/lib/format/number"
import { parseId } from "@/shared/lib/url/param-parsers"

const L = labels.plan
const column = createDataTableColumnHelper<Plan>()
const typeOptions = Object.entries(planTypes).map(([value, label]) => ({ value, label }))
const statusOptions = Object.entries(planStatuses).map(([value, { label }]) => ({ value, label }))
type PlanAction = { kind: "details" | "edit" | "status" | "remove"; plan: Plan } | { kind: "add" }

function PlanDetailsOrEdit({ id, edit, seasonName, onClose }: {
  id: string; edit: boolean; seasonName: (id?: string | null) => string; onClose: () => void
}) {
  const query = usePlan(id, edit)
  const plan = query.error ? undefined : query.data
  if (edit && plan) return <PlanFormDialog plan={plan} onClose={onClose} />

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogHeader className="pe-8">
          <DialogTitle>{edit ? L.edit : L.detail}</DialogTitle>
          <DialogDescription>{L.priceHint}</DialogDescription>
        </DialogHeader>
        {query.error ? (
          <ErrorState kind={query.error.kind} description={query.error.message} bordered={false}
            onRetry={query.refetch} isRetrying={query.isRetrying} />
        ) : plan ? (
          <>
            <div className="flex items-center gap-3">
              <PlanPhoto url={plan.image_url} alt={plan.name} className="size-20" />
              <div className="min-w-0 space-y-2">
                <h3 className="font-semibold wrap-break-word">{plan.name}</h3>
                <StatusBadge {...planStatuses[plan.availability_status]} />
              </div>
            </div>
            <DescriptionList columns={2} items={[
              { label: L.type, value: planTypes[plan.plan_type] },
              { label: L.grandma, value: plan.grandma.name },
              { label: L.box, value: plan.box.name },
              { label: L.season, value: seasonName(plan.season_id) },
              { label: L.cost, value: formatAmount(plan.price) },
              { label: L.days, value: plan.duration_days },
              { label: L.count, value: plan.deliveries_count },
              { label: L.cadence, value: planCadence[plan.plan_type] },
            ]} />
          </>
        ) : <LoadingState />}
      </DialogContent>
    </Dialog>
  )
}

function ConfirmPlanAction({ plan, remove, onClose }: { plan: Plan; remove: boolean; onClose: () => void }) {
  const actions = usePlanActions(plan.id)
  const enable = plan.availability_status !== "active"
  const title = remove ? L.remove : enable ? L.activate : L.deactivate
  return (
    <ConfirmDialog
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={remove ? L.deleteNote(plan.name) : enable ? L.activateNote : L.deactivateNote}
      confirmLabel={title}
      destructive={remove}
      onConfirm={async () => {
        if (remove) await actions.remove()
        else await actions.setStatus(enable ? "active" : "unavailable")
      }}
    />
  )
}

export function SubscriptionPlansPage() {
  const { can } = usePermission()
  const canManage = can(PERMISSIONS.subscriptionsManagePlans)
  const list = usePlanList()
  const grandmas = usePlanGrandmas()
  const seasons = usePlanSeasons()
  const [dialog, setDialog] = useState<PlanAction | null>(null)

  const seasonName = useMemo(() => {
    const names = new Map(seasons.data?.map(({ id, name }) => [id, name]))
    return (id?: string | null) => id ? names.get(id) ?? `#${id}` : L.noneSeason
  }, [seasons.data])

  const columns = useMemo(() => column.columns([
    column.accessor("name", {
      header: L.name,
      cell: ({ row: { original: plan } }) => (
        <div className="flex min-w-48 items-center gap-3">
          <PlanPhoto url={plan.image_url} alt="" className="size-10" />
          <button type="button" className="inline-flex min-h-6 min-w-6 max-w-56 items-center whitespace-normal text-start font-semibold wrap-break-word text-primary underline-offset-4 hover:underline"
            onClick={() => setDialog({ kind: "details", plan })}>{plan.name}</button>
        </div>
      ),
    }),
    column.accessor("plan_type", { header: L.type, cell: ({ getValue }) => planTypes[getValue()] }),
    column.accessor((plan) => plan.grandma.name, { id: "grandma", header: L.grandma }),
    column.accessor((plan) => plan.box.name, { id: "box", header: L.box }),
    column.accessor("season_id", { header: L.season, cell: ({ getValue }) => seasonName(getValue()) }),
    column.accessor("price", { header: L.cost, cell: ({ getValue }) => formatAmount(getValue()) }),
    column.accessor("duration_days", { header: L.days }),
    column.accessor("deliveries_count", { header: L.count }),
    column.accessor("availability_status", {
      header: labels.status, cell: ({ getValue }) => <StatusBadge {...planStatuses[getValue()]} />,
    }),
    column.display({
      id: "actions",
      header: () => <span className="sr-only">{labels.actions}</span>,
      cell: ({ row: { original: plan } }) => {
        const actions: RowAction[] = [{ label: labels.view, icon: EyeIcon, onSelect: () => setDialog({ kind: "details", plan }) }]
        if (canManage) actions.push(
          { label: L.edit, icon: PencilIcon, onSelect: () => setDialog({ kind: "edit", plan }) },
          { label: plan.availability_status === "active" ? L.deactivate : L.activate, onSelect: () => setDialog({ kind: "status", plan }) },
          { label: L.remove, icon: Trash2Icon, destructive: true, onSelect: () => setDialog({ kind: "remove", plan }) },
        )
        return <DataTableRowActions actions={actions} />
      },
    }),
  ]), [canManage, seasonName])

  const lookupErrors = [grandmas, seasons].filter((query) => query.error)
  const close = () => setDialog(null)

  return (
    <>
      {lookupErrors.length > 0 && (
        <ErrorState title={labels.lookupError} description={lookupErrors[0]?.error?.message}
          onRetry={() => lookupErrors.forEach((query) => query.refetch())}
          isRetrying={lookupErrors.some((query) => query.isRetrying)} />
      )}
      <DataTable
        columns={columns} data={list.data?.data ?? []} getRowId={(plan) => plan.id}
        isLoading={list.isLoading} isFetching={list.isFetching} error={list.error} onRetry={list.refetch}
        isRetrying={list.isRetrying} pagination={list.pagination}
        emptyIcon={PackageIcon} emptyTitle={list.hasFilters ? labels.noMatches : L.empty}
        filters={
          <>
            <DataTableFilterSelect label={L.type} value={list.query.plan_type} allLabel={labels.all} options={typeOptions}
              onChange={(value) => list.updateFilters({ plan_type: value ? parsePlanType(value) : undefined })} />
            <DataTableFilterSelect label={L.grandma} value={list.query.grandma_id} allLabel={labels.all}
              options={(grandmas.data ?? []).map(({ id, name }) => ({ value: id, label: name }))}
              onChange={(value) => list.updateFilters({ grandma_id: value ? parseId(value) : undefined })} />
            <DataTableFilterSelect label={labels.status} value={list.query.availability_status} allLabel={labels.all} options={statusOptions}
              onChange={(value) => list.updateFilters({ availability_status: value ? parsePlanStatus(value) : undefined })} />
            {list.hasFilters && <Button variant="ghost" size="sm" onClick={list.resetFilters}>{labels.reset}</Button>}
          </>
        }
        actions={canManage && <Button size="sm" onClick={() => setDialog({ kind: "add" })}><PlusIcon />{L.add}</Button>}
      />
      {dialog?.kind === "add" && canManage && <PlanFormDialog plan={null} onClose={close} />}
      {(dialog?.kind === "details" || (dialog?.kind === "edit" && canManage)) && (
        <PlanDetailsOrEdit id={dialog.plan.id} edit={dialog.kind === "edit"} seasonName={seasonName} onClose={close} />
      )}
      {(dialog?.kind === "status" || dialog?.kind === "remove") && canManage && (
        <ConfirmPlanAction plan={dialog.plan} remove={dialog.kind === "remove"} onClose={close} />
      )}
    </>
  )
}
