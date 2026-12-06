/**
 * @component AboutPage
 * @purpose صفحة «من نحن»: 3 كروت حكاية (صورة + عنوان + نص + «تعرّفوا على جدّاتنا»)، بالتناوب يمين/يسار.
 * @motion - كل كرت بيطلع مع السكرول (shared/motion/Reveal)؛ الصورة بتنكشف من جهة النص (clip-path)، وبعدها العنوان
 *           والخط البرتقالي تحته والنص والزر وحدة ورا التانية.
 *         - الصورة بتتحرك أبطأ من الصفحة (parallax) وبتميل شوي مع الماوس؛ الكرت بيرتفع بالـ hover.
 *         - prefers-reduced-motion أو شاشة لمس: بلا parallax وبلا ميلان؛ reduced-motion كمان بلا كشف.
 *         الحركة بـ about-motion.css و useStoryMotion (بلا مكتبة).
 * @linked-from الهيدر (آخر رابط) وفوتر «روابط سريعة» (layouts/NavLinks ABOUT_LINK).
 * @used-by app/router (ROUTES.about)
 */
import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Button } from "@/components/ui/button"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { Reveal } from "@/shared/motion/Reveal"
import { prefersReducedMotion } from "@/shared/motion/useReducedMotion"
import "./about-motion.css"

const stories = [
  {
    title: "حكايتنا بلشت من طعم البيت",
    description: "بداية مونة كانت من إيماننا إنه طعم البيت وتفاصيله بيستاهلوا يضلوا قريبين منا...",
    image: "grandma-portrait.jpg",
    alt: "جدّة تبتسم في باحة البيت",
    height: 458,
    descriptionWidth: 488,
    showLink: true,
  },
  {
    title: "من مطبخ تيتة لبيوتكم",
    description: "لهيك جمّعنالكم حبنا لهالتفاصيل الأصيلة ضمن متجر إلكتروني ومنقدّملكم تجربة بتجمع بين المونة الموسمية والطبخات البيتية المحضّرة بإيدين جدّاتنا..",
    image: "homemade-pantry.jpg",
    alt: "مرطبانات المونة والزيتون وورق العنب على مائدة",
    height: 421,
    descriptionWidth: 520,
    showLink: true,
  },
  {
    title: "ورا كل أكلة... حكاية تيتة",
    description: "منختار منتجاتنا بعناية ومنعرّفكم على كل تيتة وقصتها لتكونوا أقرب لإيدها وصوتها وتفاصيلها، ويكون طلبكم مو مجرّد بوكس فيه منتجات، بل تجربة بتقرّبكم من طعم البيت وحنانه وين ما كنتوا.",
    image: "grandma-cooking.jpg",
    alt: "جدّة تحضّر ورق العنب",
    height: 448,
    descriptionWidth: 540,
    showLink: false,
  },
]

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
        {stories.map((story, index) => (
          <Reveal key={story.image} className="story group/story" items=".story-copy > *" step={140} delay={index === 0 ? 100 : 0}>
            <section className="story-card grid overflow-hidden rounded-[24px] border border-[#DFCEB2] bg-white md:grid-cols-[minmax(0,56fr)_minmax(0,44fr)] md:group-even/story:grid-cols-[minmax(0,44fr)_minmax(0,56fr)]">
              <div className="story-copy row-start-1 px-6 py-8 text-start md:col-start-1 md:group-even/story:col-start-2 md:px-8 md:py-12 lg:px-12 xl:px-[79px] xl:pt-[100px]">
                <h2 className="text-[28px]/none font-bold text-brand-burgundy md:text-[36px]/none">
                  {story.title}
                  <span aria-hidden="true" className="story-mark" />
                </h2>
                <p
                  className="mt-6 text-xl/none font-bold text-[#5C473E] md:text-[24px]/none xl:mt-[38px]"
                  style={{ maxWidth: story.descriptionWidth }}
                >
                  {story.description}
                </p>
                {story.showLink && (
                  <Button
                    asChild
                    className={cn(
                      "mt-7 h-10 w-[148px] cursor-pointer gap-2.5 rounded-[10px] border-0 bg-brand-burgundy px-6 py-2 text-base/none font-normal text-white xl:mt-[50px]",
                      PRIMARY_BUTTON_HOVER,
                    )}
                  >
                    <Link to={ROUTES.grandmas}>تعرّفوا على جدّاتنا</Link>
                  </Button>
                )}
              </div>
              <div className="story-media min-h-56 md:col-start-2 md:row-start-1 md:group-even/story:col-start-1">
                <img
                  src={`/images/about/${story.image}`}
                  alt={story.alt}
                  width={580}
                  height={story.height}
                  className="h-full w-full object-cover"
                />
              </div>
            </section>
          </Reveal>
        ))}
      </div>
    </Container>
  )
}
