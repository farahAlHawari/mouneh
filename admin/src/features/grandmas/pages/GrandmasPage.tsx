/**
 * @page GrandmasPage
 * @feature grandmas
 * @purpose Grandmas list (search, status, paging) with add / edit / details, status changes and grandma of
 *          the month. Each grandma has a «الأصوات» button for her voice recordings (moved here from boxes,
 *          Farah 2026-12-05; GrandmaVoicesDialog in shared/voice-messages).
 * @a11y The title is h2: the only h1 on a dashboard page is the SiteHeader title (2026-12-06).
 */
import { EyeIcon, MicIcon, PencilIcon, PlusIcon, SearchXIcon, StarIcon, UsersRoundIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { PERMISSIONS } from "@/app/config/permissions-config"
import { Button } from "@/components/ui/button"
import { GrandmaFormDialog } from "@/features/grandmas/components/GrandmaFormDialog"
import { GrandmaOfMonthBadge, GrandmaPhoto, GrandmaStatusBadge } from "@/features/grandmas/components/GrandmaIdentity"
import { GrandmaRecordDialog } from "@/features/grandmas/components/GrandmaRecordDialog"
import { parseGrandmaStatus, useGrandmaActions, useGrandmas } from "@/features/grandmas/hooks/useGrandmas"
import { grandmasLabels as L, grandmaStatusOptions, grandmaStatuses } from "@/features/grandmas/labels"
import type { Grandma, GrandmaStatus } from "@/features/grandmas/types/grandma.types"
import { ConfirmDialog } from "@/shared/components/confirm-dialog/ConfirmDialog"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTableFilterSelect } from "@/shared/components/data-table/DataTableFilterSelect"
import { DataTableRowActions, type RowAction } from "@/shared/components/data-table/DataTableRowActions"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { PAGE_SIZES } from "@/shared/hooks/useListParams"
import { usePermission } from "@/shared/hooks/usePermission"
import { formatAmount } from "@/shared/lib/format/number"
import { GrandmaVoicesDialog } from "@/shared/voice-messages/GrandmaVoicesDialog"
import { voiceLabels } from "@/shared/voice-messages/voice-messages"

const column = createDataTableColumnHelper<Grandma>()

type Confirmation =
  | { kind: "status"; grandma: Grandma; status: GrandmaStatus }
  | { kind: "month"; grandma: Grandma }

type DialogState =
  | { kind: "add" }
  | { kind: "details" | "edit"; id: string }
  | { kind: "voices"; grandma: Grandma }
  | Confirmation

