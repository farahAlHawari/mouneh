/**
 * @component SectionMoreLink
 * @feature home
 * @purpose Consistent «عرض الكل» link for home page sections.
 * @rules Keep the destination provided by the owning section; do not add motion or change section behavior.
 * @used-by GrandmasSection and BestSellersSection
 */
import { Link } from "react-router-dom"

export function SectionMoreLink({ to }: { to: string }) {
  return (
    <Link
      to={to}
      className="text-2xl/none font-light tracking-normal text-[#5c473e] hover:underline max-sm:text-xs/none max-sm:font-normal max-sm:text-brand-burgundy"
    >
      عرض الكل
    </Link>
  )
}
