/**
 * @file HeroSection — هيرو الرئيسية «من إيد التيتة غير»
 * @purpose خلفية خمرية بنقش الهوية، نص الهيرو، ونملية مونة كبيرة عالخمري مباشرة (مرطبانات وصندوق هدية «من إيد تيتة»).
 * @motion دخول: بوابين النملية بينفتحوا (3D)، بعدين المرطبانات والهدية بينزلوا وحدة ورا التانية، توهج وبريق خفيف،
 *         والنص يطلع بالتتابع. الضغط عالنملية بيعيد الحركة.
 *         مع السكرول (ديسكتوب): الهيرو بيثبت شوي تحت الهيدر لحد ما تخلص الحركة العكسية (المرطبانات بتطلع بالعكس،
 *         البوابين بيتسكّروا، النص والنملية بيختفوا)، وباقي الصفحة بتطلع فوقه (HomePage). موبايل: بلا تثبيت.
 *         prefers-reduced-motion: النملية مفتوحة وجاهزة، واختفاء بالشفافية فقط.
 * @figma النص حسب Figma «الصفحة الرئيسية» (2026-12-06): «غير....» والسطر التاني بنفس حجم العنوان، والوصف «ورا كل بوكس حكاية…».
 * @assets ../assets/cabinet-*.svg (مولّدة من web/scripts/gen_cabinet.py)، /images/hero/pattern-cream.png.
 */
import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Container } from "@/components/shared/Container"
import { useReducedMotion } from "@/shared/motion/useReducedMotion"
import cabinetBody from "../assets/cabinet-body.svg?raw"
import doorLeft from "../assets/cabinet-door-l.svg?raw"
import doorRight from "../assets/cabinet-door-r.svg?raw"
import "./hero-motion.css"

const actionClass = "h-12 rounded-[14px] px-6 text-lg/none font-semibold max-sm:h-11 max-sm:px-4 max-sm:text-base/none"

const clamp = (v: number) => Math.max(0, Math.min(1, v))
const range = (p: number, a: number, b: number) => clamp((p - a) / (b - a))
const smooth = (t: number) => t * t * (3 - 2 * t)
/** easeOutBack: بيتعدّى شوي وبيرجع، للبوابين والمرطبانات. */
const back = (t: number) => {
    const c = 1.4
    const u = t - 1
    return t <= 0 ? 0 : 1 + (c + 1) * u * u * u + c * u * u
}
const DOOR_ANGLE = 140
const JAR_COUNT = 7

/**
 * حركة الهيرو: دخول النملية (بالوقت) + الحركة العكسية مع السكرول (بالتقدّم p).
 * بيرجع replay لإعادة الدخول من أول.
 */
function useHeroMotion(
    trackRef: React.RefObject<HTMLDivElement | null>,
    ref: React.RefObject<HTMLElement | null>,
    cabRef: React.RefObject<HTMLDivElement | null>,
    reduced: boolean,
) {
    const t0 = useRef(0)
    const kick = useRef<() => void>(() => {})

    useEffect(() => {
        const el = ref.current
        const track = trackRef.current
        const cab = cabRef.current
        if (!el || !track || !cab) return
        const doorL = cab.querySelector<HTMLElement>(".cab-door-l")
        const doorR = cab.querySelector<HTMLElement>(".cab-door-r")
        const jars = Array.from({ length: JAR_COUNT }, (_, i) => cab.querySelector<SVGGElement>(`#jar${i}`))
        let frame = 0
        let p = 0
        t0.current = performance.now()

        const progress = () => {
            // ديسكتوب: الهيرو مثبّت (sticky) جوّا track أطول منه، فالتقدّم = السكرول ضمن مسافة التثبيت.
            // موبايل (بلا تثبيت): التقدّم = خروج الهيرو من الشاشة.
            const pinned = getComputedStyle(el).position === "sticky"
            return pinned
                ? clamp((parseFloat(getComputedStyle(el).top) - track.getBoundingClientRect().top) / Math.max(1, track.offsetHeight - el.offsetHeight))
                : clamp(-el.getBoundingClientRect().top / Math.max(1, el.offsetHeight * 0.75))
        }

        const render = (now: number) => {
            frame = 0
            const te = reduced ? 1e9 : now - t0.current
            // الدخول: البوابين بينفتحوا، بعدين المرطبانات بتنزل وحدة ورا التانية
            // السكرول (بالعكس): المرطبانات بتطلع أول (آخر وحدة نزلت أول وحدة بتطلع)، بعدين البوابين بيتسكّروا
            const close = reduced ? 0 : smooth(range(p, 0.22, 0.55))
            const a = back(range(te, 250, 1450)) * (1 - close)
            if (doorL) doorL.style.transform = `rotateY(${-DOOR_ANGLE * a}deg)`
            if (doorR) doorR.style.transform = `rotateY(${DOOR_ANGLE * a}deg)`
            jars.forEach((jar, i) => {
                if (!jar) return
                const inT = back(range(te, 1050 + i * 120, 1050 + i * 120 + 560))
                const k = JAR_COUNT - 1 - i
                const out = reduced ? 0 : smooth(range(p, 0.02 + k * 0.025, 0.16 + k * 0.025))
                const v = clamp(inT) * (1 - out)
                const sc = 0.55 + 0.45 * Math.min(inT, 1.08) * (1 - out)
                jar.style.opacity = String(v)
                jar.style.transform = `translateY(${(1 - v) * -6}px) scale(${sc})`
            })
            const text = smooth(range(p, 0.3, 0.75))
            const arch = smooth(range(p, 0.55, 1))
            const s = el.style
            if (!reduced) {
                s.setProperty("--p-text", String(text))
                s.setProperty("--p-arch", String(arch))
            }
            s.setProperty("--o-glow", String(1 - smooth(range(p, 0, 0.25))))
            s.setProperty("--o-text", String(1 - text))
            s.setProperty("--o-arch", String(1 - arch))
            if (te < 3200) frame = requestAnimationFrame(render)
        }
        const request = () => { if (!frame) frame = requestAnimationFrame(render) }
        const onScroll = () => { p = progress(); request() }
        kick.current = request
        onScroll()
        window.addEventListener("scroll", onScroll, { passive: true })
        window.addEventListener("resize", onScroll)
        return () => {
            window.removeEventListener("scroll", onScroll)
            window.removeEventListener("resize", onScroll)
            if (frame) cancelAnimationFrame(frame)
        }
    }, [trackRef, ref, cabRef, reduced])

    return () => {
        if (reduced) return
        t0.current = performance.now()
        kick.current()
    }
}

