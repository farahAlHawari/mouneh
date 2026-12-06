import { Link, useParams } from "react-router-dom"
import { Container } from "@/components/shared/Container"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { isNotFound, useGrandma } from "./api"
import { GrandmaProducts } from "./components/GrandmaProducts"
import { GrandmaProfileHero } from "./components/GrandmaProfileHero"

const messageClass =
    "rounded-2xl border border-brand-sand bg-white/60 p-10 text-center text-brand-ink/70"

export function GrandmaDetailPage() {
    const { grandmaId = "" } = useParams()
    const { data: grandma, isPending, isError, error, refetch } = useGrandma(grandmaId)

    if (isError && isNotFound(error)) {
        return (
            <Container className="py-8">
                <div role="alert" className={messageClass}>
                    <p>هذه الجدة غير موجودة أو لم تعد متاحة.</p>
                    <Button asChild className="mt-4"><Link to="/grandmas">العودة إلى الجدّات</Link></Button>
                </div>
            </Container>
        )
    }

    return (
        <Container className={cn("flex flex-col gap-8 py-8 md:py-10", isPending && "min-h-svh")}>
        {isPending ? (
            <p role="status" className={messageClass}>جاري تحميل الصفحة...</p>
        ) : isError ? (
            <div role="alert" className={messageClass}>
            <p>صار خطأ أثناء تحميل بيانات الجدة.</p>
            <Button type="button" onClick={() => refetch()} className="mt-4">
                جرّب مرة ثانية
            </Button>
            </div>
        ) : (
            <>
            <GrandmaProfileHero grandma={grandma} />
            <GrandmaProducts grandmaId={grandma.id} />
            </>
        )}
        </Container>
    )
}
