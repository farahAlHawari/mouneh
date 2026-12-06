import { Link } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Button } from "@/components/ui/button"
import { PRIMARY_BUTTON_HOVER } from "@/lib/button-styles"
import { ROUTES } from "@/lib/routes"
import { cn } from "@/lib/utils"

const stories = [
  {
    title: "حكايتنا بلشت من طعم البيت",
    description: "بداية مونة كانت من إيماننا إنه طعم البيت وتفاصيله بيستاهلوا يضلوا قريبين منا...",
    image: "/images/photo1.jpg",
    alt: "جدّة تبتسم في باحة البيت",
    height: 458,
    descriptionWidth: 488,
    showLink: true,
  },
  {
    title: "من مطبخ تيتة لبيوتكم",
    description: "لهيك جمّعنالكم حبنا لهالتفاصيل الأصيلة ضمن متجر إلكتروني ومنقدّملكم تجربة بتجمع بين المونة الموسمية والطبخات البيتية المحضّرة بإيدين جدّاتنا..",
    image: "/images/photo2.jpg",
    alt: "مرطبانات المونة والزيتون وورق العنب على مائدة",
    height: 421,
    descriptionWidth: 520,
    showLink: true,
  },
  {
    title: "ورا كل أكلة... حكاية تيتة",
    description: "منختار منتجاتنا بعناية ومنعرّفكم على كل تيتة وقصتها لتكونوا أقرب لإيدها وصوتها وتفاصيلها، ويكون طلبكم مو مجرّد بوكس فيه منتجات، بل تجربة بتقرّبكم من طعم البيت وحنانه وين ما كنتوا.",
    image: "/images/photo3.jpg",
    alt: "جدّة تحضّر ورق العنب",
    height: 448,
    descriptionWidth: 540,
    showLink: false,
  },
]

export function AboutPage() {
  return (
    <Container className="max-w-[1440px] py-6 sm:py-8 xl:px-[60px] xl:py-10">
      <h1 className="sr-only">من نحن</h1>
      <div className="grid gap-6 sm:gap-8 xl:gap-10">
        {stories.map((story) => (
          <section
            key={story.image}
            className="group grid overflow-hidden rounded-[24px] border border-[#DFCEB2] bg-white md:grid-cols-[minmax(0,56fr)_minmax(0,44fr)] md:even:grid-cols-[minmax(0,44fr)_minmax(0,56fr)]"
          >
            <div className="row-start-1 px-6 py-8 text-right md:col-start-1 md:px-8 md:py-12 md:group-even:col-start-2 lg:px-12 xl:px-[79px] xl:pt-[100px]">
              <h2 className="text-[28px]/none font-bold text-brand-burgundy md:text-[36px]/none">
                {story.title}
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
            <img
              src={story.image}
              alt={story.alt}
              width={580}
              height={story.height}
              style={{ aspectRatio: `580 / ${story.height}` }}
              className="h-auto w-full object-cover md:h-full md:col-start-2 md:row-start-1 md:group-even:col-start-1"
            />
          </section>
        ))}
      </div>
    </Container>
  )
}
/**
 * @page AboutPage
 * @feature about
 * @purpose Render the existing «من نحن» story sections with the three approved photos.
 * @used-by /about
 * @rules Keep section order, dimensions, spacing and existing animations.
 */
