# IMPLEMENTATION_PLAN.md
# مونة الجدّات — Part B · الموقع (web/)

> المرجع التنفيذي لعمل Part B داخل `web/`. أُنشئ **2026-12-01** من `docs/concept.md` و`docs/api/swagger.yaml` (OpenAPI 3.0.3، **v3.3.4** — النسخة المعتمدة) وتقسيم العمل `docs/work-split.pdf` (النسخة المحدّثة، 2026-11-28). القالب: `docs/reference-admin/` (قالب فقط، ليس محتوى).
>
> **أولوية المصادر عند التعارض:** `concept.md` > تقسيم العمل (الملكية) > Swagger (شكل الـ API والحقول والـ Endpoints) > هذه الخطة. **الشكل من Figma.**
> **قرارات Farah (2026-12-01):** Swagger v3.3.4 هو المرجع الوحيد · التصميم من Figma · **الدفع الإلكتروني الناجح يحوّل الطلب تلقائياً إلى `confirmed`/`paid` (نتبع الـ Swagger)** · أي تعديل على ملفات A يُعرض على Farah أولاً، وفقط ما يحتاجه Part B فعلاً.
> **أي تعارض لا يُحل ذاتياً:** يُكتب في §12 ويُرفع لـ Farah.

---

# 0. طريقة العمل

1. اقرأ `CLAUDE.md` ثم هذه الخطة. من `concept.md` اقرأ الأقسام المرتبطة بالمهمة فقط (الفهرس في §6.0).
2. **الـ Swagger:** لا تقرأه كاملاً. ابدأ بـ `docs/api/ENDPOINTS.md` (مولَّد) ثم `sed -n 'L,+60p' docs/api/swagger.yaml`. لا تعدّل `swagger.yaml`. عند تغيّره: `python -I docs/api/gen-endpoints-index.py` (من `web/`).
3. لا تخمّن Endpoint أو حقلاً غير موجود في الـ Swagger، ولا حقلاً غير موجود في Figma. الناقص يُسجَّل في §12.
4. مهمة واحدة في كل مرة: خطة 3–6 أسطر (الهدف، الملفات، Endpoints، التحقق) ثم انتظار الموافقة.
5. كل ميزة على فرع خاص من `main` (`feat/web-b-<feature>`). commits صغيرة محلياً. لا push ولا PR ولا merge إلا بطلب.
6. بعد كل مهمة: حالة المهمة هنا ← سجل التقدم §14 ← `CLAUDE.md` (فقط إن تغيّر سياق دائم).
7. لا تدّعِ نجاح اختبار لم يُشغَّل.

---

# 1. السياق

- «مونة الجدّات» متجر موحد لعدة جدّات: منتجات ومونة وصناديق واشتراكات وهدايا ومناسبات وطلبات مجدولة وشحن خارجي.
- الموقع للعميل فقط (`role = customer`). الزائر يتصفح فقط؛ أي فعل يحتاج حساباً يحوّله للدخول ثم يعيده لنفس الصفحة ويكمل (concept §3.8).
- **عربي فقط (RTL)** بلا مبدّل لغات. كل القوائم **بترقيم صفحات**.
- السلة محلية (LocalStorage) لكل حساب، والـ Backend يعيد التحقق والتسعير عند Checkout.
- الدفع لكل الطلبات داخل Checkout فقط («ادفع الآن» محذوف من طلباتي).

---

# 2. الملكية والنطاق

## 2.1 Part B (أنا) — 20 نقطة