const Spark = () => (
    <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M12 0c.9 6.4 2.6 8.6 12 12-9.4 3.4-11.1 5.6-12 12-.9-6.4-2.6-8.6-12-12C9.4 8.6 11.1 6.4 12 0z" />
    </svg>
)

export function HeroSection() {
    const trackRef = useRef<HTMLDivElement>(null)
    const sectionRef = useRef<HTMLElement>(null)
    const heroRef = useRef<HTMLDivElement>(null)
    const cabRef = useRef<HTMLDivElement>(null)
    const reducedMotion = useReducedMotion()
    const replayCabinet = useHeroMotion(trackRef, sectionRef, cabRef, reducedMotion)

    const replay = () => {
        const el = heroRef.current
        if (!el || reducedMotion) return
        el.classList.remove("hero-play")
        void el.offsetWidth
        el.classList.add("hero-play")
        replayCabinet()
    }

    return (
        <div ref={trackRef} className="hero-track">
        <section
            ref={sectionRef}
            aria-labelledby="hero-title"
            className="hero-pin wine-pattern overflow-hidden bg-brand-burgundy text-brand-cream"
        >
            <div ref={heroRef} className="hero-play h-full">
                <Container className="grid h-full max-w-329.75 items-center gap-12 py-14 max-md:gap-10 max-md:py-10 max-sm:text-center md:grid-cols-[1fr_auto] lg:gap-[7vw]">
                    <div className="hero-copy max-w-[560px] max-sm:mx-auto">
                        <h1 id="hero-title" className="text-[clamp(2rem,3.9vw,3.6rem)] leading-[1.25] font-extrabold text-brand-cream sm:whitespace-nowrap">
                            <span className="block">من إيد التيتة <span className="text-brand-orange">غير....</span></span>
                            <span className="block">لسفرتك، وين ما كنت</span>
                        </h1>

                        <p className="mt-7 max-w-[470px] text-base leading-[1.9] font-light text-brand-cream/85 max-sm:mx-auto lg:text-xl">
                            ورا كل بوكس حكاية، وكل وصفة إيد تيتة حضّرتها بحبّ وعالأصول، بمونة بتلاقي مونتك الموسمية وأكلات بيتية محضّرة بإيدين جدات بكل حب.
                        </p>

                        <div className="mt-10 flex flex-wrap items-center gap-4 max-sm:mt-8 max-sm:justify-center max-sm:gap-3">
                            <Button asChild className={actionClass + " bg-brand-orange text-brand-ink hover:bg-brand-orange/90"}>
                                <Link to="/products">
                                    اطلب طبختك
                                    <ArrowLeft className="size-5" />
                                </Link>
                            </Button>
                            <Button
                                asChild
                                variant="outline"
                                className={actionClass + " border-brand-cream/75 bg-transparent text-brand-cream hover:bg-brand-cream/10 hover:text-brand-cream"}
                            >
                                <Link to="/grandmas">تعرّف على جدّاتنا</Link>
                            </Button>
                        </div>
                    </div>

                    <div
                        className="hero-arch max-sm:mx-auto"
                        onClick={replay}
                        role="img"
                        aria-label="نملية مونة فيها مرطبانات مخلل ومكدوس ودبس وزيت وزعتر ولبنة، وصندوق هدية من إيد تيتة"
                    >
                        <div className="hero-wrap hero-glow-scroll"><div className="hero-glow" /></div>
                        <div ref={cabRef} className="hero-cab">
                            <div className="hero-cab-body" dangerouslySetInnerHTML={{ __html: cabinetBody }} />
                            <div className="cab-door cab-door-l" dangerouslySetInnerHTML={{ __html: doorLeft }} />
                            <div className="cab-door cab-door-r" dangerouslySetInnerHTML={{ __html: doorRight }} />
                        </div>
                        <div className="hero-wrap hero-glow-scroll">
                            <span className="hero-spark hero-s1"><Spark /></span>
                            <span className="hero-spark hero-s2"><Spark /></span>
                            <span className="hero-spark hero-s3"><Spark /></span>
                        </div>
                    </div>
                </Container>
            </div>
        </section>
        </div>
    )
}