export function GrandmasPage() {
  const { can } = usePermission()
  const canEdit = can(PERMISSIONS.grandmasCreateEdit)
  // The update route requires create_edit and a changed status also requires change_status.
  const canChangeStatus = canEdit && can(PERMISSIONS.grandmasChangeStatus)
  const canSetOfMonth = can(PERMISSIONS.grandmasSetOfMonth)
  const list = useGrandmas()
  const actions = useGrandmaActions()
  const [dialog, setDialog] = useState<DialogState | null>(null)
  const showProductsCount = list.data?.data.some((grandma) => grandma.products_count != null) ?? false

  const columns = useMemo(() => column.columns([
    column.accessor("name", {
      header: L.name,
      cell: ({ row }) => (
        <div className="flex min-w-44 items-center gap-3">
          <GrandmaPhoto url={row.original.image_url} />
          <button
            type="button"
            className="inline-flex min-h-6 min-w-6 max-w-56 items-center whitespace-normal text-start font-semibold text-primary underline-offset-4 hover:underline wrap-break-word"
            onClick={() => setDialog({ kind: "details", id: row.original.id })}
          >
            {row.original.name}
          </button>
        </div>
      ),
    }),
    column.accessor("bio", {
      header: L.bio,
      cell: ({ getValue }) => (
        <span className="line-clamp-2 min-w-40 max-w-72 whitespace-normal wrap-break-word text-muted-foreground">
          {getValue() || "—"}
        </span>
      ),
    }),
    ...(showProductsCount ? [column.accessor("products_count", {
      header: L.productsCount,
      cell: ({ getValue }) => formatAmount(getValue()),
    })] : []),
    column.accessor("status", {
      header: L.status,
      cell: ({ getValue }) => <GrandmaStatusBadge status={getValue()} />,
    }),
    column.accessor("is_grandma_of_month", {
      header: L.ofMonth,
      cell: ({ getValue }) => getValue() ? <GrandmaOfMonthBadge /> : <span className="text-muted-foreground">—</span>,
    }),
    column.display({
      id: "voices",
      header: voiceLabels.column,
      cell: ({ row: { original: grandma } }) => (
        <Button variant="outline" size="sm" onClick={() => setDialog({ kind: "voices", grandma })}>
          <MicIcon />
          {voiceLabels.open}
        </Button>
      ),
    }),
    column.display({
      id: "actions",
      header: () => <span className="sr-only">الإجراءات</span>,
      cell: ({ row: { original: grandma } }) => {
        const rowActions: RowAction[] = [
          { label: L.details, icon: EyeIcon, onSelect: () => setDialog({ kind: "details", id: grandma.id }) },
          { label: voiceLabels.open, icon: MicIcon, onSelect: () => setDialog({ kind: "voices", grandma }) },
        ]
        if (canEdit) {
          rowActions.push({ label: L.edit, icon: PencilIcon, onSelect: () => setDialog({ kind: "edit", id: grandma.id }) })
        }
        if (canChangeStatus) {
          for (const status of ["active", "unavailable", "pending"] satisfies GrandmaStatus[]) {
            if (status === grandma.status) continue
            rowActions.push({
              label: grandmaStatuses[status].action,
              destructive: status === "unavailable",
              onSelect: () => setDialog({ kind: "status", grandma, status }),
            })
          }
        }
        if (canSetOfMonth && !grandma.is_grandma_of_month) {
          rowActions.push({ label: L.assignOfMonth, icon: StarIcon, onSelect: () => setDialog({ kind: "month", grandma }) })
        }
        return <DataTableRowActions actions={rowActions} />
      },
    }),
  ]), [canEdit, canChangeStatus, canSetOfMonth, showProductsCount])

  const closeDialog = () => setDialog(null)
  const meta = list.data?.meta

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 md:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold text-foreground md:text-2xl">{L.title}</h2>
          <p className="text-sm text-muted-foreground">{L.description}</p>
        </div>
        {canEdit && (
          <Button onClick={() => setDialog({ kind: "add" })}>
            <PlusIcon />
            {L.add}
          </Button>
        )}
      </header>

      <DataTable
        columns={columns}
        data={list.data?.data ?? []}
        getRowId={(grandma) => grandma.id}
        isLoading={list.isLoading}
        isFetching={list.isFetching}
        error={list.error}
        onRetry={list.refetch}
        isRetrying={list.isRetrying}
        emptyIcon={list.hasFilters ? SearchXIcon : UsersRoundIcon}
        emptyTitle={list.hasFilters ? L.noResults : L.empty}
        emptyDescription={list.hasFilters ? L.noResultsDescription : undefined}
        search={{ ...list.search, placeholder: L.search }}
        filters={
          <DataTableFilterSelect
            label={L.status}
            value={list.query.status}
            options={grandmaStatusOptions}
            allLabel={L.allStatuses}
            onChange={(value) => list.updateFilters({ status: value ? parseGrandmaStatus(value) : undefined })}
          />
        }
        pagination={meta && {
          page: list.query.page,
          pageSize: meta.limit,
          total: meta.total,
          onPageChange: list.setPage,
          onPageSizeChange: list.setLimit,
          pageSizeOptions: PAGE_SIZES,
        }}
      />

      {dialog?.kind === "add" && canEdit && (
        <GrandmaFormDialog grandma={null} canChangeStatus={canChangeStatus} onClose={closeDialog} />
      )}
      {(dialog?.kind === "details" || (dialog?.kind === "edit" && canEdit)) && (
        <GrandmaRecordDialog id={dialog.id} edit={dialog.kind === "edit"} canChangeStatus={canChangeStatus} onClose={closeDialog} />
      )}
      {dialog?.kind === "voices" && (
        <GrandmaVoicesDialog
          grandma={{ id: dialog.grandma.id, name: dialog.grandma.name }}
          canEdit={canEdit}
          onClose={closeDialog}
        />
      )}
      {dialog?.kind === "status" && canChangeStatus && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && closeDialog()}
          title={grandmaStatuses[dialog.status].action}
          confirmLabel={grandmaStatuses[dialog.status].action}
          description={L.confirmStatus(dialog.grandma.name, grandmaStatuses[dialog.status].effect)}
          destructive={dialog.status === "unavailable"}
          onConfirm={async () => { await actions.changeStatus({ id: dialog.grandma.id, status: dialog.status }) }}
        />
      )}
      {dialog?.kind === "month" && canSetOfMonth && (
        <ConfirmDialog
          open
          onOpenChange={(open) => !open && closeDialog()}
          title={L.assignOfMonth}
          confirmLabel={L.assignOfMonth}
          description={L.confirmOfMonth(dialog.grandma.name)}
          onConfirm={async () => { await actions.setOfMonth(dialog.grandma.id) }}
        />
      )}
    </div>
  )
}
