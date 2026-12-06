import { useDebouncedSearch } from "@/shared/lib/useDebouncedSearch"
import { Container } from "@/components/shared/Container"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { GrandmaProfileCard } from "./components/GrandmaProfileCard"
import { SearchField } from "@/components/shared/SearchField"
import { GrandmasBanner } from "./components/GrandmasBanner"
import { useGrandmas } from "./api"

const messageClass =
  "rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70"

export function GrandmasPage() {
  const search = useDebouncedSearch()
  const { data: grandmas = [], isPending, isError, retry, pageEnd, total } = useGrandmas(search.term)

  return (
    <div className={cn("flex flex-col gap-8 py-8 md:py-10", isPending && search.term === "" && "min-h-svh")}>
      <Container className="max-w-347.75">
        <GrandmasBanner />
      </Container>

      <Container className="max-w-[1391px]">
        <section
          aria-labelledby="grandmas-list-title"
          className="flex flex-col gap-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2
              id="grandmas-list-title"
              className="text-[21.2px] leading-none font-bold text-brand-ink"
            >
              تعرّفوا على جداتنا
            </h2>
            <SearchField value={search.value} onChange={search.setValue} onSearch={search.submit} label="ابحث عن الجدّة بالاسم"
              placeholder="ابحث عن الجدّة بالاسم...." />
          </div>

          {isPending ? (
            <p role="status" className={messageClass}>جاري تحميل الجدّات...</p>
          ) : isError ? (
            <div role="alert" className={messageClass}>
              <p>صار خطأ أثناء تحميل الجدّات.</p>
              <Button type="button" onClick={() => retry()} className="mt-4">
                جرّب مرة ثانية
              </Button>
            </div>
          ) : grandmas.length === 0 ? (
            <p role="status" className={messageClass}>
              {search.term ? "ما لقينا جدة بهذا الاسم. جرّب تغيّر البحث." : "ما في جدّات متاحات للعرض حالياً."}
            </p>
          ) : (
            <>
              <p role="status" className="sr-only">{total} جدة</p>
              <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {grandmas.map((grandma, index) => (
                  <li key={grandma.id} ref={index === grandmas.length - 1 ? pageEnd : undefined}>
                    <GrandmaProfileCard grandma={grandma} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>
      </Container>
    </div>
  )
}
