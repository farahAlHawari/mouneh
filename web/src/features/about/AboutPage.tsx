/**
 * @component AboutPage
 * @purpose صفحة «من نحن» حسب Figma: كرت «حكايتنا بلشت من طعم البيت» (صورة الجدة + «تعرّفوا على جدّاتنا»)،
 *          كرت «من مطبخ تيتة لبيوتكم» (كولاج صورتين + غصن زيتون + «تعرّفوا على منتجاتنا»)،
 *          وكرت «رحلة مونة من وصفة تراثية إلى مائدتكم» (3 خطوات بأسهم منقّطة وأغصان زيتون).
 * @motion - كل كرت بيطلع مع السكرول (shared/motion/Reveal)؛ الصورة بتنكشف من جهة النص (clip-path)، وبعدها العنوان
 *           والخط البرتقالي تحته والنص والزر وحدة ورا التانية.
 *         - الصور بتتحرك أبطأ من الصفحة (parallax) وبتميل شوي مع الماوس؛ الكرت بيرتفع بالـ hover.
 *         - الرحلة: الخطوات بالتتابع، الأسهم بتنرسم بينها، الأيقونات بتطفو، والأغصان بتتمايل.
 *         - prefers-reduced-motion: كلشي ظاهر بلا حركة؛ شاشة لمس: بلا ميلان.
 *         الحركة بـ about-motion.css و useStoryMotion (بلا مكتبة).
 * @assets /images/about/* — صورة الجدة من Figma (نفس القص والتدرّج الرملي جهة النص) كـ webp؛ دايماً object-cover بنسبتها، فما بتنمط بأي مقاس؛ أيقونات الرحلة وصورتي الكولاج بدقة عالية من فرح (Figma)؛ الأغصان مقصوصة من Figma.
 * @linked-from الهيدر بس (آخر رابط، layouts/NavLinks ABOUT_LINK) — مش بالفوتر حسب Figma.
 * @used-by app/router (ROUTES.about)
 */
import { useEffect, useId, useRef } from "react"
import { Link } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Button } from "@/components/ui/button"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { Reveal } from "@/shared/motion/Reveal"
import { prefersReducedMotion } from "@/shared/motion/useReducedMotion"
import "./about-motion.css"

const IMG = "/images/about/"

const journey = [
  { title: "وصفة من التراث", description: ["أكلات ومونة أصلية", "متوارثة عبر الأجيال"], icon: "step-book.webp", width: 360, height: 321 },
  { title: "تحضير بمحبة", description: ["بمكونات طبيعية", "وطرق تقليدية"], icon: "step-pot.webp", width: 360, height: 340 },
  { title: "نكهة بتوصل لبيتك", description: ["معبأة بعناية", "لتستمتعوا بها طازجة"], icon: "step-box.webp", width: 360, height: 303 },
]

const cardClass = "story-card relative grid overflow-hidden rounded-[24px] border border-[#DFCEB2] bg-white"
const copyClass = "story-copy row-start-1 px-6 py-8 text-start md:self-center md:px-8 md:py-12 lg:px-12 xl:px-[56px]"
const titleClass = "text-[28px]/none font-bold text-brand-burgundy md:text-[36px]/none"
const textClass = "mt-6 text-xl/[1.45] font-bold text-[#5C473E] md:text-[24px]/[1.45] xl:mt-[30px]"
const buttonClass = cn(
  "mt-7 h-10 cursor-pointer gap-2.5 rounded-[10px] border-0 bg-brand-burgundy px-6 py-2 text-base/none font-normal text-white xl:mt-[50px]",
  PRIMARY_BUTTON_HOVER,
)

const PARALLAX = 28
const TILT = 3.5

