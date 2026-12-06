/**
 * @component GiftStep
 * @feature checkout
 * @purpose Step 3 «خيارات إضافية» (regular and shipping): the gift switch and its fields.
 * @rules - Regular: recipient name, phone, zone and address are required (the API needs the zone; Figma has one address
 *          field, ك5) and a live card preview is shown. Shipping: the recipient is the shipping recipient.
 *        - Regular, contract 3.6.0 (Farah 2026-12-06): the recipient's zone is the zone of the address picked in step 1
 *          (not chosen again, no extra note: the Figma fields stay as drawn), and the address field starts with that zone,
 *          fixed (PrefixedField); its rest starts with the street and access details of that address and can be changed. Picking another address in step 1
 *          starts the recipient address again.
 *        - Card preview motion (Farah 2026-12-06, gift-card.css): it hangs from its pin and swings when the gift is switched
 *          on; a pen writes at the end of the message while it is being typed.
 *        - Wrapping options are the three Figma ones, sent as text (س12). Hiding the sender drops sender_name.
 *        - Wrapping and sender visibility survive a refresh; a gift being
 *          typed reopens switched on, and switching it off forgets it.
 * @data GET /delivery-zones (zone name and fee of the step 1 address)
 * @used-by CheckoutFlow
 * @spec concept §7 · swagger GiftDetailInput · Figma «إرسال كهدية»
 */
import "./gift-card.css"
import { useEffect, useState, type ReactNode } from "react"
import { PenLine } from "lucide-react"
import { zodResolver } from "@hookform/resolvers/zod"
import { clearDraft, draftKey, readDraft } from "@/shared/lib/form-draft"
import { useCheckoutFormDraft, useCheckoutFormName } from "../lib/checkout-draft"
import { useForm, useWatch } from "react-hook-form"
import { useAuth } from "@/shared/auth"
import type { Address, DeliveryZone } from "@/shared/types/api"
import { Field, PhoneField, PrefixedField, Switch, TextArea, TextField } from "@/shared/ui/form"
import { Notice } from "@/shared/ui/Notice"
import { QueryGate } from "@/shared/ui/QueryGate"
import { ChoiceCard, ContinueButton } from "../components/StepCard"
import { useZones } from "@/shared/address/hooks"
import { stripPlace, zoneLabel, zoneOf } from "@/shared/address/lib"
import { SkeletonFields } from "@/shared/ui/Skeleton"
import { CHECKOUT_LABELS, WRAPPING_OPTIONS } from "../labels"
import { localGiftSchema, shippingGiftSchema, type GiftValues } from "../schemas"

const L = CHECKOUT_LABELS.gift

type GiftStepProps = {
  value: GiftValues | null
  /** Regular orders: the address picked in step 1, where the gift goes. */
  address: Address | null
  /** Set for shipping orders: "الاسم · المدينة، البلد". */
  shippingRecipient: string | null
  busy: boolean
  onSubmit: (gift: GiftValues | null) => void
}

export function GiftStep(props: GiftStepProps) {
  const { user } = useAuth()
  const draft = draftKey(user?.id, useCheckoutFormName("gift"))
  // A gift being typed before a refresh opens again with its fields; switching it off drops them.
  const [isGift, setIsGift] = useState(() => props.value !== null || readDraft(draft) !== null)
  const toggle = (on: boolean) => {
    if (!on) clearDraft(draft)
    setIsGift(on)
  }
  const zones = useZones()
  const local = props.shippingRecipient === null
  return (
    <div className="flex flex-col gap-5">
      <Switch checked={isGift} onChange={toggle} label={L.toggle} hint={local ? L.hint : L.shippingHint} />
      {isGift ? (
        <QueryGate queries={local ? [zones] : []} skeleton={<SkeletonFields count={4} />}>{() => <GiftForm {...props} zones={zones.data ?? []} />}</QueryGate>
      ) : (
        <form
          className="-mt-4"
          onSubmit={(event) => {
            event.preventDefault()
            props.onSubmit(null)
          }}
        >
          <ContinueButton loading={props.busy} />
        </form>
      )}
    </div>
  )
}

