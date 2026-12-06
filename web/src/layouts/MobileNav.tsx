/**
 * @component MobileNav
 * @feature foundation
 * @purpose Responsive navigation drawer for mobile and tablet widths.
 * @rules Preserve Sheet open/close motion and expose account navigation in the drawer.
 *        The menu button is beige on the home page (burgundy header), ink elsewhere.
 * @used-by Navbar
 */
import { useState } from "react"
import { Link, NavLink, useLocation } from "react-router-dom"
import { ArrowLeft, MenuIcon, XIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet"
import { ASSETS } from "@/lib/assets"
import { cn } from "@/lib/utils"
import { isSearchOnlyNavigation, MENU_LINKS, navLinkTypography } from "./NavLinks"

function mobileLinkClass({ isActive }: { isActive: boolean }) {
    return cn(
        "block rounded-lg px-3 py-3 transition-colors",
        navLinkTypography,
        isActive
            ? "bg-brand-sand font-normal text-brand-burgundy underline underline-offset-4"
            : "font-light text-brand-ink hover:bg-brand-sand/60 hover:text-brand-burgundy",
    )
}

export function MobileNav() {
    const [open, setOpen] = useState(false)
    const location = useLocation()

    return (
        <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
            <Button
            variant="ghost"
            size="icon"
            className={cn(
                "size-10 rounded-lg max-xl:col-start-1 max-xl:row-start-1 max-xl:justify-self-start xl:hidden",
                location.pathname === "/" && "text-brand-sand hover:bg-brand-sand/15 hover:text-brand-sand",
            )}
            aria-label="فتح القائمة"
            >
            <MenuIcon className="size-5" />
            </Button>
        </SheetTrigger>

        <SheetContent
            side="right"
            showCloseButton={false}
            className="w-4/5 max-w-xs bg-background"
        >
            <SheetHeader className="flex-row items-center justify-between border-b p-4">
            <img src={ASSETS.logo} alt="مونة" className="h-9 w-auto" />
            <SheetTitle className="sr-only">القائمة الرئيسية</SheetTitle>
            <SheetDescription className="sr-only">
                روابط التنقل في الموقع
            </SheetDescription>
            <SheetClose asChild>
                <Button variant="ghost" size="icon" aria-label="إغلاق القائمة">
                <XIcon className="size-5" />
                </Button>
            </SheetClose>
            </SheetHeader>

            <nav aria-label="قائمة الموبايل" className="overflow-y-auto px-4">
            <ul className="flex flex-col gap-1">
                {MENU_LINKS.map((link) => (
                <li key={link.to}>
                    <NavLink
                    to={link.to}
                    end={link.end}
                    preventScrollReset={isSearchOnlyNavigation(location, link.to)}
                    onClick={() => setOpen(false)}
                    className={mobileLinkClass}
                    >
                    {link.label}
                    </NavLink>
                </li>
                ))}
                <li>
                    <NavLink to="/account" onClick={() => setOpen(false)} className={mobileLinkClass}>
                        حسابي
                    </NavLink>
                </li>
            </ul>
            </nav>

            <div className="mt-auto p-4">
            <Button asChild className="h-11 w-full rounded-lg">
                <Link to="/products" preventScrollReset={isSearchOnlyNavigation(location, "/products")} onClick={() => setOpen(false)}>
                اطلب طبختك
                <ArrowLeft />
                </Link>
            </Button>
            </div>
        </SheetContent>
        </Sheet>
    )
}
