/**
 * @component Footer
 * @purpose فوتر الموقع: اللوغو، روابط سريعة (الصفحات + الصناديق + من نحن)، تواصل معنا، السوشال.
 * @rules «من نحن» صفحة من الموقع، فمكانها «روابط سريعة» مش «تواصل معنا» (Figma فيه بس اتصل بنا والبريد).
 * @used-by MainLayout
 */
import { Link, useLocation } from "react-router-dom"
import { BsInstagram } from "react-icons/bs"
import { SlSocialFacebook } from "react-icons/sl"
import { Container } from "@/components/shared/Container"
import { ASSETS } from "@/lib/assets"
import { ABOUT_LINK, BOXES_LINK, isSearchOnlyNavigation, NAV_LINKS } from "./NavLinks"

const instagramUrl = "https://www.instagram.com/moneh_21?fqnt=bHkxNjU4dHo4dzVu&utm_source=qr"
const facebookUrl = "https://www.facebook.com/share/1HUkckNDJe/"
const externalLink = { target: "_blank", rel: "noopener noreferrer" }

const linkClass =
    "block w-fit cursor-pointer leading-none font-light tracking-normal hover:underline hover:underline-offset-4"

const headingClass = "text-[32px] leading-none font-bold tracking-normal max-sm:text-xl/5"
const listClass = "mt-6 flex flex-col gap-[22px] max-sm:mt-4 max-sm:gap-3"
const contactLinkClass = linkClass + " text-[14px]/none text-brand-cream"

export function Footer() {
    const location = useLocation()

    return (
        <footer className="bg-brand-olive text-right font-sans text-brand-cream">
        <Container className="grid max-w-331 items-start gap-8 py-10 max-sm:max-w-[242px] max-sm:gap-6 sm:grid-cols-2 lg:min-h-[350px] lg:grid-cols-[383fr_315fr_302fr_260fr] lg:gap-0 lg:pt-[60px] lg:pb-12">
            <div className="w-42.5 max-w-full max-sm:mb-4 max-sm:w-40 lg:w-55.25">
                <Link
                to="/"
                aria-label="مونة — الصفحة الرئيسية"
                className="block cursor-pointer"
                >
                <img src={ASSETS.logoLight} alt="مونة" width={285} height={132} loading="lazy" className="h-auto w-full" />
                </Link>
                <p className="ms-auto w-max max-w-full text-base leading-none font-light max-sm:hidden">
                من إيد التيتة <span className="font-bold text-brand-orange">غير</span>.
                </p>
            </div>

            <nav aria-labelledby="footer-links-title" className="max-sm:order-2 lg:mt-2">
            <h2 id="footer-links-title" className={headingClass + " text-brand-sand"}>
                روابط سريعة
            </h2>
            <ul className={listClass}>
                {[...NAV_LINKS, BOXES_LINK, ABOUT_LINK].map((link) => (
                <li key={link.to}>
                    <Link to={link.to} preventScrollReset={isSearchOnlyNavigation(location, link.to)} className={linkClass + " text-base max-sm:text-[13px]/none"}>
                    {link.label}
                    </Link>
                </li>
                ))}
            </ul>
            </nav>

            <nav aria-labelledby="footer-contact-title" className="max-sm:order-1 lg:mt-2">
            <h2 id="footer-contact-title" className={headingClass}>
                تواصل معنا
            </h2>
            <ul className={listClass + " lg:gap-6"}>
                <li>
                    <a href={instagramUrl} {...externalLink} className={contactLinkClass}>اتصل بنا</a>
                </li>
                <li>
                    <a href={instagramUrl} {...externalLink} className={contactLinkClass}>البريد الإلكتروني</a>
                </li>
            </ul>
            </nav>

            <div className="max-w-[280px] max-sm:order-3 max-sm:max-w-[190px] lg:mt-2">
            <h2 className={headingClass}>خليك قريب منا</h2>
            <p className="mt-4 text-base leading-tight font-light tracking-normal max-sm:mt-3 max-sm:text-[13px]/[17px]">
                تابع حكايات جداتنا وأطيب الوصفات الشامية
            </p>
            <ul className="mt-4 flex items-center gap-6 max-sm:mt-2">
                <li>
                <a
                    href={instagramUrl}
                    {...externalLink}
                    aria-label="انستغرام"
                    className="flex cursor-pointer transition-opacity hover:opacity-80"
                >
                    <BsInstagram aria-hidden="true" className="size-[22px]" />
                </a>
                </li>
                <li>
                <a
                    href={facebookUrl}
                    {...externalLink}
                    aria-label="فيسبوك"
                    className="flex cursor-pointer transition-opacity hover:opacity-80"
                >
                    <SlSocialFacebook aria-hidden="true" className="size-[22px]" />
                </a>
                </li>
            </ul>
            </div>
        </Container>
        </footer>
    )
}
