/**
 * @page GrandmaDuesReportPage
 * @feature reports
 * @purpose Grandma dues report: filters, summary, per-grandma breakdown, print.
 * @rules The page title is h2 (the only h1 is the SiteHeader title); grandma name links are at least 24px tall
 *        (a11y pass 2026-12-06).
 * @uses GrandmaDuesFilters, GrandmaDuesResults, useGrandmaDuesReport
 * @used-by part-a-routes.tsx
 */
import { PrinterIcon, WalletIcon } from "lucide-react"
import { useMemo, useState } from "react"

import { Button } from "@/components/ui/button"
import { GrandmaDuesFilters } from "@/features/reports/components/GrandmaDuesFilters"
import { DuesAmount, DuesSummary, GrandmaDuesBreakdown } from "@/features/reports/components/GrandmaDuesResults"
import { useGrandmaDuesReport } from "@/features/reports/hooks/useGrandmaDuesReport"
import { duesAmountFields, duesLabels as L } from "@/features/reports/labels"
import type { GrandmaDue } from "@/features/reports/types/grandma-dues.types"
import { DataTable } from "@/shared/components/data-table/DataTable"
import { DataTablePagination } from "@/shared/components/data-table/DataTablePagination"
import { createDataTableColumnHelper } from "@/shared/components/data-table/data-table-features"
import { PAGE_SIZES } from "@/shared/hooks/useListParams"

const column = createDataTableColumnHelper<GrandmaDue>()

export function GrandmaDuesReportPage() {
  const query = useGrandmaDuesReport()
  const [openGrandmaId, setOpenGrandmaId] = useState<string>()
  const { date_from, date_to, grandma_id } = query.params
  const report = query.error || query.rangeError ? undefined : query.data
  const selected = grandma_id ? report?.data.find(({ grandma }) => grandma.id === grandma_id) : undefined
  const open = report?.data.find(({ grandma }) => grandma.id === openGrandmaId)
  const canPrint = Boolean(report?.data.length) && !query.isFetching

  const columns = useMemo(() => column.columns([
    column.accessor((due) => due.grandma.name, {
      id: "grandma",
      header: L.grandma,
      cell: ({ row: { original } }) => (
        <>
          <button
            type="button"
            onClick={() => setOpenGrandmaId(original.grandma.id)}
            className="block min-h-6 min-w-6 max-w-56 whitespace-normal text-start font-semibold wrap-break-word text-primary underline-offset-4 hover:underline print:hidden"
          >{original.grandma.name}</button>
          <span className="hidden whitespace-normal print:inline">{original.grandma.name}</span>
        </>
      ),
    }),
    ...duesAmountFields.map(({ field, label }) => column.accessor(field, {
      header: () => <span className="whitespace-normal">{label}</span>,
      cell: ({ getValue }) => <DuesAmount value={getValue()} emphasis={field === "grandma_due"} />,
    })),
  ]), [])

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5 p-4 md:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-xl font-semibold md:text-2xl">{L.title}</h2>
          <p className="text-sm text-muted-foreground">{L.description}</p>
        </div>
        <Button variant="outline" disabled={!canPrint} onClick={() => window.print()}>
          <PrinterIcon />{L.print}
        </Button>
      </header>

      <GrandmaDuesFilters
        key={`${date_from}:${date_to}:${grandma_id ?? ""}`}
        applied={{ date_from, date_to, grandma_id }}
        initialRange={query.initialRange}
        onApply={query.updateFilters}
        onReset={query.resetFilters}
      />

      <section
        aria-label={L.title}
        data-print-area={canPrint ? "" : undefined}
        className="flex flex-col gap-4 print:p-3 print:[&_[data-slot=table-container]]:overflow-visible"
      >
        {report && (
          <>
            <header className="hidden space-y-1 print:block">
              <h2 className="text-xl font-semibold">{L.title}</h2>
              <p>{L.printPage(report.meta.page, report.meta.total_pages)}</p>
            </header>
            <DuesSummary report={report} selected={selected} />
          </>
        )}
        <DataTable
          columns={columns}
          data={report?.data ?? []}
          getRowId={(due) => due.grandma.id}
          isLoading={query.isLoading}
          isFetching={query.isFetching}
          error={query.error ?? (query.rangeError ? { message: L.invalidRange } : null)}
          onRetry={query.rangeError ? undefined : query.refetch}
          isRetrying={query.isRetrying}
          emptyIcon={WalletIcon}
          emptyTitle={grandma_id ? L.emptyGrandma : L.empty}
        />
      </section>

      {report && report.meta.total > 0 && (
        <DataTablePagination
          page={query.params.page}
          pageSize={report.meta.limit}
          total={report.meta.total}
          onPageChange={query.setPage}
          onPageSizeChange={query.setLimit}
          pageSizeOptions={PAGE_SIZES}
        />
      )}

      {report && open && (
        <GrandmaDuesBreakdown
          report={report}
          due={open}
          onClose={() => setOpenGrandmaId(undefined)}
          onSelect={grandma_id === open.grandma.id ? undefined : () => {
            setOpenGrandmaId(undefined)
            query.updateFilters({ grandma_id: open.grandma.id })
          }}
        />
      )}
    </div>
  )
}