| البند | النقاط | النطاق |
|---|---|---|
| Auth | 4 | تسجيل + OTP + دخول + استعادة كلمة المرور |
| حسابي | 3 | الملف الشخصي (الاسم، تغيير الهاتف بـ OTP، كلمة المرور) + العناوين |
| السلة | 3 | LocalStorage لكل حساب + قاعدة منع الخلط (نوع طلب واحد، جدة واحدة) + صفحة السلة |
| Checkout الموحد | 5 | عادي، مجدول، شحن، مناسبة، هدية + preview + الدفع (redirect) |
| طلباتي | 3 | القائمة + التفاصيل + Timeline + الإلغاء (بدون «ادفع الآن») |
| الإشعارات + HeaderActions | 2 | صفحة الإشعارات + السلة والجرس وقائمة الحساب في slot الـ Header |
| **أساس مشترك (أولوية)** | — | `useAuth` و`useCart` بواجهتيهما النهائية (عقد #1 و#2) + الـ API client + Types مولّدة |

## 2.2 Part A (لا تعدّل)

Foundation الموقع، Layout، Header/Footer، ProductCard، الصفحة الرئيسية، المنتجات، الجدّات، الصناديق، كتالوجات الشحن والمناسبات، الاشتراكات، التقييمات، الصفحات الثابتة.
مجلدات A الحالية: `src/layouts/`، `src/app/router.tsx`، `src/components/` (`shared/` و`ui/`)، `src/lib/`، `src/api/`، `src/mocks/` (الموجود)، `src/features/{home,products,product-detail,box-detail,grandmas,grandma-detail,subscriptions}`، `src/index.css`، `src/main.tsx`، `src/App.tsx`.
**قواعد التقسيم:** لا تعديل لمجلد Feature تابع لـ A؛ `shared/` عبر PR صغير؛ Router وconfig لا يُعدَّلان إلا بإضافة أسطر؛ `app/` (providers + router) لا يُعدَّل بعد أول 3 أيام؛ أي تعديل على Types الأخرى عبر PR صغير تراجعه صاحبتها؛ الـ Contract قبل الـ Feature؛ كل واحدة تكتب MSW handlers لـ Features تبعها.
**قاعدة Farah:** قبل أي تعديل في ملف A أعرض التعديل وسببه وأنتظر الموافقة (§2.4).

## 2.3 التوقيت والمراحل (من التقسيم)

| المرحلة | B — الموقع | Checkpoint |
|---|---|---|
| البداية (2–3 أيام) | `useAuth`/`useCart` + API client + Types (Order, User, Address, DeliveryZone, ShippingCountry, PackagingOption) + handlers + مسارات فارغة | كل المسارات تفتح، العقود مكتوبة، الـ Mock يعمل |
| 1: الأساسيات | التسجيل والدخول، السلة، حسابي (العناوين) | زائر يتصفح، يسجّل دخول، يضيف للسلة (A مع B عبر العقد) |
| 2: الثقيلة | Checkout الموحد، طلباتي والتفاصيل والإلغاء | طلب عادي كامل من المنتج حتى «طلباتي» |
| 3: الإكمال | الإشعارات (+ HeaderActions) | السيناريوهات كلها من البداية للنهاية |

صفحات B تبدأ بعد انتهاء A من الـ Layout. **الحالة الفعلية (2026-12-01):** `MainLayout` و`Navbar` و`Footer` والـ Router والتوكنات موجودة.

## 2.4 تعديلات مطلوبة على ملفات A (تُعرض على Farah قبل التنفيذ)

| # | الملف | التعديل | السبب | الحالة |
|---|---|---|---|---|
| E1 | `package.json` | إضافة سطر script `gen:api-types` | توليد Types من v3.3.0 | ✅ 2026-12-01 |
| E2 | `src/main.tsx` | شرط على `enableMocking`: يعمل فقط إذا `VITE_API_MOCKING !== "false"` (الافتراضي كما هو: MSW شغّال) | مفتاح التبديل mock/باك حقيقي | ✅ 2026-12-01 |
| E3 | `src/mocks/handlers.ts` | إضافة سطر import وspread لـ handlers B | تشغيل mocks الـ auth | ✅ 2026-12-01 |
| E4 | `src/app/router.tsx` | إضافة أسطر مسارات B (`/login`، `/register`، …) | صفحات B | ✅ 2026-12-01 (login، register) |
| E7 | `src/index.css` | نقل متغيرات `b-tokens.css` إلى `:root`/`@theme` | توكنات Figma الناقصة (ف6) | ⬜ اقتراح — يحتاج موافقة Farah/A |
| E5 | `src/components/ui/` | إضافة مكونات shadcn لازمة فقط (مثل `label`, `checkbox`) عبر CLI إن احتاجها Figma | عناصر الفورم | ⬜ يُحدَّد بعد Figma |
| E6 | `src/layouts/Navbar.tsx` | `<HeaderActions />` مكان زر السلة + سطر import، وحذف import `ShoppingCart` | عقد #3، طلب Farah | ✅ 2026-12-03 |
| E8 | `index.html` | سطر سكربت بالـ head: بكل تحميل للصفحة يلوّن خلفيتها `brand-sand` (#EFE3CF) قبل وصول الـ JS، والسبلاش يشيله | ما تطلع الصفحة بيضا قبل سبلاش الشعار المتحرك، طلب Farah | ✅ 2026-12-06 |
| E9 | `src/mocks/{support,account,orders}.ts`، `scripts/api.integration.ts` | عقد 3.6.0: `city_id` للمناطق والعناوين، قوائم `/cities` و`/shipping-countries/{id}/cities` بالـ mock، و`shipping_city_id` بدل `recipient_city` | المدن والمناطق المتتالية (ADR-031)، طلب Farah | ✅ 2026-12-06 |

**لا أعدّل:** `src/api/client.ts` و`src/api/schema.d.ts` (تبقى لـ A؛ client B منفصل في `src/shared/`)، `components.json`، `index.css`، `web/docs/swagger.yaml` القديم (v3.0.0 — يُبلَّغ A أنه قديم).

---

# 3. المبادئ المعمارية

- `Page → Feature Hook → Feature API Service → Shared API Client → Backend`. لا axios داخل Components، ولا URLs داخل Pages.
- ممنوع الاستيراد بين Features؛ المشترك في `src/shared/`.
- Backend مصدر الحقيقة: الأسعار، الرسوم، التوفر، الجدولة، `can_cancel`، `cancel_deadline`، الحالات. الواجهة لا تحسب سعراً نهائياً (المجموع في السلة للعرض فقط).
- `status` منفصل عن `payment_status`. `order_type` = `regular | shipping | event`؛ المجدول والهدية أعلام (`is_scheduled`، `is_gift`).
- القراءة عبر TanStack Query (مثبتة ومستخدمة عند A)، والنماذج React Hook Form + Zod (مثبتتان)، والحالة العامة (الجلسة والسلة) Zustand (مثبتة). لا مكتبة جديدة دون موافقة.
- **Mock:** MSW (مستخدم عند A) بمفتاح env للتبديل بين mock والباك الحقيقي. handlers B بنفس شكل الـ Swagger وفي ملفات B.

---

# 4. التقنيات (المثبتة فعلياً في `web/package.json`)

React 19، TypeScript 6، Vite 8، Tailwind v4، shadcn 4 (style `radix-nova`، `rtl: false` — س3)، radix-ui، lucide-react، react-icons، axios، TanStack Query 5، React Hook Form 7 + `@hookform/resolvers`، Zod 4، Zustand 5، `input-otp`، sonner، date-fns 4، react-day-picker 10، embla-carousel، MSW 3 (dev)، `openapi-typescript` 7 (dev)، Prettier + tailwind plugin.
الخطوط: Cocon Next Arabic (محلي في `public/fonts`) ثم Cairo Variable.
Scripts الحالية: `dev`، `build` (`tsc -b && vite build`)، `lint`. **تُضاف (B):** `gen:api-types`. Type check: `npx tsc -p tsconfig.app.json --noEmit`.

---

# 5. البنية المقترحة لملفات B

```
src/
  shared/                      ← B (عقود #1 #2 وأساس الـ API)
    api/        api-client.ts (Bearer + refresh + ErrorResponse) · api-error.ts · token-store.ts · env.ts
    types/api/  schema.d.ts (مولَّد، لا يُعدَّل) · index.ts (re-exports)
    auth/       auth-store.ts · useAuth.ts · RequireAuth.tsx · auth-redirect.ts (return-to)
    cart/       cart-store.ts (LocalStorage لكل حساب) · cart-rules.ts (منع الخلط) · useCart.ts
  features/
    auth/          pages (Login, Register) · components (OtpDialog...) · api · schemas · labels.ts · mocks/
    account/       profile · addresses · mocks/
    cart/          CartPage · CartConflictDialog
    checkout/      CheckoutPage · steps · api (preview/create/payments) · PaymentReturnPage · mocks/
    orders/        OrdersPage · OrderDetailsPage · OrderTimeline · CancelOrderDialog · mocks/ (Order handlers — عقد #9)
    notifications/ NotificationsPage · api · mocks/
    header-actions/ HeaderActions (Cart badge, Bell, AccountMenu)
```
MSW handlers لكل Feature في `features/<feature>/mocks/` (قاعدة التقسيم 3)، وتُجمَّع في `src/mocks/handlers.ts` بسطر (E3).
المسارات (تُضاف للـ Router بأسطر فقط): `/login`، `/register`، `/forgot-password`، `/account/*`، `/cart`، `/checkout`، `/checkout/payment-return`، `/account/orders`، `/account/orders/:orderId`، `/account/notifications`.

---

# 6. مرجع الدومين المختصر

## 6.0 فهرس concept.md (للموقع، Part B)

| الموضوع | القسم | السطر |
|---|---|---|
| التعارضات المحسومة | «قبل البدء» | 5 |
| التسجيل والدخول والاستعادة | §3.8 | 251 |
| حسابي (ملف، عناوين، طلباتي، تفاصيل، إلغاء، إشعارات، خروج) | §3.9 | 284 |
| الطلبات المجدولة | §4 | 383 |
| السلة + Checkout + سياسة الدفع | §5 | 446 |
| الهدايا | §7 | 626 |
| المناسبات | §8 | 649 |
| التوصيل والشحن | §9 | 705 |
| حالات الطلب والدفع | §10 | 746 |
| قواعد الموقع الثابتة، الترقيم واللغة | §11 | 843 |
| إشعارات العميل | §27 | 1396 |
| مصفوفة التوافق + تحقق Backend | §28 | 1403 |

## 6.1 Auth (Swagger)

| الخطوة | Endpoint | Body | نجاح | أخطاء |
|---|---|---|---|---|
| تسجيل | `POST /auth/register` | `RegisterRequest`: first_name, last_name (1–100)، phone، password (8–128)، confirm_password، accept_terms=true | 202 `OtpSentResponse` {phone, expires_at} | 409، 422، 429 |
| تحقق التسجيل | `POST /auth/register/verify-otp` | `OtpVerifyRequest` {phone, code: 6 أرقام} | 201 `AuthResponse` | 400 `INVALID_OTP`، 422، 429 |
| دخول | `POST /auth/login` | `LoginRequest` {phone, password} | 200 `AuthResponse` | 401، 403 (disabled)، 422، 429 |
| تجديد | `POST /auth/refresh` | {refresh_token} | 200 `AuthResponse` (rotated) | 401 |
| خروج | `POST /auth/logout` | {refresh_token} | 204 | 401 |
| استعادة | `/auth/password/forgot` → `/verify-otp` → `/reset` | phone → {phone, code} → {reset_token, password, confirm_password} | 202 → `ResetTokenResponse` → … | |

`AuthResponse` = {access_token (JWT 15 د)، refresh_token (30 يوم، rotating)، token_type: Bearer، user: `User`}. OTP: 6 أرقام، 5 دقائق، 5 محاولات. `PhoneNumber`: 6–20 حرفاً، الصيغة غير محددة (E.164 مقترحة). `429` مع `Retry-After`.

## 6.2 الحساب

`GET/PATCH /me` (الاسم فقط)، `PUT /me/password`، `POST /me/phone/change-request` + `/me/phone/verify-otp`، `/me/addresses` CRUD (حد 5 عناوين نشطة → `ADDRESS_LIMIT_REACHED`؛ حقول: delivery_zone_id, city, street, phone, is_default…)، `GET /delivery-zones`.

## 6.3 السلة و Checkout

- لا Endpoint للسلة. `POST /orders/preview` (`CheckoutRequest`) يعيد `OrderPreview` (grandma, is_scheduled, scheduling_required, items, subtotal, fee_amount, total_amount).
- `POST /orders` (`CreateOrderRequest` = CheckoutRequest + payment_method_id + expected_total_amount) → 201 `Order`؛ 409 `PRICE_CHANGED` (مع preview) أو `OUT_OF_STOCK`.
- قواعد `CheckoutRequest`: regular ⇒ `address_id` (إلا الهدية) + للمجدول `delivery_date` و`delivery_period_id`؛ shipping ⇒ `shipping` (`ShippingDetailInput`)؛ event ⇒ `event` (`EventDetailInput`) و`is_gift=false`؛ `is_gift` ⇒ `gift` (`GiftDetailInput`).
- مرجعيات: `/delivery-zones`، `/delivery/availability`، `/payment-methods`، `/shipping-countries`.
- الدفع الإلكتروني: `POST /payments` {payment_method_id, order_id} → `PaymentInitiation.gateway_action` (شكله TBD، M-05). عقد #8: redirect لـ `payment_url` — س7.
- **قرار (2026-12-01):** أي دفع ناجح يحوّل الطلب تلقائياً إلى `confirmed` / `paid` (Swagger). الطلب النقدي يبقى `pending` / `unpaid`. الواجهة تعرض ما يعيده الـ Backend.
- أهلية القناة من `Product.channels` {regular, shipping, event}، والجدة من `Product.grandma`.

## 6.4 طلباتي والإشعارات

`GET /orders?tab=in_progress|completed|cancelled` (+page, limit) → `OrderSummaryPage`؛ `GET /orders/{id}` → `Order` (timeline، can_cancel، cancel_deadline)؛ `POST /orders/{id}/cancel` {reason?} (409 `INVALID_STATE_TRANSITION`). `GET /me/notifications`، `PATCH /me/notifications/{id}` (read). الحالات: `OrderStatus`، `PaymentStatus`، `NotificationType`.

## 6.5 أخطاء موحدة

`ErrorResponse` = `{ error: { code, message (عربي), details?: [{field, code, message}], request_id? } }`. 422 = أخطاء حقول (`details[].field` مثل `items[0].quantity`)، 409 = تعارض قواعد، 401 = جلسة، 429 = تجاوز المحاولات. القوائم `{ data, meta: {page, limit, total, total_pages} }`. الـ IDs نصوص.

---

# 7. القواعد

- RTL بخصائص منطقية فقط (`ms/me/ps/pe/start/end/text-start/text-end`)، ممنوع `ml/mr/pl/pr/left/right`. الأيقونات الاتجاهية `rtl:rotate-180`.
- نصوص UI عربية في `labels.ts` لكل Feature؛ أسماء الكود إنجليزية.
- الألوان والخطوط من التوكنات في `src/index.css` فقط (لا hex في المكونات).
- **التصميم المرجعي Figma:** يُنفَّذ كما هو (توزيع، مسافات، خطوط، ألوان، حالات). **ملف Figma قراءة فقط** — لا تعديل ولا تعليق.
- لا حقل في فورم غير موجود في Figma أو Swagger؛ عند الاختلاف → §12.
- Header Comment لكل Component/Hook/Page/Service/ملف api (§13)، يُحدَّث مع كل تعديل.

---

# 8. التحقق والحالات

كل شاشة: loading، error (رسالة `error.message`)، validation (422 تحت الحقل، 409 رسالة عامة)، empty حيث يلزم، disabled أثناء الإرسال. 429 يعرض الانتظار من `Retry-After`.

---

# 9. العقود

| # | العقد | المالك → المستهلك | الحالة |
|---|---|---|---|
نص التقسيم: `docs/work-split.pdf` (صفحتا 7–8). العقود التي تخص الموقع:

| # | العقد | المالك → المستهلك | الحالة |
|---|---|---|---|
| 1 | `useCart().addItem(item)` و`cartCount` — تستخدمه صفحات A (المنتج، الصناديق، الكتالوجات). الواجهة بأول مهام B وA تستخدمها فوراً (الـ stub يكفي). إضافات B: `items`، `orderType`، `grandma`، `setQuantity`، `removeItem`، `clear`، ونتيجة `addItem` = `added │ conflict` لعرض `CartConflictDialog` | B → A | WB-01 (واجهة) · WB-05 (منطق) |
| 2 | `useAuth()` — `user`، `isLoggedIn`، `requireLogin()` (منع الزائر من الاشتراك ثم العودة لنفس الصفحة؛ **لا** يُستخدم مع «أضف للسلة» بعد قرار سلة الزائر، س14). إضافات B: `status`، `login`، `logout`، `startSession` | B → A | WB-01 |
| 3 | HeaderActions (سلة، إشعارات، حساب): A تترك slot فارغاً في الـ Header وB تعبّيه | A (Header) ← B | لا slot بعد؛ يوجد زر سلة ثابت (س5) |
| 4 | Layout الموقع وProductCard | A → B | ✅ موجودان |
| 6 | Types وMSW handlers: كل واحدة لكيانات الـ Domain الخاص بها؛ تعديل Types الأخرى عبر PR صغير | كلٌّ لنفسه | B: Order، User، Address، DeliveryZone، ShippingCountry، PackagingOption |
| 8 | الدفع الإلكتروني: الـ Backend يعيد `payment_url`، كل واحدة تعمل redirect بنفسها، لا مكوّن مشترك. للطلبات الدفع في Checkout فقط بلا «ادفع الآن» | Backend → A (اشتراك)، B (طلب) | الـ Swagger يعيد `gateway_action` (س7) |
| 9 | شكل Order وبيانات الطلبات التجريبية (MSW) | B → A (التقارير، داشبورد) | يُكتب مع WB-01/WB-16 |
| 10 | `PackagingOption` تكتبه B لأن Checkout عندها | B | لا Endpoint في الـ Swagger (س12) |
| — | API client + Types المولّدة (`src/shared/`) | B → A | WB-01 (س1) |

---

# 10. المهام

الحالات: ⬜ لم تبدأ · 🟨 قيد العمل · ✅ منجزة · ⛔ محجوبة

## Stage 1 — الأساس (أولوية، تعتمد عليه A)

### WB-01 — API client + Types + useAuth/useCart (واجهات نهائية) ✅ (2026-12-01)
**المنجز:** `src/shared/api/` (client + refresh single-flight + `ApiError` + env)، `src/shared/types/api/` (مولّد v3.3.0 + aliases)، `src/shared/auth/` (`useAuth`، store مستمر، `authApi` لكل endpoints الـ Auth، return-to)، `src/shared/cart/` (`useCart` بقواعد منع الخلط الكاملة + سلة الزائر + دمج بعد الدخول). E1 (`gen:api-types`) وE2 (`VITE_API_MOCKING` في `main.tsx`) و`.env.example`. لا مكوّنات UI بعد (`CartConflictDialog` في WB-05).
فرع `feat/web-b-auth`. `src/shared/api/` (axios، base URL من `VITE_API_BASE_URL`، Bearer، refresh تلقائي عند 401 مع طابور، `ApiError` من `ErrorResponse`، `PaginatedResponse<T>`)؛ `gen:api-types` → `src/shared/types/api/schema.d.ts` (E1)؛ `useAuth` (Zustand + persist للتوكنات) و`useCart` بواجهتيهما النهائية حسب عقد #1 و#2 (الـ cart stub مقبول)؛ aliases لـ Types B (Order، User، Address، DeliveryZone، ShippingCountry). مفتاح `VITE_API_MOCKING` (E2). التحقق: tsc + lint + build.

### WB-02 — Login + Sign up + OTP popups (Figma) ✅ (2026-12-01)
`src/features/auth/` (pages، components، hooks، schemas، labels، lib/phone، mocks). `/login` و`/register` داخل `MainLayout` (افتراض ف12)، Sign up النسخة الفاتحة، OTP popup. MSW لكل endpoints الـ Auth + `/me` (E3)، المسارات (E4). ألوان Figma بلا توكن في `src/shared/styles/b-tokens.css` (ف6؛ تُنقل لـ `index.css` إن وافقت A — E7).
**جُرّب في Chrome (mock):** تحقق الحقول الفارغة، 401، دخول ناجح + حفظ الجلسة، عدم تطابق كلمتي المرور، فتح OTP، رمز خاطئ (400) ثم صحيح، إنشاء الحساب بـ `+963…` والعودة لـ `?redirect=`، 409 رقم مسجّل.
**ناقص:** شعار عمودي (الجدة فوق «مونة») كما في Figma — المستخدم مؤقتاً `logo-mouneh-light.png` الأفقي؛ لون طبقة الـ popup (`bg-black/10` من Dialog A بدل `#2B1A14`)؛ لم يُفحص عرض الموبايل؛ مسار الشروط `/terms` مؤقت (A).

## Stage 2 — إكمال Auth

### WB-03 — استعادة كلمة المرور ✅ (2026-12-01)
`/forgot-password`: 4 خطوات في صفحة واحدة (`ForgotPasswordPage` + `useForgotPasswordFlow` + `RecoveryLayout` + `OtpCodeInput` مشترك مع popup التسجيل). عدّاد 45 ث، إعادة الإرسال بعده، «تغيير الرقم» يعيد للخطوة 1، `confirm_password` = `password` (ف11)، بلا رسالة «الرقم غير مسجّل» (ف4).
**جُرّب في Chrome (mock):** الهاتف → الرمز → كلمة قصيرة (خطأ) → كلمة صحيحة → النجاح → الدخول بكلمة المرور الجديدة ✅؛ «تغيير الرقم» ✅؛ إعادة الإرسال معطّلة أثناء العدّ ✅. لم يُنتظر انتهاء العدّاد لتجربة إعادة الإرسال فعلياً، ولم يُجرَّب 429.
### WB-04 — الجلسة الكاملة ⬜
refresh/logout، `RequireAuth` + return-to للزائر (✅ `shared/auth/RequireAuth` 2026-12-03) (concept §3.8)، إعادة المحاولة بعد الدخول.

## Stage 3 — السلة

### WB-05 — منطق السلة 🟨 (المنطق ونافذة دمج السلتين ✅؛ `CartConflictDialog` وربط أزرار A بـ `addItem` باقيان)
LocalStorage لكل حساب، نوع طلب واحد + جدة واحدة + أهلية القناة، `CartConflictDialog` (احتفاظ/إفراغ) دون تغيير قبل اختيار العميل.
### WB-06 — صفحة السلة ✅ (2026-12-03، `/cart`)
صور، اسم الجدة، السعر والوحدة، الكمية، حذف، المجموع، نوع الطلب وعلامة «مجدول».

## Stage 4 — الحساب والهيدر

### WB-07 — HeaderActions 🟨 (أزرار تنقل بسيطة ✅ بطلب Farah؛ عدد الإشعارات ✅؛ قائمة الحساب صارت القائمة الجانبية في `/account`)
السلة (عدّاد)، الجرس (عدد غير المقروء)، قائمة الحساب (حسابي، طلباتي، الإشعارات، خروج) / دخول للزائر.
### WB-08 — الملف الشخصي ✅ (2026-12-03، mock)
الاسم، تغيير الهاتف بـ OTP، تغيير كلمة المرور.
### WB-09 — عناويني ✅ (2026-12-03، mock)
CRUD + افتراضي + المنطقة من `/delivery-zones` + حد 5.

## Stage 5 — Checkout الموحد

### WB-10 — هيكل Checkout + preview + PRICE_CHANGED ✅ (2026-12-03، mock)
### WB-11 — عادي ومجدول (عنوان، أقرب موعد/اختيار موعد من `/delivery/availability`، نقدي/إلكتروني) ✅ (2026-12-03، mock)
### WB-12 — شحن خارجي (`ShippingDetailInput`) ✅ (2026-12-03، mock)
### WB-13 — مناسبة (`EventDetailInput`) ✅ (2026-12-03، mock)
### WB-14 — الهدية (`GiftDetailInput`، عادي/مجدول/شحن فقط) ✅ (2026-12-03، mock)
### WB-15 — الدفع الإلكتروني (redirect، عقد #8) + صفحة العودة 🟨 (`POST /payments` + متابعة الحالة ✅؛ redirect وصفحة العودة ينتظران س7)

## Stage 6 — طلباتي والإشعارات

### WB-16 — طلباتي (تبويبات + ترقيم) ✅ (2026-12-03، mock)
### WB-17 — تفاصيل الطلب + Timeline + معلومات حسب النوع ✅ (2026-12-03، mock)
### WB-18 — الإلغاء (`can_cancel`، زر معطّل مع السبب، سبب اختياري) ✅ (2026-12-03، mock)
### WB-19 — صفحة الإشعارات (ترقيم + تعليم كمقروء) ✅ (2026-12-03، mock)

---

# 11. Definition of Done

- **الكود:** Type check ✅، Lint ✅، Build ✅. لا `any` بلا تعليق، لا console، لا استيراد بين Features.
- **المعمارية:** الصفحات لا تستدعي API؛ Types من `@/shared/types/api`؛ لا حقل أو Endpoint خارج الـ Swagger.
- **الواجهة:** مطابقة Figma، RTL منطقي، Responsive، توكنات فقط، loading/error/validation/empty، Header Comment.
- **التكامل:** handlers MSW بشكل الـ Swagger؛ يعمل مع `VITE_API_MOCKING=false` + `VITE_API_BASE_URL`؛ لا تعديل في ملفات A إلا إضافة أسطر مسموحة؛ العقود §9 محدثة.

---

# 12. الأسئلة المفتوحة (لا تُحل ذاتياً)

| # | السؤال | المصادر |
|---|---|---|
| س1 | A أنشأت `src/api/client.ts` (axios بـ `baseURL: "/api/v1"` ثابت، بلا توكن) و`src/api/schema.d.ts` (من Swagger قديم، بلا script). client B في `src/shared/` + Types في `shared/types/api`. **المقترح:** لا ألمس ملفات A؛ يبقى الاثنان، وA تنتقل للـ client المشترك متى شاءت (تحتاجه لطلبات الاشتراك المحمية). | الكود ↔ التقسيم |
| ~~س2~~ | ✅ **محسوم (Farah، 2026-12-01):** المرجع `docs/api/swagger.yaml` v3.3.0. القديم `web/docs/swagger.yaml` (v3.0.0) ملف A — لا أحذفه، يُبلَّغ A. | — |
| س3 | shadcn: `components.json` بـ `style: radix-nova` و`rtl: false` (لم يُطبَّق `migrate rtl`). المكونات الجديدة لن تكون RTL تلقائياً. هل تفعّل A `rtl: true`؟ | Foundation A |
| س4 | التوكنات: ألوان الهوية في `@theme` كـ `brand-*` + توكنات shadcn، لكن `Navbar` يستخدم hex ثابتة (`#fffdf8`، `#fafafa`). لا توكنات للمسافات/الأحجام النصية. إن احتاج Figma لوناً غير موجود: أطلبه من A أم أضيفه؟ | Foundation A ↔ Figma |
| س5 | لا يوجد slot في `Navbar`؛ يحتوي زر سلة ثابتاً `/cart` بلا عدّاد. هل تضيف A الـ slot وتزيل زرها؟ | عقد #3 |
| س6 | `main.tsx` (A) يشغّل MSW دائماً في DEV بلا مفتاح env. **المقترح E2** (سطر شرط) باسم `VITE_API_MOCKING`، و`VITE_API_BASE_URL` افتراضياً `/api/v1`. بانتظار موافقة Farah. | الرسالة ↔ قاعدة A |
| س7 | ✅ **محسوم (الباك، 3.5.0): `payment_url` في `PaymentInitiation`؛ الدفع mock والقيمة null، فلا صفحة عودة.** سابقاً: عقد #8 يقول `payment_url`، والـ Swagger يعيد `PaymentInitiation.gateway_action` (شكل TBD، M-05) عبر `POST /payments` بعد إنشاء الطلب. أي حقل نقرأ للـ redirect؟ وما صفحة العودة؟ (لا يمنع WB-01/WB-02) | عقد #8 ↔ Swagger |
| ~~س8~~ | ✅ **محسوم:** التقسيم في `docs/work-split.pdf`؛ العقود في §9. | — |
| ~~س9~~ | ✅ **محسوم (Farah، 2026-12-01):** نتبع الـ Swagger — الدفع الناجح يحوّل الطلب تلقائياً إلى `confirmed`. | — |
| س10 | الـ Swagger متناقض داخلياً: `CheckoutRequest` يقول `payment_method_id` مرفوض لـ shipping/event، و`CreateOrderRequest` يقول مطلوب لكل الأنواع. | Swagger |
| س11 | لا Endpoint لإعادة إرسال OTP. هل «إعادة الإرسال» = إعادة استدعاء `/auth/register` بنفس البيانات؟ (يُحسم بعد رؤية Figma) | Swagger |
| س12 | ✅ **(Farah، 2026-12-03): خيارات Figma، تُرسل نصاً في `wrapping_type`.** خيارات التغليف للهدية: التقسيم (عقد #10) يجعل `PackagingOption` نوعاً تكتبه B، لكن الـ Swagger بلا كيان ولا Endpoint، و`wrapping_type` نص حر (M-10). ماذا نعرض في Checkout؟ (لا يمنع قبل WB-14) | concept §7 + التقسيم ↔ Swagger |
| س13 | صيغة الهاتف — انظر ف2 في `docs/figma-auth-report.md`. | Swagger ↔ Figma |
| ~~س14~~ | ✅ **محسوم (Farah، 2026-12-01): سلة الزائر.** الزائر يضيف للسلة بلا حساب (LocalStorage بمفتاح `guest`)، ويُطلب الدخول/التسجيل عند Checkout. قواعد منع الخلط تُطبَّق على الزائر أيضاً. بعد الدخول: سلة الحساب فارغة → تنتقل سلة الزائر؛ متوافقتان → دمج؛ متعارضتان → يُسأل العميل أي سلة يحتفظ بها. يخالف concept §3.8/§5 بقرار صريح. **يُبلَّغ A:** لا `requireLogin()` عند «أضف للسلة»، ويبقى عند «اشترك الآن». | concept ↔ UI/UX |
| ك1 | Figma «اسم العنوان» (البيت/العمل): لا حقل في `AddressInput`. حُذف ويُعرض اسم المنطقة عنواناً للبطاقة. | Figma ↔ Swagger |
| ك2 | Figma checkbox «حفظ العنوان واستخدامه لاحقاً»: الطلب يحتاج `address_id` فالحفظ إلزامي. حُذف. | Figma ↔ Swagger |
| ك3 | Figma وconcept: الدفع في الخطوة 4 قبل إنشاء الطلب؛ Swagger: `POST /payments` يحتاج `order_id`. المنفَّذ: الخطوة 4 اختيار والزر «تابع»، والدفع بعد «تأكيد الطلب». نص الملاحظة الخضراء عُدّل. | Figma + concept ↔ Swagger |
| ك4 | Popup «تم تأكيد طلبك» للنقدي بينما الطلب `pending`/`unpaid`. النص كما في Figma للنقدي وللمدفوع؛ وللإلكتروني غير المدفوع «استلمنا طلبك» (غير مصمم). | Figma ↔ Swagger |
| ك5 | عنوان مستلم الهدية وعنوان المناسبة حقل واحد في Figma؛ Swagger يطلب المنطقة والعنوان. أُضيف select للمنطقة. | Figma ↔ Swagger |
| ك6 | ✅ **محسوم (الباك، Swagger 3.5.0): مسموحة على الشحن، والمستلم في `shipping`.** سابقاً: **الباك يرفض الهدية على الشحن** (`GIFT_NOT_ALLOWED`، `order-checkout.service.ts`)، وconcept §7 وSwagger وFigma يسمحون. | الباك ↔ concept |
| ك7 | بلد الشحن يُختار في صفحة الشحن (A) ويُحفظ مع السلة (concept §9.2)؛ غير موجود بعد. يُختار في الخطوة 1. | concept ↔ A |
| ك8 | «موعد التسليم» في السلة (Figma) يظهر بعد اختياره في Checkout؛ لا اختيار له في السلة. مقبول؟ | Figma |
| ك9 | العنوان مطلوب في الخطوة 1 حتى للهدية التي تستخدم عنوان المستلم (ترتيب Figma). هل تُقدَّم الهدية؟ | Figma ↔ Swagger |
| ك10 | ✅ **محسوم (Farah، 2026-12-03): رُبطت عبر `useAddToCart` (E5).** أزرار «أضف إلى السلة/اطلب للشحن/للمناسبات» عند A غير مربوطة بـ `useCart().addItem`. مؤقتاً للتطوير فقط: `/cart?demo=regular\|scheduled\|shipping\|event`. | عقد #1 |
| ك11 | Popup «الموعد غير متاح»: زر Figma «اختيار عنوان آخر» (خطأ نسخ) → «اختيار موعد آخر». قيم «520,000» و«افتح الآن» أخطاء نصية. | Figma |
| ط1 | نوافذ تعديل البيانات/الهاتف/كلمة المرور وإضافة/تعديل/حذف عنوان غير مصممة في Figma؛ نُفّذت بنمط Dialog الحساب. | Figma |
| ط2 | `OrderSummary` بلا صورة وبلا فترة توصيل (Figma يعرضهما). الصورة حسب نوع الطلب والتاريخ وحده. | Figma ↔ Swagger |
| ~~ط3~~ | ✅ **محسوم (Farah، 2026-12-03):** الإشعارات صفحة مستقلة `/notifications` من زر الهيدر، لا في قائمة الحساب (يخالف concept §3.9-هـ بقرار صريح). | — |
| ط4 | تتبع الشحن في Figma: «خرج للتوصيل» ثم «سُلّم لشركة الشحن» كآخر خطوة؛ concept §10.2: OUT_FOR_DELIVERY = سُلّم لشركة الشحن والأخيرة «تم التسليم». نُفّذ concept. | Figma ↔ concept |
| ط5 | Figma يكرر «طلبك قيد التجهيز» بكل الحالات؛ كُتب نص لكل حالة. طلب الشحن في Figma «الدفع عند الاستلام» (غير مسموح). | Figma |
| ط6 | كل إشعارات «تغيّر حالة الطلب» بنوع واحد، فلا أيقونة خاصة لكل حالة. | Swagger |
| ظ1 | ✅ **محسوم (2026-12-03): صارت مصممة في Figma ونُفّذت (بلا حقل سبب للإلغاء).** سابقاً: «عرض التفاصيل» في اشتراكاتي بلا تصميم؛ نُفّذت الصفحة بنمط تفاصيل الطلب مع طلب الإلغاء (concept §3.9-د). «بانتظار الدفع» ضمن الحالية، وبلا زر دفع (صفحة الدفع عند A). | Figma ↔ concept |
| ظ2 | `GET /subscriptions` يفلتر بحالة واحدة وبلا `deliveries`؛ التبويب يدمج قائمتين وكل بطاقة تطلب تفاصيلها. | Swagger |
| ف1–ف13 | تعارضات تصميم الـ auth مع Swagger/concept/التوكنات: `docs/figma-auth-report.md` §6 (أهمها ف1 الشروط بلا checkbox، ف2 صيغة الهاتف، ف5 حالات الخطأ غير مصممة، ف6 ألوان بلا توكن). | Figma |

---

# 13. Header Comment (إلزامي)

```tsx
/**
 * @component OtpDialog
 * @feature auth
 * @purpose Collects the 6-digit SMS code after registration.
 * @data Calls verifyRegistrationOtp through useRegister.
 * @rules Code is exactly 6 digits; shows 400 INVALID_OTP and 429 retry time.
 * @uses InputOTP, Dialog
 * @used-by RegisterPage
 * @spec concept.md §3.8 · swagger POST /auth/register/verify-otp · Figma auth/OTP
 */
```
نفس الصيغة لـ `@hook` و`@page` و`@service` و`@store`. التعليق يطابق الوظيفة الفعلية ويُحدَّث مع كل تعديل؛ اقرأه بدل قراءة الكود.

---

# 14. سجل التقدم

| التاريخ | المهمة | الفرع | ملاحظات |
|---|---|---|---|
| 2026-12-03 | Swagger 3.5.0 (هدية الشحن، موعد إلزامي، `payment_url`) + تفاصيل الاشتراك ونوافذ الحساب من Figma | `feat/web-account-figma-update` | mock في Chrome ✅؛ الباك الحقيقي لم يُجرَّب. |
| 2026-12-03 | ربط الباك: كاش ومفاتيح وجلسة، أزرار «أضف إلى السلة»، قواعد الباك في Checkout، التقارير | `feat/web-api-integration` | tsc ✅ · lint لملفات B ✅ · build ✅ · mock في Chrome ✅ · الباك الحقيقي: القراءات العامة وإضافة منتج ✅، وما يحتاج دخولاً لم يُجرَّب. التعارضات في `docs/BACKEND_MESSAGE.md`. |
| 2026-12-03 | الإشعارات صفحة مستقلة + اشتراكاتي (قائمة وتفاصيل وطلب إلغاء) + مطابقة فورم العنوان مع `AddressInput` (أُضيف `is_default`) | `feat/web-b-account-orders` | tsc ✅ · lint ✅ · build ✅ · Chrome headless على mock. اشتراكاتي بطلب Farah، في `features/my-subscriptions` دون لمس مجلد A. |
| 2026-12-03 | الحساب (ملف، عناوين) + طلباتي + تفاصيل الطلب (6 أنواع) + تتبع متحرك + إلغاء + تقييم + الإشعارات | `feat/web-b-account-orders` | فوق `feat/web-b-cart-checkout`. tsc ✅ · lint ✅ · build ✅. جُرّب على الـ mock (Chrome headless) 1440/1280/768/375. لم يُجرَّب على الباك الحقيقي. صورتا `account-banner/ornament.webp` مقصوصتان من Figma (تُستبدلان بتصدير أصلي). |
| 2026-12-03 | السلة + Checkout (عادي/مجدول، شحن، مناسبة) + أزرار الهيدر | `feat/web-b-cart-checkout` | tsc ✅ · lint لملفات B ✅ · build ✅. جُرّبت المسارات الثلاثة حتى النهاية على الـ mock (Chrome headless) بعرض 1440 و1280 و768 و375 بلا تجاوز أفقي. **لم يُجرَّب** preview/order على الباك الحقيقي (يحتاج حساب عميل). E3/E4/E6. أُنقل `feedback.tsx` و`phone.ts` إلى `src/shared/`. |
| 2026-12-01 | المرحلة 0–1: الفرع + الخطة + CLAUDE.md + ENDPOINTS.md | `feat/web-b-auth` | نُسخت المراجع إلى `web/docs/` (concept، swagger v3.3.0، reference-admin). |
| 2026-12-02 | حارس الزوار `GuestOnly` | `feat/web-b-auth` | المسجّل دخوله لا يصل `/login` و`/register` ← `?redirect=` أو الرئيسية. `/forgot-password` متاح للكل. حارس Checkout (`RequireAuth`) يأتي مع WB-04. |
| 2026-12-02 | Swagger **v3.3.4** + تصميم Auth الجديد + الباك المحلي | `feat/web-b-auth` | Auth بلا تغيير بالعقد. الباك الحقيقي: تسجيل 202، OTP خاطئ 400، إعادة إرسال، دخول 401، 429، استعادة 202 ✅. مسارات النجاح وrefresh/logout جُرّبت على الـ mock فقط (الباك لا يُظهر الرمز — `docs/backend-auth-findings.md`). |
| 2026-12-01 | ف12 محسوم: صفحات الـ Auth بدون Header/Footer | `feat/web-b-auth` | المسارات الثلاثة خارج `MainLayout` (E4). ملخص الشغل: `docs/part-b-auth-summary.md`. |
| 2026-12-01 | WB-03 ✅ | `feat/web-b-auth` | tsc ✅ · lint ملفات B ✅ · build ✅. E4: سطر `/forgot-password`. أُصلح: التمرير عند تغيير الخطوة (autofocus كان يخفي البطاقة تحت الـ header). |
| 2026-12-01 | WB-02 ✅ | `feat/web-b-auth` | tsc ✅ · lint ملفات B ✅ · build ✅. جُرّب في Chrome على `localhost:5173` بالـ mock. ملاحظة: متصفح Claude المدمج لا يسجّل Service Worker الخاص بـ MSW فيبقى الموقع فارغاً هناك (ليس خللاً في الكود). أُصلح أثناء التجربة: حقل OTP كان يفقد التركيز بعد رمز خاطئ. |
| 2026-12-01 | WB-01 ✅ | `feat/web-b-auth` | tsc ✅ · build ✅ · lint: ملفات B نظيفة؛ 3 أخطاء قائمة سابقاً في `components/ui` (A: badge، button، tabs — `only-export-components`). لم يُختبر تشغيلياً بعد (لا صفحة تستخدمه حتى WB-02). |
| 2026-12-01 | قرار سلة الزائر (س14) + استعادة كلمة المرور معتمدة | `feat/web-b-auth` | Sign up من النسخة الفاتحة. |
| 2026-12-01 | قراءة Figma «auth» (قراءة فقط) | `feat/web-b-auth` | التقرير `docs/figma-auth-report.md`. بانتظار قرار Farah في ف1–ف7. |
| 2026-12-01 | مواءمة الخطة مع التقسيم + قرارات Farah | `feat/web-b-auth` | `docs/work-split.pdf`؛ العقود §9 بأسماء التقسيم؛ قائمة تعديلات A §2.4 (E1–E6) بانتظار الموافقة؛ حُسمت س2، س8، س9. |
- 2026-12-06 (ملاحظات الكوتش، `feat/web-b-coach-fixes`): Checkout يفتح من أعلى الصفحة؛ `AccountSection` و`EmptyState` مشتركين لصفحات الحساب والإشعارات؛ `ChatWidget` مقسوم (Panel/Header/Thread/Cards/Composer/hooks)؛ `OrderDetailsPage` مقسوم (`OrderProducts`، `ResumePayment`). Luhn باقٍ مخففاً (قرار فرح: الدفع وهمي). Vitest مؤجل.
- 2026-12-06 (تجربة يدوية بحساب حقيقي على الباك المحلي): السلة ← Checkout نقدي (#15) وإلكتروني (#16) ← التتبع. أُصلح: (1) Checkout كان ينهار عند الخروج منه («destroy is not a function»: `scrollTo` برجّع Promise بكروم)؛ (2) استعادة خطوات الـ Checkout بعد Refresh كانت تفشل («حدث خطأ غير متوقع») بسبب `CancelledError` من TanStack — `fetchFresh` يعيد مرة؛ (3) أهداف نقر 24px (رجوع، تعديل/حذف العنوان). عنوان الـ Checkout تحت الهيدر الثابت مباشرة (ديسكتوب وموبايل، حتى من سلة منزّلة). Accessibility صفحات الحساب: h1 واحد، كل الحقول والأزرار مسمّاة. **ملاحظة:** التتبع اللحظي ما كان يشتغل بالتطوير لأن Vite ما بيعمل proxy لـ `/socket.io` — التعديل بـ `vite.config.ts` (ملف مشترك) ينتظر موافقة فرح. روابط الفوتر صغيرة (14–16px، ملك A).
- 2026-12-06 (ملفات A بطلب فرح — للعلم لِـ Loujain): الرئيسية حسب Figma «الصفحة الرئيسية» الخمرية (نص الهيرو، «من نحن» بالهيدر، شريط المميزات تحت الهيرو مباشرة، عناوين المميزات/الهدية/الجدات)؛ كل قسم بيطلع مع السكرول (`shared/motion/Reveal`، IntersectionObserver + CSS، يحترم reduced-motion). «من نحن»: كروت بتنكشف مع السكرول + parallax + ميلان مع الماوس، ورابطها بالهيدر بس (Figma، مش بالفوتر). بعدها صارت «من نحن» حسب Figma: كرت الحكاية، كرت «من مطبخ تيتة لبيوتكم» بكولاج وغصن زيتون و«تعرّفوا على منتجاتنا»، وكرت «رحلة مونة» (3 خطوات بأسهم منقّطة بتنرسم). الصور مقصوصة من Figma (`public/images/about/`).