/** Parallax of the story images on scroll, and a small tilt that follows a fine pointer. */
function useStoryMotion(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const root = ref.current
    if (!root || prefersReducedMotion()) return
    const media = Array.from(root.querySelectorAll<HTMLElement>(".story-media"))
    let frame = 0

    const render = () => {
      frame = 0
      const vh = window.innerHeight
      media.forEach((el) => {
        const rect = el.getBoundingClientRect()
        if (rect.bottom < 0 || rect.top > vh) return
        const offset = (rect.top + rect.height / 2 - vh / 2) / vh
        el.style.setProperty("--py", `${(-offset * PARALLAX).toFixed(1)}px`)
      })
    }
    const request = () => { if (!frame) frame = requestAnimationFrame(render) }
    request()
    window.addEventListener("scroll", request, { passive: true })
    window.addEventListener("resize", request)

    const fine = window.matchMedia("(pointer: fine)").matches
    const cleanups = fine ? media.map((el) => {
      const card = el.closest<HTMLElement>(".story-card") ?? el
      const move = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect()
        const x = (event.clientX - rect.left) / rect.width - 0.5
        const y = (event.clientY - rect.top) / rect.height - 0.5
        el.style.setProperty("--ry", `${(x * TILT * 2).toFixed(2)}deg`)
        el.style.setProperty("--rx", `${(-y * TILT * 2).toFixed(2)}deg`)
      }
      const leave = () => {
        el.style.removeProperty("--rx")
        el.style.removeProperty("--ry")
      }
      card.addEventListener("pointermove", move)
      card.addEventListener("pointerleave", leave)
      return () => {
        card.removeEventListener("pointermove", move)
        card.removeEventListener("pointerleave", leave)
      }
    }) : []

    return () => {
      window.removeEventListener("scroll", request)
      window.removeEventListener("resize", request)
      if (frame) cancelAnimationFrame(frame)
      cleanups.forEach((cleanup) => cleanup())
    }
  }, [ref])
}

