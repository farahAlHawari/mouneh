/**
 * @component Navbar
 * @purpose الهيدر الثابت: اللوغو، روابط التنقل (MENU_LINKS)، HeaderActions، وقائمة الموبايل.
 * @rules بالرئيسية خمري بنقش الهوية واللوغو البيج (logoLight)؛ بباقي الصفحات ورقي واللوغو الخمري
 *        (ASSETS.logo = SVG لوغو الداشبورد، دقة عالية).
 * @used-by MainLayout
 */
import { Link, NavLink, useLocation } from "react-router-dom"
import { HeaderActions } from "@/features/header-actions/HeaderActions"
import { Container } from "@/components/shared/Container"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { MobileNav } from "./MobileNav"
import { isSearchOnlyNavigation, MENU_LINKS, navLinkTypography } from "./NavLinks"

const navLinkClass = "block whitespace-nowrap border-b-2 px-2 py-3 text-center transition-colors"
const inactiveNavLinkClass = "border-transparent font-light text-brand-ink hover:text-brand-burgundy"
// الرئيسية: الهيدر خمري بنقش الهوية (wine-pattern في hero-motion.css) فوق الهيرو، باللوغو الفاتح الرسمي
const inactiveHomeLinkClass = "border-transparent font-light text-brand-cream/90 hover:text-brand-orange"

export function Navbar() {
    const location = useLocation()
    const onHome = location.pathname === "/"

    return (
        <header className={cn("sticky top-0 z-40", onHome ? "wine-pattern bg-brand-burgundy" : "bg-brand-paper")}>
        <Container className="flex h-18 max-w-[1440px] items-center justify-between gap-2 max-sm:grid max-sm:h-22 max-sm:grid-cols-[44px_1fr_80px] xl:grid xl:h-[107px] xl:grid-cols-[1fr_auto_1fr] min-[1440px]:px-[55px]">
            <Link to="/" aria-label="مونة — الصفحة الرئيسية" className="shrink-0 justify-self-start max-sm:col-start-2 max-sm:row-start-1 max-sm:justify-self-center">
            <img src={onHome ? ASSETS.logoLight : ASSETS.logo} alt="مونة" width={onHome ? 285 : 188} height={onHome ? 132 : 90} className="h-11 w-auto xl:h-[67px]" />
            </Link>

            <nav aria-label="التنقل الرئيسي" className="hidden xl:block">
            <ul className="flex items-center gap-4 min-[1400px]:gap-[30px]">
                {MENU_LINKS.map((link) => (
                <li key={link.to}>
                    <NavLink
                    to={link.to}
                    end={link.end}
                    preventScrollReset={isSearchOnlyNavigation(location, link.to)}
                    className={({ isActive }) =>
                        cn(
                        navLinkClass,
                        navLinkTypography,
                        isActive
                            ? onHome ? "border-brand-orange font-normal text-brand-orange" : "border-brand-burgundy font-normal text-brand-burgundy"
                            : onHome ? inactiveHomeLinkClass : inactiveNavLinkClass
                        )
                    }
                    >
                    {link.label}
                    </NavLink>
                </li>
                ))}
            </ul>
            </nav>

            <div className="flex shrink-0 items-center gap-2 justify-self-end max-sm:contents">
            <HeaderActions />
            <MobileNav />
            </div>
        </Container>
        </header>
    )
}
