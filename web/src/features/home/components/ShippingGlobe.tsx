/**
 * @component ShippingGlobe
 * @feature home
 * @purpose خريطة بانر الشحن الخارجي (Figma 2026-12-06): دائرة فاتحة فيها نقاط برتقالية، ودمشق بالنص (حلقة برتقالية)
 *          ومسارات منقطة لبرلين وتورنتو ولبنان والأردن.
 * @rules SVG بالكود بدل الصور (حاد بكل الأحجام). الألوان من توكنات brand (currentColor / var).
 *        زخرفة فقط (aria-hidden). الحركة بـ shipping-globe.css: المسارات بتمشي من دمشق، والحلقة بتنبض؛ ما في حركة مع reduced motion.
 *        الإحداثيات بنفس قياس صورة Figma (675×667).
 * @used-by PromoBanners
 */
import { useId } from "react"
import "./shipping-globe.css"

const CITIES = [
  { name: "برلين", x: 182, y: 192, labelX: 152, labelY: 170, route: "M352 328 C350 262 322 206 282 186 C252 171 216 172 196 186" },
  { name: "تورنتو", x: 105, y: 314, labelX: 72, labelY: 362, route: "M334 334 C306 288 268 262 222 266 C178 270 140 288 118 305" },
  { name: "لبنان", x: 528, y: 218, labelX: 510, labelY: 193, route: "M370 340 C418 304 470 270 516 228" },
  { name: "الأردن", x: 541, y: 398, labelX: 518, labelY: 443, route: "M372 374 C412 404 458 426 498 424 C512 422 522 416 530 408" },
] as const

export function ShippingGlobe({ className }: { className?: string }) {
  const id = useId()
  const dots = `${id}-dots`
  const clip = `${id}-clip`

  return (
    <svg viewBox="0 0 675 667" aria-hidden="true" focusable="false" className={className}>
      <defs>
        <pattern id={dots} width="20.5" height="20" patternUnits="userSpaceOnUse" x="6" y="2">
          <circle cx="10" cy="10" r="3.1" fill="var(--color-brand-orange)" opacity="0.75" />
        </pattern>
        <clipPath id={clip}>
          <circle cx="332" cy="335" r="268" />
        </clipPath>
      </defs>

      <circle cx="332" cy="335" r="293" fill="var(--color-brand-sand)" opacity="0.2" />
      <rect x="0" y="0" width="675" height="667" fill={`url(#${dots})`} clipPath={`url(#${clip})`} />

      <g fill="none" stroke="var(--color-brand-cream)" strokeWidth="3.2" strokeLinecap="round">
        {CITIES.map((city, index) => (
          <path key={city.name} d={city.route} className="globe-route" style={{ "--route-i": index } as React.CSSProperties} />
        ))}
      </g>

      {CITIES.map((city) => (
        <circle key={city.name} cx={city.x} cy={city.y} r="14.5" fill="var(--color-brand-cream)" />
      ))}

      <circle cx="348" cy="358" r="22.5" fill="var(--color-brand-orange)" className="globe-origin" />
      <circle cx="348" cy="358" r="8.5" fill="var(--color-brand-burgundy)" />

      <g fill="var(--color-brand-cream)" fontSize="23" fontWeight="600" textAnchor="middle">
        {CITIES.map((city) => (
          <text key={city.name} x={city.labelX} y={city.labelY}>{city.name}</text>
        ))}
        <text x="357" y="413">دمشق</text>
      </g>
    </svg>
  )
}