export function AboutPage() {
  const listRef = useRef<HTMLDivElement>(null)
  useStoryMotion(listRef)

  return (
    <Container className="max-w-[1440px] py-6 sm:py-8 xl:px-[60px] xl:py-10">
      <h1 className="sr-only">من نحن</h1>
      <div ref={listRef} className="grid gap-6 sm:gap-8 xl:gap-10">
        <Reveal className="story" items=".story-copy > *" step={140} delay={100}>
          <section aria-labelledby="about-story" className={cn(cardClass, "md:grid-cols-[minmax(0,56fr)_minmax(0,44fr)]")}>
            <div className={cn(copyClass, "md:col-start-1")}>
              <h2 id="about-story" className={titleClass}>
                حكايتنا بلشت من طعم البيت
                <span aria-hidden="true" className="story-mark" />
              </h2>
              <p className={textClass} style={{ maxWidth: 488 }}>
                بداية مونة كانت من إيماننا إنه طعم البيت وتفاصيله بيستاهلوا يضلوا قريبين منا...
              </p>
              <Button asChild className={buttonClass}>
                <Link to={ROUTES.grandmas}>تعرّفوا على جدّاتنا</Link>
              </Button>
            </div>
            <div className="story-media aspect-[580/460] md:col-start-2 md:row-start-1 md:aspect-auto">
              <img
                src={IMG + "grandma-portrait.webp"}
                alt="جدّة شامية مبتسمة في باحة بيت دمشقي"
                width={870}
                height={689}
                className="story-portrait size-full object-cover object-right"
              />
            </div>
          </section>
        </Reveal>

        <Reveal className="story" items=".story-copy > *" step={140}>
          <section aria-labelledby="about-kitchen" className={cn(cardClass, "md:grid-cols-[minmax(0,45fr)_minmax(0,55fr)]")}>
            <img
              src={IMG + "kitchen-branch.webp"}
              alt=""
              width={96}
              height={96}
              className="about-branch absolute end-0 top-0 z-10 w-16 origin-top-left md:w-[88px]"
            />
            <div className={cn(copyClass, "md:col-start-2")}>
              <h2 id="about-kitchen" className={titleClass}>
                من مطبخ تيتة لبيوتكم
                <span aria-hidden="true" className="story-mark" />
              </h2>
              <p className={textClass} style={{ maxWidth: 520 }}>
                لهيك جمّعنالكم حبنا لهالتفاصيل الأصيلة ضمن متجر إلكتروني ومنقدّملكم تجربة بتجمع بين المونة الموسمية
                والطبخات البيتية المحضّرة بإيدين جدّاتنا..
              </p>
              <Button asChild className={buttonClass}>
                <Link to="/products">تعرّفوا على منتجاتنا</Link>
              </Button>
            </div>
            <div className="story-media flex items-center justify-center px-4 py-6 md:col-start-1 md:row-start-1 md:px-6">
              {/* كولاج Figma: صورة المونة بإطار رملي مايلة، وفوقها صورة باحة البيت (بولارويد) من الزاوية التحتانية */}
              <div className="story-collage relative aspect-[656/477] w-full">
                <img
                  src={IMG + "kitchen-photo.webp"}
                  alt="مرطبانات مخلل ومكدوس ومربى وزيتون وصحن ورق عنب أمام بيت شامي قديم"
                  width={1200}
                  height={738}
                  className="collage-main absolute start-[2%] top-[3%] w-[90%] rounded-[3px] border-[10px] border-brand-sand object-cover shadow-[0_16px_30px_-12px_rgb(43_26_20/0.35)]"
                />
                <img
                  src={IMG + "kitchen-polaroid.webp"}
                  alt="باحة بيت دمشقي قديم بالحجر والنباتات والكراسي"
                  width={760}
                  height={535}
                  className="collage-polaroid absolute end-0 bottom-0 w-[46%] drop-shadow-[0_10px_16px_rgb(43_26_20/0.3)]"
                />
              </div>
            </div>
          </section>
        </Reveal>

        <Reveal items=".journey-step" step={260}>
          <section
            aria-labelledby="about-journey"
            className="relative overflow-hidden rounded-2xl border border-[#DFCEB2] bg-brand-cream px-6 pt-8 pb-8 xl:py-6"
          >
            <img
              src={IMG + "journey-branch-start.webp"}
              alt=""
              width={130}
              height={129}
              className="about-branch absolute start-0 top-0 w-20 origin-top-right md:w-[118px]"
            />
            <img
              src={IMG + "journey-branch-end.webp"}
              alt=""
              width={127}
              height={128}
              className="about-branch absolute end-0 top-10 w-20 origin-left md:w-[116px]"
            />
            <h2 id="about-journey" className="relative px-16 text-center text-2xl/tight font-bold text-brand-burgundy md:text-[32px]/tight xl:mt-6">
              رحلة مونة من وصفة تراثية إلى مائدتكم
            </h2>
            <ol className="relative mt-8 flex items-start justify-center gap-x-[clamp(56px,7vw,96px)] gap-y-8 max-md:flex-col max-md:items-center">
              {journey.map((step, index) => (
                <li key={step.title} className="journey-step relative flex w-[180px] flex-col items-center text-center">
                  <img
                    src={IMG + step.icon}
                    alt=""
                    width={step.width}
                    height={step.height}
                    className="journey-icon h-[110px] w-auto object-contain"
                  />
                  <h3 className="mt-3 text-[22px]/tight font-bold text-brand-burgundy md:text-2xl/tight">{step.title}</h3>
                  <p className="mt-3 text-lg/snug text-[#5C473E]">
                    {step.description[0]}
                    <br />
                    {step.description[1]}
                  </p>
                  {index < journey.length - 1 && <JourneyArrow down={index === 0} delay={0.45 + index * 0.3} />}
                </li>
              ))}
            </ol>
          </section>
        </Reveal>
      </div>
    </Container>
  )
}

/** Dashed curved arrow to the next step (end side), drawn on reveal. `down`: from high to low, else low to high. */
function JourneyArrow({ down, delay }: { down: boolean; delay: number }) {
  const mask = useId()
  const path = down ? "M164 10 C120 2 80 40 14 38" : "M164 40 C120 48 80 10 14 12"
  const headY = down ? 38 : 12
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 170 50"
      className="journey-arrow absolute start-[calc(100%-28px)] top-[34px] w-[calc(clamp(56px,7vw,96px)+56px)] overflow-visible text-brand-burgundy max-md:hidden"
      style={{ "--draw-delay": `${delay}s` } as React.CSSProperties}
    >
      <mask id={mask} maskUnits="userSpaceOnUse">
        <path d={path} pathLength={1} className="journey-draw" fill="none" stroke="#fff" strokeWidth={6} />
      </mask>
      <path d={path} fill="none" stroke="currentColor" strokeWidth={1.8} strokeDasharray="5 5" strokeLinecap="round" mask={`url(#${mask})`} />
      <path d={`M14 ${headY} l12 -6 l-3 6 l3 6 z`} fill="currentColor" className="journey-head" />
    </svg>
  )
}