function GiftForm({ value, address, shippingRecipient, busy, onSubmit, zones }: GiftStepProps & { zones: DeliveryZone[] }) {
  const { user } = useAuth()
  const local = shippingRecipient === null
  const zone = local && address ? zoneOf(address, zones) : undefined
  const zoneId = address ? String(address.delivery_zone_id) : ""
  const place = zone ? zoneLabel(zone.name) : ""
  const addressDetail = address ? [address.street, stripPlace(address.access_details ?? "", place)].filter(Boolean).join("، ") : ""
  // A gift typed for another step 1 address starts its address again.
  const kept = value && (!local || value.recipient_delivery_zone_id === zoneId) ? value : null
  const form = useForm<GiftValues>({
    resolver: zodResolver(local ? localGiftSchema : shippingGiftSchema),
    defaultValues: kept ?? {
      recipient_name: value?.recipient_name ?? "",
      recipient_phone: value?.recipient_phone ?? "",
      recipient_delivery_zone_id: zoneId,
      recipient_address: addressDetail,
      address_place: place,
      wrapping_type: WRAPPING_OPTIONS[0],
      card_message: "",
      sender_name: user?.first_name ?? "",
      hide_sender: false,
    },
  })
  const { register, handleSubmit, setValue, control, formState } = form
  useCheckoutFormDraft("gift", form, ["wrapping_type", "hide_sender"])
  const { errors } = formState
  const [wrapping, message, sender, hideSender] = useWatch({
    control,
    name: ["wrapping_type", "card_message", "sender_name", "hide_sender"],
  })

  const wrappingField = (
    <fieldset>
      <legend className="text-lg leading-[22px] font-normal">{L.wrapping}</legend>
      <div className="mt-3 flex flex-col gap-2">
        {WRAPPING_OPTIONS.map((option) => (
          <ChoiceCard
            key={option}
            name="wrapping"
            checked={wrapping === option}
            onChange={() => setValue("wrapping_type", option)}
            className="min-h-[62px] px-[30px]"
          >
            <span className="text-lg leading-none font-light text-(--b-text-soft)">{option}</span>
          </ChoiceCard>
        ))}
      </div>
    </fieldset>
  )

  const cardFields = (
    <>
      <Field label={L.message} error={errors.card_message?.message}>
        {(ids) => <TextArea {...ids} {...register("card_message")} />}
      </Field>
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <Field label={L.sender} error={errors.sender_name?.message} className="min-w-[180px] flex-1">
          {(ids) => <TextField disabled={hideSender} {...ids} {...register("sender_name")} />}
        </Field>
        <Switch
          checked={hideSender}
          onChange={(checked) => setValue("hide_sender", checked)}
          label={L.hideSender}
          className="h-[52px]"
        />
      </div>
    </>
  )

  return (
    <form
      noValidate
      onSubmit={(event) =>
        void handleSubmit((values) => onSubmit(local ? { ...values, recipient_delivery_zone_id: zoneId, address_place: place } : values))(event)
      }
    >
      {!local && (
        <Notice tone="sand" className="mb-5">
          {L.sameRecipient(shippingRecipient)}
        </Notice>
      )}
      <div className="grid items-start gap-x-5 gap-y-5 sm:grid-cols-2">
        {local ? (
          <>
            <Column>
              <Field label={L.name} error={errors.recipient_name?.message}>
                {(ids) => <TextField {...ids} {...register("recipient_name")} />}
              </Field>
              <Field label={L.phone} error={errors.recipient_phone?.message}>
                {(ids) => <PhoneField {...ids} {...register("recipient_phone")} />}
              </Field>
              <Field label={L.address} error={errors.recipient_address?.message ?? (errors.recipient_delivery_zone_id && L.noAddress)}>
                {(ids) => <PrefixedField prefix={place} placeholder={CHECKOUT_LABELS.event.addressDetail} {...ids} {...register("recipient_address")} />}
              </Field>
              {cardFields}
            </Column>
            <Column>
              {wrappingField}
              <GiftCard message={message} sender={hideSender ? "" : sender} />
            </Column>
          </>
        ) : (
          <>
            {wrappingField}
            <Column>{cardFields}</Column>
          </>
        )}
      </div>
      <ContinueButton loading={busy} />
    </form>
  )
}

function Column({ children }: { children: ReactNode }) {
  return <div className="flex min-w-0 flex-col gap-4">{children}</div>
}

/** True for a moment after `value` changes (not on mount): the customer is typing. */
function useTyping(value: string, pauseMs = 700) {
  const [state, setState] = useState({ value, typing: false })
  if (state.value !== value) setState({ value, typing: true })
  useEffect(() => {
    if (!state.typing) return
    const stop = window.setTimeout(() => setState((current) => ({ ...current, typing: false })), pauseMs)
    return () => window.clearTimeout(stop)
  }, [state, pauseMs])
  return state.typing
}

/** Figma tilted card preview with a pin hole. It hangs and swings on its pin when the gift is switched on, and a pen
 *  writes at the end of the message while it is typed (gift-card.css). */
function GiftCard({ message, sender }: { message: string; sender: string }) {
  const typing = useTyping(message)
  return (
    <div
      aria-hidden="true"
      className="gift-hang relative mx-1 mt-8 min-h-[186px] -rotate-[1.5deg] rounded-[14px] border border-(--b-stroke) bg-brand-cream px-6 pt-8 pb-6 shadow-[0_8px_18px_rgb(43_26_20/0.14)]"
    >
      <span className="absolute inset-x-0 -top-2.5 mx-auto size-5 rounded-full border-2 border-(--b-stroke) bg-(--b-field)" />
      <p className="text-lg leading-relaxed font-light wrap-anywhere whitespace-pre-line">
        {message}
        {typing && <PenLine className="gift-pen size-4 text-brand-burgundy" strokeWidth={1.8} />}
      </p>
      {sender && <p className="mt-3 text-base font-light text-(--b-text-soft)">— {sender}</p>}
    </div>
  )
}
