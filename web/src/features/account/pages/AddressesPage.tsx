/**
 * @page AddressesPage
 * @feature account
 * @purpose «عناويني»: list, add, edit, delete (with confirmation) and set as default.
 * @rules The API has no address name, so the card title is the delivery zone (ك1). Set default = PUT with is_default true.
 *        Add / edit / delete dialogs are not designed (ط1).
 *        Card + header from shared AccountSection, empty list from shared EmptyState (with «إضافة عنوان»).
 *        Motion: cards rise in one after the other; a saved card (added, edited, made default) flashes once.
 * @data shared/address hooks
 * @used-by router (/account/addresses)
 * @spec concept §3.9-ب · Figma «الحساب الشخصي(عناويني)»
 * @a11y The edit / delete buttons are at least 24px tall (target size, a11y pass 2026-12-06).
 */
import "@/shared/styles/motion.css"
import { AccountSection } from "@/shared/ui/AccountSection"
import { EmptyState } from "@/shared/ui/EmptyState"
import { useRef, useState } from "react"
import { CircleCheck, House, MapPin, Pencil, Phone, Plus, Star, Trash2, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { toApiError } from "@/shared/api"
import { AddressForm } from "@/shared/address/AddressForm"
import { useAddresses, useRemoveAddress, useSaveAddress, useZones } from "@/shared/address/hooks"
import { toAddressInput, zoneOf } from "@/shared/address/lib"
import type { Address } from "@/shared/types/api"
import { FormAlert } from "@/shared/ui/feedback"
import { DialogButton, IconDialog } from "@/shared/ui/IconDialog"
import { QueryGate } from "@/shared/ui/QueryGate"
import { ACCOUNT_LABELS } from "../labels"
import { AddressesSkeleton } from "../components/AddressesSkeleton"

const L = ACCOUNT_LABELS.address

type Dialog = { kind: "add" } | { kind: "edit" | "remove"; address: Address }

export function AddressesPage() {
  const addresses = useAddresses()
  const zones = useZones()
  const save = useSaveAddress()
  const remove = useRemoveAddress()
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const [error, setError] = useState<string | null>(null)
  // The card that was just saved, and a counter so saving it again flashes again.
  const [flash, setFlash] = useState<{ id: string; n: number } | null>(null)
  const flashes = useRef(0)
  const flashCard = (id: string) => setFlash({ id, n: ++flashes.current })

  const nameOf = (address: Address) => zoneOf(address, zones.data)?.name ?? address.city
  const fail = (err: unknown) => {
    const { message } = toApiError(err)
    setError(/[؀-ۿ]/.test(message) ? message : ACCOUNT_LABELS.error)
  }
  const close = () => setDialog(null)
  const open = (next: Dialog) => {
    setError(null)
    setDialog(next)
  }

  return (
    <AccountSection
      id="addresses-title"
      icon={MapPin}
      title={L.title}
      subtitle={L.subtitle}
      action={
        <button
          type="button"
          onClick={() => open({ kind: "add" })}
          className="flex h-[50px] items-center gap-2 rounded-[10px] bg-brand-burgundy px-6 text-lg leading-none font-light text-(--b-on-primary) outline-none hover:opacity-90 focus-visible:ring-2 focus-visible:ring-brand-orange"
        >
          <Plus className="size-4" aria-hidden="true" />
          {L.add}
        </button>
      }
    >
      {error && !dialog && <FormAlert className="mt-4">{error}</FormAlert>}

      <div className="mt-4">
        <QueryGate queries={[addresses, zones]} skeleton={<AddressesSkeleton />}>
          {() =>
            addresses.data?.length === 0 ? (
              <EmptyState icon={MapPin} message={L.empty} action={{ label: L.add, onClick: () => open({ kind: "add" }) }} />
            ) : (
              <ul className="m-stagger flex flex-col gap-4">
                {addresses.data?.map((address) => (
                  <AddressCard
                    key={flash?.id === address.id ? `${address.id}-${flash.n}` : address.id}
                    flash={flash?.id === address.id}
                    address={address}
                    name={nameOf(address)}
                    busy={save.isPending || remove.isPending}
                    onDefault={() => {
                      setError(null)
                      save.mutate({ id: address.id, body: toAddressInput(address, true) }, { onSuccess: () => flashCard(address.id), onError: fail })
                    }}
                    onEdit={() => open({ kind: "edit", address })}
                    onRemove={() => open({ kind: "remove", address })}
                  />
                ))}
              </ul>
            )
          }
        </QueryGate>
      </div>

      <IconDialog
        open={dialog?.kind === "add" || dialog?.kind === "edit"}
        onClose={close}
        icon={MapPin}
        title={dialog?.kind === "edit" ? L.editTitle : L.addTitle}
        wide
      >
        <AddressForm
          address={dialog?.kind === "edit" ? dialog.address : undefined}
          submitLabel={L.save}
          cancelLabel={ACCOUNT_LABELS.dialogs.cancel}
          onCancel={close}
          onSaved={(saved) => {
            close()
            flashCard(saved.id)
          }}
        />
      </IconDialog>

      <IconDialog
        open={dialog?.kind === "remove"}
        onClose={close}
        icon={Trash2}
        tone="burgundy"
        title={L.removeTitle}
        description={<p>{dialog?.kind === "remove" ? L.removeText(nameOf(dialog.address)) : ""}</p>}
      >
        {error && <FormAlert className="mb-4">{error}</FormAlert>}
        <div className="flex gap-3">
          <DialogButton
            loading={remove.isPending}
            onClick={() => dialog?.kind === "remove" && remove.mutate(dialog.address.id, { onSuccess: close, onError: fail })}
          >
            {L.confirmRemove}
          </DialogButton>
          <DialogButton variant="outline" onClick={close}>
            {ACCOUNT_LABELS.dialogs.cancel}
          </DialogButton>
        </div>
      </IconDialog>
    </AccountSection>
  )
}

type AddressCardProps = {
  address: Address
  name: string
  busy: boolean
  flash: boolean
  onDefault: () => void
  onEdit: () => void
  onRemove: () => void
}

const link =
  "flex min-h-6 items-center gap-2 rounded-sm text-base leading-none font-normal text-brand-burgundy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50"

function AddressCard({ address, name, busy, flash, onDefault, onEdit, onRemove }: AddressCardProps) {
  return (
    <li className={cn("flex flex-wrap items-start gap-4 rounded-[18px] border border-(--b-stroke) bg-brand-cream p-[18px]", flash && "m-flash")}>
      <span className="grid size-[50px] shrink-0 place-items-center rounded-[12px] bg-brand-sand text-brand-burgundy">
        <House className="size-7" strokeWidth={1.6} aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 className="text-xl leading-tight font-normal text-brand-burgundy">{name}</h2>
        <ul className="mt-2.5 flex flex-col gap-2.5 text-base leading-tight font-light text-(--b-text-soft)">
          <Line icon={MapPin}>{[address.city, name].join("، ")}</Line>
          <Line icon={House}>{[address.street, address.access_details].filter(Boolean).join("، ")}</Line>
          <Line icon={Phone}>
            <span dir="ltr">{address.phone}</span>
          </Line>
        </ul>
      </div>
      <div className="flex min-h-[122px] flex-col items-start justify-between gap-4 max-sm:min-h-0 max-sm:w-full max-sm:flex-row max-sm:flex-wrap max-sm:items-center">
        {address.is_default ? (
          <span className="flex h-8 items-center gap-2 rounded-full bg-brand-olive/18 px-2.5 text-xs leading-none font-light text-brand-olive">
            <CircleCheck className="size-4" aria-hidden="true" />
            {L.default}
          </span>
        ) : (
          <button
            type="button"
            disabled={busy}
            onClick={onDefault}
            className="flex h-9 items-center gap-2 rounded-full border border-brand-burgundy px-3 text-xs leading-none font-light text-brand-burgundy outline-none hover:bg-brand-burgundy/5 focus-visible:ring-2 focus-visible:ring-brand-orange disabled:opacity-50"
          >
            <Star className="size-4" aria-hidden="true" />
            {L.setDefault}
          </button>
        )}
        <div className="flex items-center gap-3">
          <button type="button" disabled={busy} onClick={onEdit} className={link}>
            <Pencil className="size-4" aria-hidden="true" />
            {L.edit}
          </button>
          <span aria-hidden="true" className="h-5 w-px bg-(--b-stroke)" />
          <button type="button" disabled={busy} onClick={onRemove} className={link}>
            <Trash2 className="size-4" aria-hidden="true" />
            {L.remove}
          </button>
        </div>
      </div>
    </li>
  )
}

function Line({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2.5">
      <Icon className="size-4 shrink-0 text-brand-burgundy" strokeWidth={1.8} aria-hidden="true" />
      {children}
    </li>
  )
}
