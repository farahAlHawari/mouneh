/**
 * @component BoxContentsSection
 * @feature boxes
 * @purpose The «محتويات الصندوق» rows of the box form: a product of the box's grandma or a free-text item, each with
 *          a quantity; add / remove rows.
 * @props items, products (the grandma's content), hasGrandma, error, onChange (the whole new list).
 * @rules Rows need a grandma first (products belong to her). Validation is the form's (box-form schema, path items).
 * @used-by BoxFormDialog
 */
import { PlusIcon, Trash2Icon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { boxesLabels } from "@/features/boxes/labels"
import type { BoxFormItem } from "@/features/boxes/lib/box-form"
import { NumberField } from "@/shared/components/form-fields/NumberField"
import { SelectField } from "@/shared/components/form-fields/SelectField"
import { TextField } from "@/shared/components/form-fields/TextField"

const F = boxesLabels.form

type BoxContentsSectionProps = {
  items: BoxFormItem[]
  products: { id: string; name: string }[]
  hasGrandma: boolean
  error?: string
  onChange: (items: BoxFormItem[]) => void
}

export function BoxContentsSection({ items, products, hasGrandma, error, onChange }: BoxContentsSectionProps) {
  const update = (index: number, change: Partial<BoxFormItem>) => onChange(items.map((item, i) => (i === index ? { ...item, ...change } : item)))
  return (
    <>
      {!hasGrandma ? (
        <p className="text-sm text-muted-foreground">{F.pickGrandmaFirst}</p>
      ) : (
        <>
          {items.map((item, index) => (
            <div key={index} className="grid items-end gap-2 sm:grid-cols-[1fr_8rem_auto]">
              {item.product_id !== null ? (
                <SelectField
                  label={F.product}
                  required
                  options={products.map((p) => ({ value: p.id, label: p.name }))}
                  value={item.product_id || undefined}
                  onValueChange={(value) => update(index, { product_id: value })}
                />
              ) : (
                <TextField
                  label={F.itemName}
                  required
                  maxLength={200}
                  value={item.item_name}
                  onChange={(e) => update(index, { item_name: e.target.value })}
                />
              )}
              <NumberField label={F.quantity} required min={0.01} step="any" value={item.quantity} onChange={(e) => update(index, { quantity: e.target.value })} />
              <Button type="button" variant="ghost" size="icon" aria-label={F.removeItem} onClick={() => onChange(items.filter((_, i) => i !== index))}>
                <Trash2Icon />
              </Button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, { product_id: "", item_name: "", quantity: "1" }])}>
              <PlusIcon />
              {F.addProductItem}
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => onChange([...items, { product_id: null, item_name: "", quantity: "1" }])}>
              <PlusIcon />
              {F.addTextItem}
            </Button>
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </>
  )
}
