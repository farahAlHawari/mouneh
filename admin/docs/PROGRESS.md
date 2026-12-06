# PROGRESS.md — سجل التنفيذ (Part B Dashboard)

> سجل تفصيلي لكل مهمة. لا تُحذف السجلات السابقة؛ يُضاف سجل جديد لكل مهمة.

---

### Task: ADM-00 — Project Inspection

- **Date:** 2026-11-27
- **Status:** Completed
- **Goal:** فهم المشروع الحالي قبل أي تعديل.

- **Implementation:**
  - فحص بنية المستودع: `admin/` (لوحة الإدارة، نطاق العمل) و`web/` (الموقع، قالب Vite فارغ، خارج النطاق).
  - مطابقة `package.json` مع `package-lock.json` (lockfileVersion 3) و`node_modules`: كلها متطابقة.
  - فحص Dashboard Block (dashboard-01) وLogin Block (login-01) و`components.json`.
  - فحص Router وTheme وRTL وإعدادات TypeScript/ESLint/Vite.
  - تشغيل Type Check وLint (دون Build لأنه يكتب في `dist/`).
  - فحص Git بالقراءة فقط.
  - التأكد من وجود `docs/concept.md` (أُضيف من Farah أثناء المهمة: `admin/docs/concept.md`، 1305 سطراً).

- **Findings:**
  - **Stack:** React 19.3، TypeScript 6.0، Vite 8.3 (port 5174)، Tailwind v4، shadcn 4.23 (style `radix-vega`، baseColor neutral، iconLibrary lucide)، radix-ui، `cn` (حزمة shadcn-ui بديلة لـ clsx + tailwind-merge، يعاد تصديرها من `@/lib/utils`).
  - **مثبتة مسبقاً:** react-router-dom 7.18، @tanstack/react-table 9.3، zod 4.6، axios 1.21، recharts، @dnd-kit، sonner، vaul، next-themes.
  - **غير مثبتة:** TanStack Query، React Hook Form، date-fns، MSW.
  - **shadcn ui (23):** avatar, badge, breadcrumb, button, card, chart, checkbox, drawer, dropdown-menu, field, input, label, select, separator, sheet, sidebar, skeleton, sonner, table, tabs, toggle, toggle-group, tooltip.
  - **Dashboard Block:** `src/app/dashboard/page.tsx` + `app-sidebar`, `nav-main`, `nav-documents`, `nav-secondary`, `nav-user`, `site-header`, `section-cards`, `chart-area-interactive`, `data-table` (TanStack Table v9 + dnd-kit). يعمل كما نزل، ويحتوي بيانات وهمية: `data.json` (68 سجلاً)، أرقام ثابتة في البطاقات، بيانات الرسم، "Acme Inc." ومستخدم "shadcn". الروابط كلها `#`.
  - **Login Block:** `src/app/login/page.tsx` + `login-form.tsx`. UI فقط بلا submit/state/validation، نصوص إنجليزية، يتضمن Google Login وSign up (خارج النطاق).
  - **Router:** `BrowserRouter` في `App.tsx`: `/login`، `/dashboard`، `*` → `/login`. لا Layout route ولا Guard.
  - **Theme:** ألوان shadcn الافتراضية (oklch neutral) + `.dark`. لا ألوان هوية. next-themes بلا Provider. `Toaster` غير مركّب. خط Inter (لا يدعم العربية).
  - **RTL:** غير مفعّل. `index.html` بـ `lang="en"` بلا `dir`. `components.json` بـ `"rtl": false`. ملفات `ui/` والبلوكات تستخدم خصائص فيزيائية (`pl/pr/left/right/ml`).
  - **Git:** branch `main`، commit-ان، remote `origin` على GitHub.

- **Files Created:** `admin/docs/PROGRESS.md`، `admin/CLAUDE.md`.
- **Files Modified:** `admin/IMPLEMENTATION_PLAN.md` (حالة ADM-00، القرارات، Progress Log).
- **Source code:** لم يُعدَّل أي ملف كود أو إعداد.

- **Architecture Decisions (موافقة Farah — 2026-11-27):**
  1. موقع التوثيق: `admin/docs/` (`concept.md`، `PROGRESS.md`) و`admin/CLAUDE.md`.
  2. اعتماد المكتبات المثبتة: React Router 7، TanStack Table 9، Zod 4، axios (أساس api-client). تأجيل TanStack Query وReact Hook Form وdate-fns.
  3. RTL: ضبط `"rtl": true` في `components.json` وإعادة إضافة مكونات `ui` عبر shadcn CLI بـ `--overwrite`، مع `dir="rtl" lang="ar"` في `index.html` — بعد التحقق من سلوكه في مستودع shadcn الرسمي (ضمن ADM-01).
  4. إبقاء `src/components/ui` مكانه (متوافق مع CLI)، وإنشاء `src/app/` و`src/shared/` و`src/features/` للباقي.
  5. بادئة المسارات `/admin/...`.
  6. Branch: `feature/dashboard-foundation` لمهام ADM-01 → ADM-06 (أُنشئ محلياً، بلا commit أو push).
  7. خط عربي: موافَق عليه مبدئياً؛ طريقة الإضافة (حزمة fontsource أم Google Fonts) تُحسم عند ADM-01.
  8. أخطاء Lint في ملفات shadcn المولّدة: تُحسم طريقة التعامل (ترك أم استثناء في ESLint) عند ADM-01.

- **API Contracts:** لا يوجد.
- **Business Rules:** لا يوجد.

- **Validation:**
  - Type Check (`npx tsc -p tsconfig.app.json --noEmit`): ✅ نجح بدون أخطاء.
  - Lint (`npx eslint .`): ❌ 8 أخطاء، كلها في ملفات مولّدة من shadcn:
    - `react-refresh/only-export-components`: `components/data-table.tsx`، `ui/badge.tsx`، `ui/button.tsx`، `ui/sidebar.tsx`، `ui/tabs.tsx`، `ui/toggle.tsx`.
    - `react-hooks/set-state-in-effect`: `hooks/use-mobile.ts`، `components/chart-area-interactive.tsx`.
  - Build: لم يُشغّل (يكتب في `dist/`).

- **Manual Testing:** لا يوجد (مهمة فحص).

- **Remaining Issues:**
  - إزالة البيانات الوهمية من Dashboard Block عند تكييفه (ADM-01).
  - حسم طريقة الخط العربي ومعالجة أخطاء Lint (ADM-01).
  - الأسئلة المفتوحة 5–20 في القسم 15 من الخطة ما زالت معلّقة.

- **Next Step:** ADM-01 — Dashboard Layout (بعد عرض خطة قصيرة وموافقة Farah).

---

### Task: ADM-00.1 — Arabic Font

- **Date:** 2026-11-27
- **Status:** Completed
- **Goal:** حسم الخط العربي (معلّق من ADM-00) واختيار الأفضل أداءً بتوجيه من Farah.
- **Implementation:**
  - تثبيت `@fontsource-variable/cairo@5.3.0` (خط Variable مستضاف ذاتياً، يغطي العربية واللاتينية).
  - إزالة `@fontsource-variable/inter` لأن Cairo يغطي اللاتينية أيضاً، فلا حاجة لخطين.
  - `src/index.css`: استبدال import الخط وقيمة `--font-sans` بـ `'Cairo Variable'`.
- **Files Modified:** `package.json`، `package-lock.json`، `src/index.css`.
- **Architecture Decisions:**
  - Self-hosted بدل Google Fonts: لا طلب لنطاق خارجي، لا اعتماد على الشبكة، يُخزَّن مع ملفات التطبيق.
  - ملف Variable واحد لكل الأوزان بدل ملف لكل وزن.
  - `unicode-range`: المتصفح ينزّل فقط ملف المجموعة المستخدمة (arabic ≈ 31 kB، latin ≈ 34 kB، latin-ext ≈ 17 kB بصيغة woff2).
- **Validation:** Type Check ✅، Build ✅ (ملفات Cairo فقط، ولا ملفات Inter)، Lint: نفس الأخطاء الثمانية السابقة (لم تتغير).
- **Manual Testing:** لم يُختبر بصرياً بعد؛ سيُراجع مع RTL في ADM-01.
- **Remaining Issues:** معالجة أخطاء Lint في ملفات shadcn (اقتراح: إعادة توليدها مع RTL ثم استثناء قاعدة `react-refresh/only-export-components` لمجلد `components/ui` فقط — يحتاج موافقة لأنه تعديل ESLint).
- **Next Step:** ADM-01 — Dashboard Layout.

---

### Task: ADM-01 — Dashboard Layout

- **Date:** 2026-11-27
- **Status:** Completed
- **Goal:** Layout موحّد عربي RTL مبني على Dashboard Block الحالي، بلا بيانات وهمية.

- **Implementation:**
  - **RTL (المسار الرسمي لـ shadcn):** `npx shadcn@latest migrate rtl` حوّل 14 ملفاً في `components/ui` إلى خصائص منطقية وضبط `"rtl": true` في `components.json`. أُضيف `direction` عبر CLI. الخطوة اليدوية الرسمية للـ Sidebar: `rtl:rotate-180` على أيقونة `SidebarTrigger` (باقي خطوات Sidebar كانت موجودة أصلاً في النسخة المولّدة).
  - `index.html`: `lang="ar" dir="rtl"` وعنوان عربي. `main.tsx`: `DirectionProvider dir="rtl"`.
  - **Layout:** `DashboardLayout` بنفس بنية dashboard-01 (`SidebarProvider` + `AppSidebar variant="inset" side="right" dir="rtl"` + `SiteHeader` + `Outlet`).
  - **Router:** انتقال إلى `createBrowserRouter` + `RouterProvider` (Data Router) لدعم `handle` و`useMatches`. المسارات: `/admin/login`، `/admin` (index → الرئيسية داخل الـ Layout)، `*` → `/admin`. لا Guards بعد (ADM-02/04).
  - **عنوان الصفحة:** كل Route يعلن `handle.title`، و`SiteHeader` يقرأ أعمق عنوان عبر `useMatches`.
  - **تكييف البلوك:** إزالة Acme والمستخدم الوهمي وعناصر nav التجريبية وQuick Create/Inbox. `NavMain` يعرض عناصر من `sidebar-config.ts` مع Active state عبر `matchPath` ويغلق الـ Sheet على الموبايل عند التنقل. NavUser غير معروض حتى ADM-04.
  - **الرئيسية:** `DashboardHomePage` بحالة فارغة حقيقية بالعربية.
  - إصلاح خصائص فيزيائية في `site-header` و`login-form` و`nav-user`.

- **Files Created:** `src/app/layouts/DashboardLayout.tsx`، `src/app/router/router.tsx`، `src/app/router/paths.ts`، `src/app/router/route-handle.ts`، `src/app/config/sidebar-config.ts`، `src/app/labels.ts`، `src/features/dashboard-home/pages/DashboardHomePage.tsx`، `src/features/dashboard-home/labels.ts`، `src/components/ui/direction.tsx` (CLI).
- **Files Modified:** `index.html`، `components.json`، `src/main.tsx`، `src/App.tsx`، `src/components/{app-sidebar,nav-main,site-header,login-form,nav-user}.tsx`، و14 ملفاً في `src/components/ui/` (عبر `migrate rtl`) + سطر يدوي في `ui/sidebar.tsx`.
- **Files Deleted:** `src/app/dashboard/page.tsx` (انتقلت بنيته إلى DashboardLayout)، `src/app/dashboard/data.json` (بيانات وهمية).
- **Kept (غير معروضة، مرجع لاحق):** `section-cards.tsx`، `chart-area-interactive.tsx`، `data-table.tsx` (ADM-03/ADM-30)، `nav-documents.tsx`، `nav-secondary.tsx`، `nav-user.tsx` (ADM-04). ما زالت تحتوي بيانات/نصوص تجريبية وخصائص فيزيائية وتُعالج عند استخدامها.

- **Architecture Decisions:**
  - Data Router (`createBrowserRouter`) بدل `BrowserRouter` كأساس دائم.
  - مسارات مركزية في `ROUTES`، وعناوين الصفحات عبر `handle` بدل تكرارها في الـ Header.
  - `sidebar-config.ts` أُنشئ بالحد الأدنى (`label/route/icon/end`)؛ الصلاحيات والمجموعات والتنقل الكامل في ADM-02.
  - الـ Sidebar على اليمين (`side="right"`) كما يوصي توثيق shadcn لـ RTL.
- **API Contracts:** لا يوجد.
- **Business Rules:** لا Mock Data.

- **Validation:**
  - Type Check ✅.
  - Build ✅.
  - Lint ❌ 9 أخطاء، كلها في ملفات مولّدة من shadcn/البلوك (الثمانية السابقة + `ui/direction.tsx` من نوع `only-export-components`). لا أخطاء في الملفات الجديدة.
- **Manual Testing (المتصفح المدمج):**
  - Desktop 1280×800: الـ Sidebar يمين، «الرئيسية» نشطة، العنوان في الـ Header، الخط Cairo، الطي يعمل ويخفي الـ Sidebar بلا Horizontal Overflow.
  - Mobile 375×812: الـ Sidebar يفتح كـ Sheet من اليمين بـ `dir="rtl"`، بلا Overflow.
  - `/whatever` → `/admin`، و`/admin/login` يعرض نموذج الدخول. لا أخطاء في Console.
  - لم يُختبر: Tablet بشكل منفصل، Dark mode، شريط الـ Rail (hover) في RTL.

- **Remaining Issues:**
  - Lint في ملفات shadcn المولّدة (اقتراح سابق: استثناء `react-refresh/only-export-components` لـ `components/ui` — يحتاج موافقة).
  - ألوان الهوية (Theme Tokens) لم تُطبّق بعد — ليست ضمن ADM-01؛ تحتاج تحديد المهمة المناسبة.
  - أُضيف `D:\mouneh\.claude\launch.json` (إعداد تشغيل المتصفح المدمج، خارج `admin/`، غير مُضاف لـ Git).
- **Next Step:** ADM-02 — Sidebar Configuration & Route Protection.

---

### Task: ADM-02 — Sidebar Configuration & Route Protection

- **Date:** 2026-11-27
- **Status:** Completed (Guards مبنية ومختبرة منطقياً، وتوصيلها بالمسارات مؤجل إلى ADM-04 بقرار Farah)
- **Goal:** Sidebar مركزي لـ Admin وSuper Admin، صلاحيات على مستوى القائمة والمسار، صفحة 403، وتحويل لتسجيل الدخول.

- **Decisions (Farah — 2026-11-27):**
  1. مفاتيح صلاحيات **مؤقتة** بأسماء الأقسام في ملف واحد (`permissions-config.ts`) حتى يصل Contract الـ Backend.
  2. الـ Guards تُبنى الآن وتُوصل بالمسارات في ADM-04 مع تسجيل الدخول الحقيقي (لا جلسة وهمية).
  3. روابط Part A بمسارات مقترحة و`owner: "A"`، وأي مسار بلا صفحة يعرض «قيد الإنشاء» من `app/`.
  4. إخفاء عناصر القائمة غير المسموحة + صفحة 403 في مكانها عند الوصول المباشر (لا Redirect). (يحسم س19 وس20.)

- **Implementation:**
  - `ROUTES`: كل مسارات Admin وSuper Admin تحت `/admin` (مسارات Part A معلّمة كمقترحة).
  - `sidebar-config.ts`: 17 عنصراً (11 Admin حسب concept §11 + 6 Super Admin حسب §12) بالحقول `label/route/icon/group/owner/visibility/requiredPermission`، ومجموعتان: «الأقسام» و«إدارة النظام».
  - `shared/types/access.ts`: `AccessContext { isSuperAdmin, permissions }` — ليس Schema نهائياً للمستخدم؛ ADM-04 يربطه بجلسة الـ Backend.
  - `shared/lib/permissions/access.ts`: `can`، `meetsRequirement`، `filterByAccess` (Super Admin = وصول كامل، null = لا وصول، عناصر `super_admin` لا تظهر لـ Admin).
  - `shared/lib/auth/access-context.ts` (قيمة افتراضية null، بلا Provider حتى ADM-04) + `shared/hooks/usePermission.ts` (`can`, `canAccess`, `useAccess`).
  - Guards: `RequireAuth` (تحويل إلى `/admin/login` مع `state.from`) و`RequirePermission` (يعرض `AccessDeniedPage`).
  - صفحات: `AccessDeniedPage` (403) و`UnderConstructionPage` (catch-all داخل الـ Layout).
  - `shared/components/empty-state/EmptyState.tsx` مكوّن عام، أعيد استخدامه في الرئيسية والصفحتين الجديدتين.
  - `AppSidebar`: مجموعات + تصفية بالصلاحيات. **مؤقت حتى ADM-04:** بدون جلسة تُعرض كل العناصر.
  - `SiteHeader`: عنوان احتياطي من تسمية عنصر القائمة المطابق.

- **Files Created:** `src/app/config/permissions-config.ts`، `src/app/pages/AccessDeniedPage.tsx`، `src/app/pages/UnderConstructionPage.tsx`، `src/app/router/guards/RequireAuth.tsx`، `src/app/router/guards/RequirePermission.tsx`، `src/shared/types/access.ts`، `src/shared/lib/permissions/access.ts`، `src/shared/lib/auth/access-context.ts`، `src/shared/hooks/usePermission.ts`، `src/shared/components/empty-state/EmptyState.tsx`.
- **Files Modified:** `src/app/router/paths.ts`، `src/app/router/router.tsx`، `src/app/config/sidebar-config.ts`، `src/app/labels.ts`، `src/components/app-sidebar.tsx`، `src/components/nav-main.tsx`، `src/components/site-header.tsx`، `src/features/dashboard-home/pages/DashboardHomePage.tsx`.
- **API Contracts:** لا يوجد. (يعتمد لاحقاً على Auth Contract وPermission Keys الرسمية.)
- **Business Rules:** Super Admin وصول كامل؛ Admin يرى المسموح فقط؛ إخفاء العنصر ليس حماية (Route Guard منفصل)؛ صلاحية `delivery_settings` منفصلة عن عرض قسم التوصيل.

- **Validation:** Type Check ✅، Build ✅، Lint: نفس الأخطاء التسعة السابقة في ملفات shadcn المولّدة، لا أخطاء جديدة.
- **Manual Testing:**
  - Desktop 1280×800: المجموعتان والعناصر الـ17 ظاهرة، `/admin/orders` يُفعّل «الطلبات» ويعرض عنوانها وصفحة «قيد الإنشاء». لا Overflow ولا أخطاء Console.
  - Mobile 375×812: `/admin/settings/payment` بعنوان «إعدادات الدفع» بلا Overflow.
  - منطق الصلاحيات (عبر استيراد الوحدات في متصفح التطوير، دون إدخال بيانات للتطبيق): null → لا عناصر؛ Admin بصلاحية `orders` → الرئيسية والطلبات فقط؛ Admin لا يصل لعناصر Super Admin؛ Super Admin → 17 عنصراً؛ `can` صحيحة في كل الحالات.
  - لم يُختبر بصرياً: صفحة 403 والتحويل لتسجيل الدخول (غير موصولين بالمسارات حتى ADM-04).

- **Remaining Issues:**
  - Permission Keys الرسمية (س7) ومسارات Part A تحتاج اتفاقاً.
  - توصيل `RequireAuth`/`RequirePermission` بالمسارات وإزالة فرع «كل العناصر بدون جلسة» في ADM-04.
- **Next Step:** ADM-03 — Shared UI Components.

---

### Task: ADM-03 — Shared UI Components

- **Date:** 2026-11-27
- **Status:** Completed
- **Goal:** مكونات عامة مشتركة بلا Business Logic للطلبات، بنصوص عربية.

- **Decisions (Farah — 2026-11-27):**
  1. حقل التاريخ: `<input type="date">` الأصلي بدل `calendar` (لا react-day-picker ولا date-fns).
  2. تطبيق ألوان الهوية كـ Theme Tokens في `index.css` ضمن هذه المهمة.
  3. حذف `data-table.tsx` القديم من البلوك وإزالة `@dnd-kit/*` (4 حزم).
  4. إيقاف `react-refresh/only-export-components` لمجلد `src/components/ui` فقط + إصلاح `use-mobile.ts`.

- **Implementation:**
  - **shadcn CLI:** `alert-dialog`، `textarea`، `switch`، `spinner`، `empty` (أُضيفت RTL تلقائياً لأن `"rtl": true`).
  - **Theme:** متغيرات `--brand-*` (الألوان الست، Hex فقط في `index.css`) مربوطة بـ tokens الـ shadcn (`primary` = Burgundy، `background` = Ivory، `sidebar`/`secondary`/`muted` = Cream، `foreground` = Dark Brown) + tokens جديدة `success` (Olive) و`warning` (Orange) و`info`. Dark mode: أضيفت له tokens الجديدة فقط، ولم تُطبّق الهوية عليه بعد.
  - **States:** `LoadingState` (Spinner)، `ErrorState` (رسالة + إعادة المحاولة)، `EmptyState` أعيد بناؤه على مكوّن shadcn `Empty` (+ `bordered`).
  - **StatusBadge:** `label` + `tone` (neutral/info/success/warning/danger). لا يعرف حالات أي Domain؛ كل Feature تربط حالاتها بالـ tone.
  - **ConfirmDialog:** controlled، سبب اختياري/إلزامي، Pending يمنع الإغلاق، يُغلق فقط بعد نجاح `onConfirm`، ويعرض الخطأ ويبقى مفتوحاً عند الفشل.
  - **Form fields:** `FormField` (label/required/description/error) + `TextField`، `NumberField`، `TextareaField`، `DateField`، `SelectField`، `SwitchField`. بلا مكتبة نماذج.
  - **DataTable (TanStack Table v9):** `DataTable`، `DataTableToolbar` (بحث + خانة فلاتر + إجراءات)، `DataTablePagination` (server-side: `page` من 1، `pageSize`، `total`)، `DataTableColumnHeader` (ترتيب يُبلَّغ للـ Backend، `manualSorting`)، `DataTableRowActions` (قائمة ⋮ بالإجراءات التي تمررها الـ Feature)، `data-table-features.ts` (`createDataTableColumnHelper<T>()`). ترتيب الحالات: تحميل → خطأ → فارغ → صفوف. التمرير الأفقي داخل الجدول فقط.
  - `shared/labels.ts`: النصوص العربية الافتراضية للمكونات المشتركة.
  - `use-mobile.ts`: أُعيدت كتابته بـ `useSyncExternalStore` (بلا setState داخل effect).

- **Files Created:** `src/shared/labels.ts`، `src/shared/components/{loading-state/LoadingState, error-state/ErrorState, status-badge/StatusBadge, confirm-dialog/ConfirmDialog}.tsx`، `src/shared/components/form-fields/{FormField, TextField, NumberField, TextareaField, DateField, SelectField, SwitchField}.tsx`، `src/shared/components/data-table/{DataTable, DataTableToolbar, DataTablePagination, DataTableColumnHeader, DataTableRowActions}.tsx` + `data-table-features.ts`، و`src/components/ui/{alert-dialog, textarea, switch, spinner, empty}.tsx` (CLI).
- **Files Modified:** `src/index.css`، `eslint.config.js`، `src/hooks/use-mobile.ts`، `src/shared/components/empty-state/EmptyState.tsx`، `package.json`، `package-lock.json`.
- **Files Deleted:** `src/components/data-table.tsx`.

- **API Contracts:** لا يوجد. (Pagination Contract — س9 — ما زال مفتوحاً؛ DataTable يدعم page/pageSize/total حالياً.)
- **Business Rules:** لا منطق طلبات في المكونات العامة؛ `ConfirmDialog` لا يفترض نجاح العملية.

- **Validation:** Type Check ✅، Build ✅، Lint: خطأ واحد متبقٍ في `chart-area-interactive.tsx` (غير معروض، يُعالج في ADM-30). لا أخطاء في ملفات المهمة.
- **Manual Testing (المتصفح المدمج):**
  - تم تركيب المكونات مؤقتاً في المتصفح عبر استيراد الوحدات من خادم التطوير (لا شيء أُضيف لكود التطبيق، وأُزيل بعد الاختبار). استُخدم صفّان مؤقتان داخل جلسة الاختبار فقط للتحقق من عرض الصفوف.
  - DataTable: حالات التحميل والخطأ (مع زر إعادة المحاولة) والفراغ ظاهرة؛ الضغط على رأس العمود يرسل `[{ id: "name", desc: false }]`؛ «الصفحة التالية» تنقل من 1 إلى 2 و«الصفحة 2 من 4» مع إجمالي 35.
  - ConfirmDialog: التأكيد بلا سبب يعرض «يجب إدخال السبب.»؛ عند فشل العملية تظهر رسالة الخطأ ويبقى الحوار مفتوحاً؛ «إلغاء» يغلقه.
  - StatusBadge بالدرجات الخمس، وحقول النماذج بالعربية وRTL. ألوان الهوية ظاهرة في الـ Sidebar والخلفية.
  - Mobile 375: الـ Sidebar يفتح كـ Sheet بعد تعديل `use-mobile`، بلا Overflow.
  - رسالة React «change in the order of Hooks» ظهرت مرة واحدة أثناء الـ HMR عند استبدال `use-mobile`، ولم تتكرر بعد إعادة تحميل الصفحة مرتين.
  - لم يُختبر: Dark mode، وTablet بشكل منفصل.

- **Remaining Issues:** هوية الوضع الداكن؛ Pagination Contract (س9)؛ خطأ Lint في `chart-area-interactive.tsx`.
- **Next Step:** ADM-04 — Dashboard Auth.

---

### Task: ADM-04 — Dashboard Auth

- **Date:** 2026-11-27
- **Status:** Completed (UI + Contract جاهزان؛ الربط الفعلي ينتظر Backend)
- **Goal:** Login Page، Auth Contract وService، `useAuth()`، Logout، Protected Routes، معالجة 401/403.

- **Decisions (اتخذتها ضمن القيود المتفق عليها، وموثّقة كـ PROPOSED):**
  - **جلسة Cookie (httpOnly) + `withCredentials`**، والواجهة لا تخزّن أي Token. لا Refresh Flow. تغيير هذا يمس `api-client.ts` فقط.
  - **المعرّف = البريد الإلكتروني** حتى يؤكد الـ Backend (قابل للتبديل في مكان واحد).
  - **Endpoints مقترحة:** `POST /admin/auth/login`، `GET /admin/auth/me`، `POST /admin/auth/logout` — في `auth.endpoints.ts` فقط.
  - **حالة التشغيل بلا Backend:** بدون `VITE_API_BASE_URL` تفشل كل الطلبات بـ `not_configured` وتظهر «الخدمة غير متصلة بعد» — **اللوحة مغلقة خلف تسجيل الدخول حتى يتوفر Backend** (نتيجة متوقعة لقرار ADM-02: لا جلسة وهمية).
  - `AuthProvider` في `app/providers/` (Composition Root) حتى لا يستورد `shared` أي Feature؛ `useAuth` في `shared/hooks` (Contract 3 مع Part A).

- **Implementation:**
  - **Shared API Client** (`shared/lib/api/`): `api-config.ts` (Base URL من البيئة، Timeout 15s)، `api-client.ts` (axios، `withCredentials`، `apiRequest<T>()`، معالج 401 عام، `skipAuthRedirect`)، `api-error.ts` (`ApiError` بأنواع: not_configured/network/timeout/unauthorized/forbidden/not_found/validation/conflict/server/unknown ورسائل عربية، ونقطة واحدة لقراءة رسالة الـ Backend).
  - `src/vite-env.d.ts` (نوع `VITE_API_BASE_URL`) و`.env.example`.
  - **Auth:** `shared/types/auth.ts` (`AuthSession`، `AuthUser`، `AdminRoleType`)، `shared/lib/auth/auth-context.ts`، `shared/hooks/useAuth.ts` (`user`، `isLoggedIn`، `requireLogin()`، `logout()` + `status`، `session`، `login()`، `sessionError`)، `features/auth/api/{auth.endpoints, auth.api}.ts`، `features/auth/validation/login.schema.ts` (Zod)، `features/auth/labels.ts`.
  - `app/providers/AuthProvider.tsx`: استعادة الجلسة عند التحميل، login/logout، تفريغ الجلسة عند 401، وتغذية `AccessReactContext` (`isSuperAdmin` من `role`).
  - `app/layouts/AppRoot.tsx`: جذر المسارات يركّب `AuthProvider`.
  - **Login:** `features/auth/pages/LoginPage.tsx` + تكييف `components/login-form.tsx` من بلوك login-01 (عربي، إظهار/إخفاء كلمة المرور، أخطاء الحقول، Loading، رسالة خطأ؛ أزيل Google وSign up وForgot password). بعد الدخول يعود إلى `state.from` أو `/admin`.
  - **Router:** `RequireAuth` يحيط بالـ Layout (Loading أثناء التحقق ثم Redirect)، وكل قسم من `sidebar-config` له `RequirePermission` بمتطلباته (403 في مكانها)، وعنوانه من `handle`.
  - **Sidebar:** حُذف الفرع المؤقت (عرض كل العناصر بلا جلسة)؛ التصفية بالصلاحيات دائماً. `NavUser` يعرض المستخدم الحقيقي (الاسم، البريد أو الدور) وزر «تسجيل الخروج» فقط.
  - API Contract: `docs/api-contracts/auth.md`.

- **Files Created:** `src/vite-env.d.ts`، `.env.example`، `src/shared/lib/api/{api-config, api-client, api-error}.ts`، `src/shared/types/auth.ts`، `src/shared/lib/auth/auth-context.ts`، `src/shared/hooks/useAuth.ts`، `src/features/auth/{labels.ts, api/auth.endpoints.ts, api/auth.api.ts, validation/login.schema.ts, pages/LoginPage.tsx}`، `src/app/providers/AuthProvider.tsx`، `src/app/layouts/AppRoot.tsx`، `docs/api-contracts/auth.md`.
- **Files Modified:** `src/app/router/router.tsx`، `src/app/router/guards/{RequireAuth, RequirePermission}.tsx`، `src/components/{app-sidebar, nav-user, login-form}.tsx`، `src/shared/labels.ts`، `src/shared/lib/auth/access-context.ts`، `src/shared/hooks/usePermission.ts` (تعليقات).
- **Files Deleted:** `src/app/login/page.tsx` (استُبدل بـ `features/auth/pages/LoginPage.tsx`).

- **API Contracts:** Auth (PROPOSED) — `docs/api-contracts/auth.md`.
- **Business Rules:** الـ Backend مرجع المصادقة والصلاحيات؛ 401 يُنهي الجلسة؛ 403 = Access Denied؛ لا Refresh Flow؛ لا تسجيل عملاء في اللوحة.

- **Validation:** Type Check ✅، Build ✅ (تحذير حجم Chunk > 500 kB — ليس خطأ، يُعالج لاحقاً بتقسيم الكود عند الحاجة)، Lint: نفس الخطأ الوحيد في `chart-area-interactive.tsx`.
- **Manual Testing (بلا Backend):**
  - `/admin/orders` → `/admin/login` مع حفظ `state.from = /admin/orders`، ورسالة «الخدمة غير متصلة بعد».
  - Validation: إرسال فارغ → «أدخل البريد الإلكتروني.» و«أدخل كلمة المرور.»؛ بريد خاطئ → «صيغة البريد الإلكتروني غير صحيحة.»؛ بريد صالح → رسالة الخدمة غير متصلة.
  - زر إظهار/إخفاء كلمة المرور يعمل؛ أُصلح موضع الحشوة ليطابق موقع الزر في RTL مع حقل `dir="ltr"`.
  - `toApiError` (عبر استيراد الوحدة في المتصفح): Network، Timeout، 401، 403، 404، 422 (مع رسالة الخادم)، 500 — كلها صحيحة.
  - **لم يُختبر (يحتاج Backend):** دخول ناجح، استعادة الجلسة، Logout، 401 أثناء الاستخدام، عرض NavUser، وتصفية الـ Sidebar بجلسة حقيقية.

- **Remaining Issues:** تأكيد Auth Contract مع الـ Backend (المعرّف، Cookie/Token، شكل الخطأ، مفاتيح الصلاحيات).
- **Next Step:** ADM-05 — Types & API Contracts.

---

### Task: ADM-05 — Types & API Contracts

- **Date:** 2026-11-27
- **Status:** Completed (كل العقود PROPOSED وتنتظر تأكيد الـ Backend وPart A)
- **Goal:** Types وAPI Contracts للطلبات والتوصيل والشحن والمدراء والأدوار والصلاحيات والمستخدم والعنوان والـ Pagination، دون Mock ودون اختراع حقول مالية.

- **Decisions (ضمن القيود المتفق عليها):**
  - الحقول من concept.md §16 وIMPLEMENTATION_PLAN §8.2 فقط؛ أي حقل ضروري غير مؤكد معلّم `PROVISIONAL`، وأي نقطة مفتوحة `PENDING` مع رقم السؤال في §15.
  - **الحقول المالية غير معرّفة عمداً** (أسعار البنود، الإجماليات، رسوم الطلب) حتى الاتفاق مع الـ Backend وPart A (Contract 4). رسوم المناطق والبلدان (`fee`) معرّفة لأنها في concept §16، بنوع `MoneyAmount` وصيغتها معلّقة.
  - Pagination مؤقتاً `page/limit` (+ `meta.total`) متوافقاً مع DataTable (س9 ما زال مفتوحاً).
  - مسارات الـ Endpoints موثّقة في `docs/api-contracts/` فقط؛ لا Services في الكود قبل تأكيدها (تُبنى في ADM-10/12/20/31/32). استثناء: Auth (ADM-04).
  - أيام وفترات التوصيل والإجازات غير مُعرّفة (س12)؛ شركة الشحن بالحد الأدنى (س13).
  - Types كل Feature داخلها؛ المشترك في `shared/types`. `User` = `AuthUser`، و`Address` الخاص بـ B = `DeliveryAddress` في orders.

- **Implementation:**
  - `shared/types/common.ts` (`ID`، `ISODate`، `ISODateTime`، `MoneyAmount`)، `shared/types/pagination.ts`، `shared/types/api-response.ts` (`ApiErrorBody`، `ApiEnvelope`، `ApiAck`).
  - `features/orders/types/order.types.ts`: `ORDER_TYPES`/`OrderType`، `ORDER_STATUSES`/`OrderStatus` (11)، `PAYMENT_STATUSES`/`PaymentStatus`، `ORDER_ACTIONS`، `Order`، `DeliveryAddress`، `OrderShippingInfo`، `OrderEventInfo`، `OrderGiftInfo`، `OrderItem` (بلا أسعار)، `OrderGrandmaInfo`، `OrderCustomerInfo`، `OrderDetails`.
  - `features/orders/types/order-api.types.ts`: `OrdersQuery` (كل فلاتر §8.4 + `customer_id` لـ Contract 5 + ترتيب)، `Approve/Reject/UpdateStatus/Cancel/ShipOrderRequest`، `OrderMutationResponse`.
  - `features/delivery-shipping/types/delivery-shipping.types.ts`: `DeliveryZone`، `ShippingCountry`، `ShippingCompany` + Inputs وQueries و`SetActiveRequest`.
  - `features/super-admin/admins/types/admin.types.ts`: `Admin` (`status: active|disabled`)، Queries وRequests.
  - `features/super-admin/roles-permissions/types/role.types.ts`: `Permission` (catalog من الـ Backend)، `Role`، `RoleInput`.
  - Docs: `docs/api-contracts/README.md` (Conventions، Pagination، Errors، جدول Contracts مع Part A)، `orders.md` (النموذج، مسارات الحالات، Endpoints، الفلاتر، العروض المفلترة)، `delivery-shipping.md`، `super-admin.md`.

- **Files Created:** `src/shared/types/{common, pagination, api-response}.ts`، `src/features/orders/types/{order.types, order-api.types}.ts`، `src/features/delivery-shipping/types/delivery-shipping.types.ts`، `src/features/super-admin/admins/types/admin.types.ts`، `src/features/super-admin/roles-permissions/types/role.types.ts`، `docs/api-contracts/{README, orders, delivery-shipping, super-admin}.md`.
- **Files Modified:** لا يوجد في الكود.

- **API Contracts:** Orders، Delivery & Shipping، Super Admin (Admins/Roles/Permissions)، Conventions/Pagination/Errors — كلها PROPOSED.
- **Business Rules (في الأنواع والعقود):** الأبعاد الثلاثة مستقلة؛ لا نوع gift/scheduled؛ `status` ≠ `payment_status`؛ Rejected من Pending فقط بسبب إلزامي؛ تأكيد الدفع وانتهاء المهلة من الـ Backend فقط؛ `can_cancel` و`prepare_start_date` و`payment_deadline` من الـ Backend؛ Ship يتطلب شركة ورقم تتبع.

- **Validation:** Type Check ✅، Build ✅، Lint: نفس الخطأ الوحيد السابق. لا Mock/MSW (فحص نصي: الكلمات موجودة فقط في تعليقات «No mock data»).
- **Manual Testing:** لا يوجد (Types وتوثيق فقط).

- **Remaining Issues:**
  - تأكيد العقود مع الـ Backend: س5، س6، س7، س8، س9، س10، س11، س12، س13.
  - **Part A لم تُبلَّغ بعد بعقد Order (Contract 4)** — يحتاج تواصل Farah/الفريق؛ الحقول المالية معلّقة على هذا الاتفاق.
- **Next Step:** ADM-06 — Router Integration.

---

### Task: ADM-06 — Router Integration

- **Date:** 2026-11-27
- **Status:** Completed
- **Goal:** تسجيل مسارات Part B، وتثبيت نقطة تكامل Part A في الـ Router دون إعادة كتابته.
- **Note:** طُلب «ADM-06 وADM-07 وADM-08»، لكن **ADM-07 وADM-08 غير موجودتين في IMPLEMENTATION_PLAN.md** (Stage 0 ينتهي بـ ADM-06 ثم Checkpoint 0، وStage 1 يبدأ بـ ADM-10). نُفّذت ADM-06 ومراجعة Checkpoint 0 فقط.

- **Implementation:**
  - `paths.ts`: مسارات جديدة لـ B — `orderDetails` (`/admin/orders/:orderId`)، العروض المفلترة `/admin/orders/scheduled|shipping|gifts`، وتبويبا التوصيل `/admin/delivery-shipping/local|international` + `orderDetailsPath(id)` و`customerOrdersPath(customerId)` (Contract 5).
  - `route-helpers.tsx`: `sectionRoute(item, children)` (Guard + عنوان من عنصر الـ Sidebar)، `pendingRoute(path, title)`، `underConstructionIndex`.
  - `routes/part-b-routes.tsx`: أقسام B (الطلبات + التفاصيل + 3 عروض مفلترة، المناسبات، التوصيل والشحن + تبويبان، صفحات Super Admin الست). الصفحات الفعلية تستبدل الـ placeholders في مهامها.
  - `routes/part-a-routes.tsx`: **نقطة التكامل مع A (Contract 8)** — ملف تملكه A، يسجّل أقسامها السبعة بـ `sectionRoute` مع مثال لإضافة صفحاتها؛ B لا تعدّل مدخلاته بعد إنشائه.
  - `router.tsx`: يركّب `partBRoutes` و`partARoutes` بدل توليد الأقسام داخله.
  - `sidebar-config.ts`: `getSidebarItem(route)` (يرمي خطأ إذا غاب العنصر، لكشف أي انحراف بين الـ Router والـ Sidebar).
  - `app/labels.ts`: عناوين المسارات الفرعية.
  - عناصر Sidebar الخاصة بـ B كانت مكتملة منذ ADM-02؛ العروض المفلترة تُفتح من صفحة الطلبات (ADM-22) لا من الـ Sidebar.

- **Files Created:** `src/app/router/route-helpers.tsx`، `src/app/router/routes/part-b-routes.tsx`، `src/app/router/routes/part-a-routes.tsx`.
- **Files Modified:** `src/app/router/router.tsx`، `src/app/router/paths.ts`، `src/app/config/sidebar-config.ts`، `src/app/labels.ts`.
- **API Contracts:** لا يوجد. (Contract 5: `customerOrdersPath`؛ Contract 8: `part-a-routes.tsx`.)
- **Business Rules:** كل قسم محمي بصلاحيته؛ العروض المفلترة وتفاصيل الطلب ترث صلاحية الطلبات.

- **Validation:** Type Check ✅، Build ✅، Lint: نفس الخطأ الوحيد السابق.
- **Manual Testing:** مطابقة المسارات عبر `matchRoutes` على شجرة الـ Router في المتصفح (التطبيق نفسه يحوّل للدخول بلا Backend):
  - `/admin/orders/scheduled|shipping|gifts` → «الطلبات > …» ومحمية.
  - `/admin/orders/A-1001` → «الطلبات > تفاصيل الطلب» و`orderId = A-1001`.
  - `/admin/delivery-shipping/local|international` → العنوان الصحيح ومحمية.
  - `/admin/products` و`/admin/settings/payment` → محمية بعنوانها.
  - `/admin/nope` → قيد الإنشاء؛ `/elsewhere` → Redirect.
  - كل عناصر الـ Sidebar الـ17 لها مسار. `customerOrdersPath("c 7")` → `/admin/orders?customer=c%207`.

- **Checkpoint 0 — المراجعة:**
  - ✅ Layout جاهز (ADM-01).
  - ✅ Auth جاهز من ناحية Contract وUI (ADM-04، العقد PROPOSED).
  - ✅ Sidebar Configuration جاهز (ADM-02).
  - ✅ Route Protection جاهز وموصول (ADM-04/06).
  - ✅ Shared Components جاهزة (ADM-03).
  - ⚠️ Order Types: معرّفة (ADM-05) لكن **غير معتمدة** من الـ Backend، والحقول المالية معلّقة.
  - ✅ API Contracts موثقة (`docs/api-contracts/`، PROPOSED).
  - ✅ لا توجد Mock Data.
  - ❌ **A لم تُبلَّغ بعقد Order** — خارج الكود، يحتاج Farah/الفريق.
  - **النتيجة:** Checkpoint 0 مكتمل تقنياً، ومعلّق على بندين خارجيين (اعتماد العقود من الـ Backend وإبلاغ A).

- **Remaining Issues:** البندان أعلاه؛ تأكيد مسارات Part A معها.
- **Next Step:** ADM-10 — Unified Orders Table (Stage 1).

---

### Task: Brand Logo (طلب مباشر من Farah)

- **Date:** 2026-11-28
- **Status:** Completed
- **Goal:** استبدال أيقونة العلامة المؤقتة (CookingPot) بشعار المنصة الرسمي.
- **Implementation:**
  - الشعار وُضع في `dist/logo.svg`، و`dist/` يُمسح مع كل Build ومستثنى من Git، فنُسخ إلى `src/assets/brand/logo.svg` (يُضمَّن في الـ Bundle).
  - تعديل وحيد على الملف: `viewBox` من `0 0 160 160` إلى `33 61 94 45` لقصّ الفراغ حول الرسم. الألوان والرسم كما هي.
  - مكوّن `src/app/components/BrandLogo.tsx` (`sm` للـ Sidebar، `lg` للدخول). الشعار بنص Cream ورسم Burgundy، لذلك يُعرض على خلفية داكنة (token `foreground` = Dark Brown) ليكون مقروءاً على الخلفيات الفاتحة.
  - استُبدلت الأيقونة في `AppSidebar` و`LoginPage`.
- **Files Created:** `src/assets/brand/logo.svg`، `src/app/components/BrandLogo.tsx`.
- **Files Modified:** `src/components/app-sidebar.tsx`، `src/features/auth/pages/LoginPage.tsx`.
- **Validation:** Type Check ✅، Build ✅، Lint: نفس الخطأ الوحيد السابق.
- **Manual Testing:** صفحة الدخول تعرض الشعار بوضوح. الـ Sidebar لم يُعرض بصرياً (يحتاج جلسة دخول حقيقية)، ويستخدم نفس المكوّن.
- **Remaining Issues:** `favicon.svg` ما زال أيقونة Vite الافتراضية (لم يُطلب تغييره).

---

### Task: Dev Preview Mode (طلب مباشر من Farah)

- **Date:** 2026-11-28
- **Status:** Completed
- **Goal:** تمكين Farah من الدخول للوحة واستكشافها قبل توفر الـ Backend.
- **Decision (Farah — 2026-11-28):** **استثناء معتمد من قاعدة No Mock** يقتصر على *جلسة الدخول* في وضع التطوير فقط. لا بيانات Domain وهمية (طلبات، مدراء…): الصفحات تبقى تستدعي الـ API الحقيقي وتعرض حالاتها الحقيقية.
- **Implementation:**
  - `src/app/providers/dev-preview-session.ts`: يعيد جلسة معاينة فقط إذا `import.meta.env.DEV` **و** `VITE_DEV_PREVIEW_ROLE` مضبوط (`super_admin` أو `admin`)، مع `VITE_DEV_PREVIEW_PERMISSIONS` (مفاتيح مفصولة بفواصل) للـ admin.
  - `AuthProvider`: يبدأ بجلسة المعاينة إن وُجدت ويتخطى استعادة الجلسة؛ الخروج لا يستدعي الـ API؛ الدخول بعد الخروج يعيد جلسة المعاينة. `useAuth()` يوفر `isDevPreview`.
  - `src/app/components/DevPreviewBanner.tsx`: شريط تحذير ظاهر دائماً أثناء المعاينة (داخل `DashboardLayout`).
  - `.env.example` يوثّق المتغيرين (فارغين = معطّل). `.env.local` (مستثنى من Git) أُنشئ محلياً بـ `VITE_DEV_PREVIEW_ROLE=super_admin`.
- **Files Created:** `src/app/providers/dev-preview-session.ts`، `src/app/components/DevPreviewBanner.tsx`، `.env.local` (محلي فقط).
- **Files Modified:** `src/app/providers/AuthProvider.tsx`، `src/shared/lib/auth/auth-context.ts`، `src/app/layouts/DashboardLayout.tsx`، `src/app/labels.ts`، `src/vite-env.d.ts`، `.env.example`.
- **Validation:** Type Check ✅، Build ✅، Lint: نفس الخطأ الوحيد السابق. **لا أثر لكود جلسة المعاينة في ملفات الـ Build** (بحث نصي عن `dev-preview` و`VITE_DEV_PREVIEW` واسم المستخدم التجريبي = 0).
- **Manual Testing:**
  - Super Admin: دخول مباشر إلى `/admin`، الشريط ظاهر، الشعار في الـ Sidebar، 17 عنصراً، قائمة المستخدم تفتح لليسار في RTL، «تسجيل الخروج» يحوّل إلى `/admin/login`.
  - Admin بصلاحيات `orders,events`: الـ Sidebar يعرض الرئيسية والطلبات والمناسبات فقط؛ `/admin/settings/payment` تعرض صفحة 403 «لا تملك صلاحية الوصول» — أول اختبار بصري لصفحة 403.
  - لم يُختبر: الدخول مجدداً من صفحة الدخول بعد الخروج في وضع المعاينة.
- **Remaining Issues:** عند توفر الـ Backend: تفريغ `VITE_DEV_PREVIEW_ROLE` في `.env.local` وضبط `VITE_API_BASE_URL`.

---

### Task: ADM-10 — Unified Orders Table

- **Date:** 2026-11-28
- **Status:** Completed (جاهز للربط؛ يعرض حالة «الخدمة غير متصلة» حتى يتوفر Backend)
- **Goal:** جدول موحد لكل الطلبات مع بحث وفلاتر مجتمعة وترتيب وترقيم من الخادم ومؤشرات النوع والجدولة والهدية وفلتر العميل (Contract 5).

- **Decisions (ضمن القيود):**
  - **حالة الجدول في الـ URL** (`q, customer, type, status, payment, scheduled, gift, from, to, sort, dir, page, limit`) لتبقى بعد التحديث وتُشارك، وتدعم `/admin/orders?customer=ID`. القيم غير الصالحة تُتجاهل.
  - **لا مكتبة بيانات:** `useApiQuery` بسيط (Loading/Error/Refetch + إلغاء الطلب القديم بـ AbortSignal)، لأن TanStack Query غير معتمد.
  - **عمود الإجمالي محذوف** حتى الاتفاق على الحقول المالية (Contract 4).
  - **فلتر الجدة مؤجل:** قائمة الجدّات ملك A وتحتاج Endpoint متفقاً عليه.
  - أُضيف للـ Order حقلان PROVISIONAL للعرض: `customer_name` و`grandma_name` (عمودا العميل والجدة في §8.4) — وُثّقا في `orders.md`. **تغيير في عقد Order يجب إبلاغ A به.**
  - التواريخ: `Intl` بالعربية مع أرقام لاتينية (`ar-u-nu-latn`)، بلا مكتبة.
  - حجم الصفحة الافتراضي 20 (10/20/50).

- **Implementation:**
  - Shared: `hooks/useApiQuery.ts`، `hooks/useDebouncedValue.ts`، `lib/format/date.ts`، `components/data-table/DataTableFilterSelect.tsx`؛ `api-client.ts` يمرّر إلغاء الطلب (`isCancel`) دون تحويله لخطأ.
  - **DataTable (تحسين):** حالات التحميل/الخطأ/الفراغ تُعرض الآن **خارج** الجدول القابل للتمرير، لأنها كانت تُقص على الموبايل داخل خلية بعرض الجدول.
  - `DataTableColumnHeader`: أصبح عاماً على نوع القيمة (`TValue`).
  - Orders: `api/orders.endpoints.ts` (PROPOSED)، `api/orders.api.ts` (`list`, `details`)، `hooks/useOrders.ts`، `hooks/useOrdersQueryParams.ts`، `labels.ts` (أنواع، حالات، حالات دفع، نصوص الجدول والفلاتر والتفاصيل)، `components/OrderStatusBadges.tsx` (ربط الحالات بدرجات StatusBadge)، `components/OrderTypeIndicators.tsx` (نوع/مجدول/هدية)، `components/OrdersFilters.tsx`، `pages/OrdersPage.tsx`.
  - الأعمدة: رقم الطلب (رابط للتفاصيل)، العميل، الجدة، النوع، مجدول، هدية، تاريخ الطلب ↕، موعد التسليم ↕، حالة الدفع، حالة الطلب، الإجراءات (عرض التفاصيل).
  - `part-b-routes.tsx`: `/admin/orders` → `OrdersPage`.

- **Files Created:** `src/shared/hooks/{useApiQuery, useDebouncedValue}.ts`، `src/shared/lib/format/date.ts`، `src/shared/components/data-table/DataTableFilterSelect.tsx`، `src/features/orders/{labels.ts, api/orders.endpoints.ts, api/orders.api.ts, hooks/useOrders.ts, hooks/useOrdersQueryParams.ts, components/OrderStatusBadges.tsx, components/OrderTypeIndicators.tsx, components/OrdersFilters.tsx, pages/OrdersPage.tsx}`.
- **Files Modified:** `src/shared/lib/api/api-client.ts`، `src/shared/components/data-table/{DataTable, DataTableColumnHeader}.tsx`، `src/features/orders/types/order.types.ts`، `src/app/router/routes/part-b-routes.tsx`، `docs/api-contracts/orders.md`.
- **API Contracts:** Orders list/details (PROPOSED) + حقلا العرض الجديدان + شكل URL الواجهة.
- **Business Rules:** `status` و`payment_status` منفصلان؛ النوع والجدولة والهدية أبعاد مستقلة؛ لا فلترة/ترتيب/ترقيم محلي؛ لا حساب أسعار.

- **Validation:** Type Check ✅، Build ✅، Lint: نفس الخطأ الوحيد السابق.
- **Manual Testing (وضع المعاينة، بلا Backend):**
  - `/admin/orders?customer=c-7&type=shipping&status=bogus&page=3` → شارة «طلبات عميل محدد»، فلتر النوع «شحن خارجي»، `status=bogus` متجاهل، والجدول يعرض «تعذّر تحميل البيانات — الخدمة غير متصلة بعد» مع إعادة المحاولة.
  - البحث «1001» يُكتب في الـ URL بعد التأخير ويعيد الصفحة إلى 1؛ اختيار حالة دفع يضيف `payment=paid`؛ «مسح الفلاتر» يفرّغ الـ URL وحقل البحث.
  - Mobile 375: لا Overflow للصفحة، والجدول يتمرر أفقياً داخله، ورسالة الحالة مقروءة بعد الإصلاح.
  - لم يُختبر (يحتاج Backend): عرض صفوف حقيقية، الترتيب والترقيم مع ردود فعلية.

- **Remaining Issues:** فلتر الجدة (Endpoint من A)؛ عمود الإجمالي (Contract 4)؛ تأكيد مسارات الطلبات (س10)؛ إبلاغ A بإضافة `customer_name`/`grandma_name`.
- **Next Step:** ADM-11 — Order Details.

---

### Task: ADM-11 — Order Details

- **Date:** 2026-11-28
- **Status:** Completed (جاهز للربط)
- **Goal:** صفحة تفاصيل الطلب بالأقسام المناسبة فقط لنوع الطلب وخصائصه.

- **Implementation:**
  - `hooks/useOrderDetails.ts`، `components/OrderSection.tsx` (بطاقة بعنوان وأيقونة)، `pages/OrderDetailsPage.tsx`، و`shared/components/description-list/DescriptionList.tsx` (صفوف تسمية/قيمة متجاوبة).
  - الأقسام: معلومات عامة، العميل، الجدة (معلومات تشغيلية للإدارة فقط)، المنتجات (المنتج والكمية — بلا أسعار حتى Contract 4)، ثم حسب الطلب: التوصيل المحلي (عادي/مجدول)، الشحن (shipping)، الجدولة (`is_scheduled`)، المناسبة (event)، الهدية (`is_gift`؛ عنوان المستلم مخفي في الشحن لأنه مستلم الشحن نفسه)، الدفع (الحالة، المهلة، رابط الدفع، قابلية الإلغاء)، وسبب الرفض/الإلغاء عند وجوده.
  - حالات: تحميل، 404 → «الطلب غير موجود»، خطأ مع إعادة المحاولة. زر «العودة إلى الطلبات».
  - الأرقام والهواتف داخل `dir="ltr"`.
  - `OrderDetailsContent` مُصدَّر لإعادة الاستخدام في ملخص الجدة/الطباعة (ADM-21).
  - `part-b-routes.tsx`: `/admin/orders/:orderId` → `OrderDetailsPage` (عنوان «تفاصيل الطلب»).
  - **غير مشمول (حسب الخطة):** الإجراءات (ADM-20)، ملخص الجدة (ADM-21)، مدة التحضير (غير موجودة في عقد Order بعد).

- **Files Created:** `src/features/orders/{hooks/useOrderDetails.ts, components/OrderSection.tsx, pages/OrderDetailsPage.tsx}`، `src/shared/components/description-list/DescriptionList.tsx`.
- **Files Modified:** `src/app/router/routes/part-b-routes.tsx`.
- **Validation:** Type Check ✅، Build ✅، Lint: نفس الخطأ الوحيد السابق.
- **Manual Testing:**
  - `/admin/orders/A-1001` (بلا Backend): العنوان «تفاصيل الطلب»، «الطلبات» نشطة في الـ Sidebar، رسالة الخدمة غير متصلة مع إعادة المحاولة وزر العودة.
  - **عرض الأقسام** (تركيب مؤقت في المتصفح بكائنات اختبار داخل جلسة الاختبار فقط، لا شيء في الكود، وأُزيل بعدها):
    - عادي + مجدول + هدية → عامة، العميل، الجدة، المنتجات، التوصيل، الجدولة، الهدية، الدفع.
    - شحن → عامة، العميل، الجدة، المنتجات، الشحن، الدفع.
    - مناسبة مرفوضة → عامة، العميل، الجدة، المنتجات، المناسبة، الدفع، سبب الرفض.
  - Mobile 375: لا Overflow.
- **Remaining Issues:** الحقول المالية (Contract 4)؛ مدة التحضير في العقد؛ تأكيد شكل `OrderDetails` مع الـ Backend.
- **Next Step:** ADM-12 — Delivery & Shipping Foundation.

---

### Task: ADM-12 — Delivery & Shipping Foundation

- **Date:** 2026-11-28
- **Status:** Completed (جاهز للربط)
- **Note:** طُلب «ADM-12 وADM-13 وADM-14»، لكن **ADM-13 وADM-14 غير موجودتين في IMPLEMENTATION_PLAN.md** (Stage 1 = ADM-10/11/12 ثم Checkpoint 1؛ Stage 2 يبدأ بـ ADM-20). نُفّذت ADM-12 ومراجعة Checkpoint 1.
- **Goal:** قسم «التوصيل والشحن» بتبويبين، وإدارة مناطق الخدمة وبلدان وشركات الشحن، وخدمات الـ API لها.

- **Decisions (ضمن القيود):**
  - **صلاحيتان منفصلتان (plan §10.7، concept §11.9):** عرض القسم بصلاحية `delivery_shipping`، وأزرار الإضافة/التعديل/التفعيل فقط بصلاحية `delivery_settings` (وإلا تظهر القوائم للقراءة مع تنبيه). الـ Backend يتحقق أيضاً.
  - **لا طلبات توصيل منفصلة:** بطاقة في كل تبويب تفتح جدول الطلبات الموحد مفلتراً (`?type=regular` / `?type=shipping`). العروض المفلترة الكاملة في ADM-22.
  - **أيام وفترات التوصيل والإجازات:** بطاقة «بانتظار الاتفاق على العقد» (س12) دون Schema مخترعة.
  - **مكوّن واحد للقوائم الثلاث** (`ManagedListSection` + `EntityFormDialog`) عبر Adapters، بدل تكرار نفس المنطق ثلاث مرات.
  - التفعيل/التعطيل عبر `ConfirmDialog`؛ كل عملية ناجحة تعيد تحميل القائمة (لا تحديث تفاؤلي).
  - الرسوم تُعرض كرقم بلا رمز عملة حتى توفر إعداد العملة (ADM-33).
  - أُضيف `dialog` من shadcn عبر CLI.

- **Implementation:**
  - API: `api/delivery-shipping.endpoints.ts` (PROPOSED)، `api/delivery.api.ts` (مناطق)، `api/shipping.api.ts` (بلدان + شركات)، `api/managed-entities.ts` (Adapters ثابتة).
  - `types/managed-entity.types.ts`، `hooks/useManagedList.ts` (ترقيم من الخادم، 10 لكل صفحة)، `validation/managed-entity.schema.ts` (Zod: الاسم مطلوب ≤100، الرسوم رقم ≥ 0)، `labels.ts`.
  - `components/ManagedListSection.tsx` (جدول + إضافة + تعديل + تفعيل/تعطيل)، `components/EntityFormDialog.tsx` (نموذج يُعاد تهيئته لكل عنصر، يُغلق بعد نجاح الـ Backend فقط ويعرض الخطأ).
  - `pages/DeliveryShippingPage.tsx`: Tabs مرتبطة بالمسار — **التوصيل المحلي** (رابط الطلبات المحلية، مناطق الخدمة، بطاقة الأيام والفترات المعلّقة)، **الشحن الخارجي** (رابط طلبات الشحن، بلدان الشحن، شركات الشحن).
  - Shared: `lib/format/number.ts` (`formatAmount`).
  - Routes: `/admin/delivery-shipping` → تحويل إلى `/local`؛ `/local` و`/international` → `DeliveryShippingPage`.
  - Contract: إضافة Endpoint تفعيل شركة الشحن ومراجع الكود في `delivery-shipping.md`.

- **Files Created:** `src/components/ui/dialog.tsx` (CLI)، `src/shared/lib/format/number.ts`، `src/features/delivery-shipping/{labels.ts, api/delivery-shipping.endpoints.ts, api/delivery.api.ts, api/shipping.api.ts, api/managed-entities.ts, types/managed-entity.types.ts, hooks/useManagedList.ts, validation/managed-entity.schema.ts, components/ManagedListSection.tsx, components/EntityFormDialog.tsx, pages/DeliveryShippingPage.tsx}`.
- **Files Modified:** `src/app/router/routes/part-b-routes.tsx`، `docs/api-contracts/delivery-shipping.md`.
- **API Contracts:** Delivery zones / Shipping countries / Shipping companies (PROPOSED) + `PATCH /admin/shipping-companies/:id/active`.
- **Business Rules:** صلاحية إعدادات منفصلة عن عرض الطلبات؛ لا حالات توصيل مستقلة؛ لا دور سائق؛ الرسوم من الـ Backend.

- **Validation:** Type Check ✅، Build ✅، Lint: نفس الخطأ الوحيد السابق.
- **Manual Testing (وضع المعاينة، بلا Backend):**
  - `/admin/delivery-shipping` → `/local` بعنوان «التوصيل المحلي»؛ التبويب الثاني ينقل إلى `/international` بعنوان «الشحن الخارجي».
  - Super Admin: بطاقات (طلبات التوصيل المحلي، مناطق الخدمة، أيام وفترات التوصيل) و(طلبات الشحن، بلدان الشحن، شركات الشحن) مع أزرار الإضافة.
  - نموذج المنطقة: فارغ → «أدخل الاسم.» و«أدخل الرسوم.»؛ رسوم ‎-5 → «الرسوم يجب أن تكون رقماً يساوي صفراً أو أكثر.»؛ قيم صحيحة → رسالة «الخدمة غير متصلة بعد» ويبقى النموذج مفتوحاً.
  - Admin بصلاحيات `orders,delivery_shipping` (بلا `delivery_settings`): لا أزرار إضافة، وتنبيه القراءة فقط ظاهر في القائمتين.
  - Mobile 375: لا Overflow. لا أخطاء Console.
  - لم يُختبر (يحتاج Backend): عرض صفوف حقيقية، التعديل والتفعيل الفعلي، الترقيم.

- **Checkpoint 1 — المراجعة:**
  - ✅ Orders Table جاهز للربط (ADM-10).
  - ✅ Order Details جاهز (ADM-11).
  - ✅ Delivery & Shipping Structure جاهز (ADM-12).
  - ✅ Filters جاهزة (عدا فلتر الجدة — ينتظر Endpoint من A).
  - ✅ Loading/Empty/Error States جاهزة في كل الصفحات.
  - ✅ لا توجد بيانات وهمية (الاستثناء الوحيد: جلسة Dev Preview المعتمدة).
  - **النتيجة:** Checkpoint 1 مكتمل، مع بنود معلّقة خارجياً: تأكيد العقود، الحقول المالية (Contract 4)، فلتر الجدة، أيام/فترات التوصيل (س12).

- **Next Step:** ADM-20 — Order Actions & Status Flow (Stage 2).

---

### Stage 2 — Order Actions & Filtered Views (ADM-20 → ADM-23)

- **Date:** 2026-11-28
- **Status:** Completed (كلها جاهزة للربط؛ التنفيذ الفعلي ينتظر Backend)

#### Decisions (ضمن القيود، موثّقة)
- **مكان Status Flow:** `src/features/orders/lib/status-flow.ts` بدل `shared/lib/status-flow.ts` المقترح في §8.6، لأن §5.1 يمنع وضع منطق الطلبات في `shared`. مصدر واحد تستخدمه كل الشاشات.
- **الـ Backend أولاً:** إذا أعاد `available_actions` تُستخدم كما هي؛ وإلا يُستخدم المسار المتفق عليه كاحتياط. خطوة تالية واحدة فقط (لا Dropdown حالات). الأدمن لا ينقل `awaiting_payment → confirmed` أبداً، ولا رفض خارج `pending`.
- **بعد أي إجراء:** يُعاد تحميل الطلب من الـ Backend (لا تغيير محلي، لا تحديث تفاؤلي). أُضيف `keepPreviousData` لـ `useApiQuery` لتبقى الصفحة ظاهرة أثناء إعادة التحميل.
- **سبب الرفض إلزامي؛ سبب الإلغاء اختياري** حتى يحدد العقد خلاف ذلك. زر الإلغاء يظهر معطّلاً مع توضيح عند `can_cancel = false`.
- **شركات الشحن في Ship:** تُقرأ من نفس Endpoint عقد delivery-shipping عبر `orders-lookups.api.ts` (مسار فقط، دون استيراد Feature أخرى).
- **العروض المفلترة:** صفحة واحدة (`OrdersPage`) مع إعداد لكل عرض (`views/order-views.ts`: فلتر ثابت + ترتيب افتراضي + أعمدة) — نفس الـ API والجدول والحالات، بلا تكرار. صف القائمة أصبح `OrderListItem` (إضافات اختيارية للأعمدة الخاصة، PROVISIONAL).
- **ملخص الجدة:** بلا بيانات العميل أو المستلم أو رسالة البطاقة أو الدفع أو أي سعر. الطباعة تطبع البطاقة فقط (CSS طباعة في `index.css`). النسخ: Clipboard API مع بديل للمتصفحات التي تمنعه.

#### ADM-20 — Order Actions & Status Flow
- `api/orders.endpoints.ts` + `api/orders.api.ts`: approve، reject، status، ship، cancel (PROPOSED).
- `lib/status-flow.ts`: `ORDER_STATUS_FLOWS`، `nextStatus`، `approveTarget`، `getOrderActions`.
- `hooks/useOrderActions.ts`، `components/OrderActionsBar.tsx` (قبول، رفض بسبب، نقل للحالة التالية، تسجيل الشحن، إلغاء + ملاحظة «بانتظار الدفع»)، `components/PaymentCountdown.tsx` (عدّ تنازلي كل 30 ثانية؛ عند الانتهاء يعرض «بانتظار تحديث الحالة من الخادم» ولا يلغي شيئاً).
- `OrderDetailsPage`: شريط الإجراءات أعلى الصفحة، والعدّاد بجانب مهلة الدفع.

#### ADM-21 — Grandma Order Summary
- `lib/grandma-summary.ts` (`buildGrandmaSummary`): رقم الطلب، الجدة، النوع، موعد/فترة التسليم، بدء التحضير، بيانات المناسبة (التاريخ والوقت وعدد الأشخاص)، تغليف الهدية، ملاحظات التحضير، المنتجات والكميات.
- `components/GrandmaSummaryCard.tsx`: عرض + نسخ + طباعة.

#### ADM-22 — Filtered Orders Views
- `views/order-views.ts` (all، scheduled، events، shipping، gifts)، `components/orders-columns.tsx` (كل الأعمدة مرة واحدة)، `components/OrdersViewsNav.tsx` (تنقل بين العروض؛ المناسبات تظهر فقط بصلاحية `events`).
- `useOrdersQueryParams({ fixed, defaultSort })`: الفلتر الثابت لا يُكتب في الـ URL ولا يظهر في الفلاتر.
- المسارات: `/admin/orders/scheduled` (ترتيب افتراضي بـ `prepare_start_date` تصاعدياً)، `/admin/orders/shipping`، `/admin/orders/gifts`، و`/admin/events` (قسم المناسبات في الـ Sidebar).

#### ADM-23 — Shipping Tracking
- `components/ShipOrderDialog.tsx`: شركة شحن (من الشركات المفعّلة) + رقم تتبع، كلاهما إلزامي → `shipped`. ثم `shipped → in_transit → delivered` عبر «نقل إلى…». الشركة ورقم التتبع يظهران في تفاصيل الشحن وفي عرض طلبات الشحن.

#### Files
- **Created:** `src/features/orders/{lib/status-flow.ts, lib/grandma-summary.ts, api/orders-lookups.api.ts, hooks/useOrderActions.ts, components/OrderActionsBar.tsx, components/PaymentCountdown.tsx, components/ShipOrderDialog.tsx, components/GrandmaSummaryCard.tsx, components/orders-columns.tsx, components/OrdersViewsNav.tsx, views/order-views.ts}`.
- **Modified:** `src/features/orders/{api/orders.endpoints.ts, api/orders.api.ts, types/order-api.types.ts, labels.ts, hooks/useOrdersQueryParams.ts, hooks/useOrderDetails.ts, components/OrdersFilters.tsx, pages/OrdersPage.tsx, pages/OrderDetailsPage.tsx}`، `src/shared/hooks/useApiQuery.ts`، `src/index.css` (طباعة)، `src/app/router/routes/part-b-routes.tsx`، `docs/api-contracts/orders.md`.

#### Validation
- Type Check ✅، Build ✅، Lint: الخطأ الوحيد السابق في `chart-area-interactive.tsx` (غير معروض).

#### Manual Testing (وضع المعاينة، بلا Backend)
- **Status flow** (استيراد الوحدة في المتصفح): regular pending → قبول(→confirmed)/رفض/إلغاء؛ shipping pending → قبول(→awaiting_payment)؛ event awaiting_payment → إلغاء فقط (لا تأكيد يدوي للدفع)؛ shipping preparing → تسجيل الشحن؛ shipped → in_transit؛ in_transit → delivered؛ delivered → لا شيء؛ `can_cancel=false` → إلغاء معطّل؛ `available_actions` من الـ Backend تُحترم.
- **ملخص الجدة:** لا يحتوي اسم العميل أو هواتفه أو العنوان (فحص نصي)، ويحتوي المنتجات والكميات والتواريخ والملاحظات.
- **التفاصيل مع الإجراءات** (تركيب مؤقت بكائن اختبار داخل جلسة الاختبار، أُزيل بعدها): ملاحظة «بانتظار الدفع» + إلغاء معطّل مع التوضيح؛ العدّاد «متبقٍ 1 يوم و2 ساعة و4 دقيقة»؛ حوار الشحن يعرض خطأ تحميل الشركات و«حفظ» معطّل؛ الرفض بلا سبب → «يجب إدخال السبب.»، ومع سبب → «الخدمة غير متصلة بعد» ويبقى الحوار مفتوحاً؛ النسخ بنقرة حقيقية → «تم النسخ».
- **العروض:** كل عرض بأعمدته الخاصة، والفلتر الثابت مخفي، والتنقل يحدد العرض الحالي، والمجدولة مرتبة بـ «بدء التحضير». Mobile 375 بلا Overflow (شريط العروض يتمرر داخله). لا أخطاء Console.
- **لم يُختبر:** نافذة الطباعة الفعلية، وكل الإجراءات مع Backend حقيقي.

#### Checkpoint 2 — المراجعة
- ✅ Order Details مكتملة (أقسام + إجراءات + عدّاد + ملخص).
- ✅ Actions جاهزة للربط.
- ✅ Status Flow موحّد (`features/orders/lib/status-flow.ts`).
- ✅ Filtered Views جاهزة (4 عروض على نفس الجدول).
- ✅ Copy/Print Summary جاهز.
- ✅ Shipping Tracking جاهز.
- ✅ لا يوجد تكرار لبيانات Orders (API واحد، جدول واحد، أعمدة من مصدر واحد).
- **معلّق خارجياً:** تأكيد Endpoints وشكل `available_actions` (س10، س11)، إلزامية سبب الإلغاء، الحقول المالية (Contract 4)، إضافات صف القائمة للعروض.

- **Next Step:** Stage 3 — ADM-30 Dashboard Home.

---

### Stage 3 — Dashboard Home & Super Admin (ADM-30 → ADM-36)

- **Date:** 2026-11-28
- **Status:** Completed (كل الصفحات جاهزة للربط؛ التنفيذ الفعلي ينتظر Backend)

#### Decisions (ضمن القيود، موثّقة)
- **عرض الطلبات المشترك:** نُقلت قيم الأنواع والحالات وتسمياتها وشارات العرض (`OrderStatusBadge`، `OrderTypeBadge`، المؤشرات) إلى `src/shared/order-display/` لأن الرئيسية (وتقارير A — Contract 4) تحتاجها ولا يجوز استيراد Feature أخرى. منطق الطلبات (status flow، الإجراءات) بقي في `features/orders`. `features/orders/types` و`labels` تعيد تصديرها فلم يتغير أي استدعاء آخر.
- **Dashboard Summary:** Endpoint واحد (`GET /admin/dashboard/stats`، plan §11.5) لكل الأرقام؛ أرقام A (`active_subscriptions`، `out_of_stock_products`) قابلة لأن تكون `null` وتُعرض «—» مع توضيح.
- **بطاقات الإحصائيات:** تكييف `SectionCards` من بلوك dashboard-01 ليأخذ البيانات كـ props (حُذفت الأرقام والاتجاهات الوهمية) — دون إعادة بناء.
- **مكونات مشتركة جديدة:** `FormDialog` (نماذج الإضافة/التعديل: Pending وخطأ API وإغلاق بعد النجاح فقط)، `SettingsCard` (حفظ/تراجع مع تتبع التغييرات ورسالة نجاح/خطأ)، `SettingsLoader` (لا يعرض النموذج إلا بقيم الـ Backend).
- **حماية الذات:** لا يظهر «تغيير الدور» أو «إيقاف» للمدير المسجّل نفسه، ولا «تغيير الدور» لحسابات Super Admin (والـ Backend يجب أن يفرضها).
- **الأدوار من الـ Backend:** الـ Admins تقرأ الأدوار من نفس Endpoint الأدوار (مسار فقط، دون استيراد Feature).
- **قيم مؤقتة موثّقة:** لغات (`ar`، `en`)، تحقق العملة ISO، مهل الدفع 1–720 ساعة، العمولة 0–100 بمنزلتين.

#### ADM-30 — Dashboard Home
- `features/dashboard-home/{types/dashboard.types.ts, api/dashboard.api.ts, hooks/useDashboardSummary.ts, labels.ts, pages/DashboardHomePage.tsx}` + `components/section-cards.tsx` (مكيّف).
- 8 بطاقات (مع روابط للجداول المفلترة)، «طلبات تحتاج متابعة» (5 بنود مع روابط)، «التسليمات القادمة» (طلبات + تسليمات اشتراكات مع نوع التاريخ)، «أحدث الطلبات» (جدول مع النوع والمؤشرات والحالة).

#### ADM-31 — Admin Management
- `features/super-admin/admins/{api/admins.api.ts, hooks/useAdmins.ts, labels.ts, components/AdminFormDialog.tsx, components/AssignRoleDialog.tsx, pages/AdminsPage.tsx}`.
- قائمة بحث + فلتر الحالة + ترقيم؛ إضافة (اسم، بريد، دور)، تعديل، تفاصيل، تغيير الدور، تفعيل/إيقاف بتأكيد.

#### ADM-32 — Roles & Permissions
- `features/super-admin/roles-permissions/{api/roles.api.ts, hooks/useRoles.ts, labels.ts, components/PermissionMatrix.tsx, components/RoleFormDialog.tsx, pages/RolesPage.tsx}`.
- قائمة الأدوار، تفاصيل (مصفوفة للقراءة)، إنشاء/تعديل مع مصفوفة صلاحيات مجمّعة حسب القسم و«تحديد الكل» لكل قسم — من Catalog الـ Backend فقط.

#### ADM-33 — System Settings
- `features/super-admin/system-settings/{system-settings.ts, pages/SystemSettingsPage.tsx}`: اسم المنصة، اللغة، العملة + تحقق + حفظ/تراجع.

#### ADM-34 — Payment Settings
- `features/super-admin/payment-settings/{payment-settings.ts, pages/PaymentSettingsPage.tsx}`: طرق الدفع (تفعيل/إيقاف بتأكيد)، مهل الدفع للشحن والمناسبات والاشتراكات، وبطاقة «مزوّد الدفع» توضح أن المفاتيح السرية لا تُعرض.

#### ADM-35 — Commission
- `features/super-admin/commission/{commission.ts, pages/CommissionPage.tsx}`: النسبة الحالية وآخر تحديث وبواسطة من، وتحديث بتحقق ثم تأكيد. لا حساب للمستحقات.

#### ADM-36 — Activity Log
- `features/super-admin/activity-log/{activity-log.ts, pages/ActivityLogPage.tsx}`: جدول للقراءة فقط + بحث + نطاق تاريخ + ترقيم + حوار تفاصيل.

#### Shared / Routes / Docs
- **Created:** `src/shared/order-display/{order-enums.ts, order-labels.ts}`، `src/shared/components/form-dialog/FormDialog.tsx`، `src/shared/components/settings-card/{SettingsCard, SettingsLoader}.tsx`، `docs/api-contracts/dashboard.md`.
- **Moved:** `features/orders/components/{OrderStatusBadges, OrderTypeIndicators}.tsx` → `src/shared/order-display/`.
- **Modified:** `features/orders/{types/order.types.ts, labels.ts}` (إعادة تصدير)، مستوردو الشارات في orders، `src/shared/labels.ts` (`form`)، `src/app/router/routes/part-b-routes.tsx` (الصفحات السبع)، `docs/api-contracts/super-admin.md`.

#### Validation
- Type Check ✅، Build ✅، Lint: الخطأ الوحيد السابق في `chart-area-interactive.tsx` (غير معروض).

#### Manual Testing (وضع المعاينة Super Admin، بلا Backend)
- الصفحات السبع (الرئيسية، المدراء، الأدوار، إعدادات النظام، الدفع، العمولة، السجل): العنوان الصحيح وحالة «تعذّر تحميل البيانات — الخدمة غير متصلة» مع إعادة المحاولة؛ صفحات الإعدادات لا تعرض قيماً افتراضية.
- «إضافة مدير»: رسالة تعذّر تحميل الأدوار، والإرسال فارغاً → «أدخل الاسم.» و«أدخل البريد الإلكتروني.»؛ أُضيف بعدها تعطيل الحفظ عند تعذّر الأدوار.
- «إضافة دور»: رسالة تعذّر تحميل الصلاحيات و«حفظ» معطّل.
- **مصفوفة الصلاحيات وبطاقات الإحصائيات** (تركيب مؤقت بكائنات اختبار داخل الجلسة، أُزيل بعدها): حالة القسم «جزئي» ثم «تحديد الكل» يختار القسم كاملاً والعداد «2 من 2»، والنقر مجدداً يفرّغه؛ البطاقة تعرض «1,234» و«—» مع التوضيح للقيمة `null`.
- Mobile 375: لا Overflow. لا أخطاء Console.
- **لم يُختبر (يحتاج Backend):** عرض بيانات حقيقية وكل عمليات الحفظ في الصفحات السبع.

#### Checkpoint 3 — المراجعة
- ✅ Dashboard Home جاهزة (Contract 7 مقترح).
- ✅ Super Admin Pages جاهزة (6 صفحات).
- ✅ Admin Management، Roles & Permissions، System Settings، Payment Settings، Commission، Activity Log جاهزة للربط.
- ✅ صلاحيات الوصول مطبّقة (Route Guard `super_admin` + إخفاء الـ Sidebar + حماية الذات في الإجراءات).
- **معلّق خارجياً:** س5، س6، س7، س14، س16، س17، س18، وContract 6/7 مع A.

- **Next Step:** لا توجد مهام تالية في IMPLEMENTATION_PLAN.md بعد Stage 3 — المتبقي ربط الـ Backend الحقيقي وحسم الأسئلة المفتوحة.

---

### Task: Brand Logo — بلا خلفية (طلب Farah)

- **Date:** 2026-11-28
- **Status:** Completed
- **Change:** أُزيل المربع الداكن خلف الشعار. `BrandLogo` يضمّن ملف الـ SVG مباشرة (`?raw`) دون تعديله، وCSS في `index.css` (`.brand-logo`) يلوّن كلمة «مونة» فقط بالـ token `primary` (Burgundy) لأنها Cream في الملف الأصلي ولا تُقرأ على الخلفيات الفاتحة. رسم الجدة بألوانه الأصلية.
- **Files Modified:** `src/app/components/BrandLogo.tsx`، `src/index.css`.
- **Validation:** Type Check ✅، Build ✅. تحقق في المتصفح: الشعار في الـ Sidebar بلا خلفية (خلفية شفافة)، لون الكلمة `#7A1F2B`، وجه الجدة `#EFE3CF`.

---

### Update: Preview Data + Admin Custom Permissions (طلب Farah)

- **Date:** 2026-11-28
- **Status:** Completed

#### Inspection & conflicts (عُرضت قبل التنفيذ)
1. **No Mock (§3.3)** ← استثناء مؤقت معتمد لبيانات معاينة صغيرة (dev-only، مجلد واحد، تبديل في طبقة الـ Service).
2. **ADM-31/32 كانت على الأدوار** ← صلاحيات مخصصة لكل مدير؛ الأدوار صارت قوالب مرجعية اختيارية (بانتظار قرار الإبقاء/الإزالة).
3. **كلمة المرور عند الإنشاء (Q5 مفتوح)** ← حقل كلمة مرور + تأكيد بقاعدة مؤقتة، موثّق كـ PROPOSED.
4. **مفاتيح الصلاحيات** كانت بالقسم ← كتالوج مؤقت مفصّل `section.action` في ملف واحد.
5. **إدارة المدراء كانت لـ Super Admin فقط** ← قابلة للتفويض بـ `admins.*` مع حماية الذات وعدم منح ما لا يملكه المدير؛ باقي صفحات النظام لـ Super Admin.
6. **«لا محاكاة محلية للعمليات»** ← في المعاينة فقط: عمليات المدراء في الذاكرة لاختبار سير العمل؛ أي عملية أخرى ترفض برسالة «غير متاحة في وضع المعاينة».

#### 1. Preview data (TEMPORARY)
- `src/preview/preview-mode.ts` (`PREVIEW_DATA_ENABLED = DEV && VITE_PREVIEW_DATA === "true"`)، `preview-helpers.ts`، `README.md` (طريقة الإزالة).
- `data/orders.data.ts`: 6 طلبات متسقة — MG-1041 عادي بانتظار المراجعة (غير مدفوع)، MG-1038 مجدول + هدية مؤكد مدفوع، MG-1035 شحن لألمانيا بانتظار الدفع (مهلة + رابط دفع)، MG-1032 مناسبة خطوبة قيد التحضير، MG-1029 شحن هدية للإمارات تم الشحن (أرامكس + تتبع)، MG-1020 تم التسليم. بلا أسعار (Contract 4 معلّق).
- `data/admins.data.ts` (Super Admin + 3 مدراء بصلاحيات مختلفة، أحدهم موقوف)، `data/settings.data.ts` (3 مناطق، 3 بلدان، 3 شركات، دوران، إعدادات النظام JOD، طرق الدفع والمهل، العمولة 12.5%، 5 نشاطات).
- `sources/*.preview.ts` بنفس واجهات الخدمات الحقيقية؛ ملخص الرئيسية محسوب من نفس الطلبات (أرقام متطابقة).
- كل Service (orders، orders-lookups، dashboard، delivery، shipping، admins، roles، system/payment/commission settings، activity-log) صار: تنفيذ HTTP + `export type XApi` + سطر تبديل واحد `PREVIEW_DATA_ENABLED ? preview : http` مع `TODO: Replace with real API integration`.
- `DevPreviewBanner` يعرض تنبيه البيانات التجريبية. `VITE_PREVIEW_DATA` في `vite-env.d.ts` و`.env.example` و`.env.local` (محلي).

#### 2. Custom admin permissions
- **Catalog:** `src/app/config/permissions-config.ts` (معرّفات مؤقتة + المجموعات)، `permissions-labels.ts` (تسميات عربية منفصلة)، `permission-catalog.ts` (كتالوج جاهز للواجهة).
- **Access:** `requiredPermission` يقبل مفتاحاً أو قائمة «أيٌّ من» (`shared/lib/permissions/access.ts`، `shared/types/access.ts`)؛ `usePermission` يوفّر `isSuperAdmin`.
- **Sidebar/Routes/Actions:** عناصر الـ Sidebar على المفاتيح الجديدة (الرئيسية `dashboard.view`، التوصيل والشحن `delivery.view | shipping.view`، المدراء `admins.view`)؛ `HomeGate` يحوّل من لا يملك `dashboard.view` إلى أول قسم مسموح؛ تفاصيل الطلب تتطلب `orders.view_details`؛ إجراءات الطلب لكل منها صلاحيتها؛ التوصيل/الشحن view/manage لكل تبويب.
- **Shared picker:** `shared/components/permission-picker/PermissionPicker.tsx` (تجميع، تحديد/إلغاء القسم والكل، عداد الاختيار، قراءة فقط، مفاتيح مقفلة) — استبدل `PermissionMatrix` في الأدوار.
- **Admins:** `Admin.permissions` بدل الدور؛ `AdminFormDialog` (اسم، بريد، كلمة مرور، تأكيد، صلاحيات) + `validation/admin.schema.ts`؛ `EditPermissionsDialog`؛ `useGrantablePermissions`؛ `AdminsPage` (عمود عدد الصلاحيات، تفاصيل بقائمة الصلاحيات، حذف، كل إجراء بصلاحيته، حماية الذات، لا كلمات مرور في أي عرض). حُذف `AssignRoleDialog`.
- Contracts: `docs/api-contracts/super-admin.md` (قسم Update 2026-11-28).

#### Files
- **Created:** `src/preview/**`، `src/app/config/{permissions-labels, permission-catalog}.ts`، `src/app/router/guards/HomeGate.tsx`، `src/shared/components/permission-picker/PermissionPicker.tsx`، `src/features/super-admin/admins/{components/EditPermissionsDialog.tsx, hooks/useGrantablePermissions.ts, validation/admin.schema.ts}`.
- **Modified:** `permissions-config.ts`، `sidebar-config.ts`، `router.tsx`، `part-b-routes.tsx`، `shared/types/access.ts`، `shared/lib/permissions/access.ts`، `shared/hooks/usePermission.ts`، كل ملفات الـ API المذكورة، `OrderActionsBar.tsx`، `OrdersViewsNav.tsx`، `DeliveryShippingPage.tsx`، `delivery-shipping/labels.ts`، admins (types، api، hooks، labels، AdminFormDialog، AdminsPage)، roles (RoleFormDialog، RolesPage، useRoles، roles.api)، `DevPreviewBanner.tsx`، `app/labels.ts`، `vite-env.d.ts`، `.env.example`، `docs/api-contracts/super-admin.md`.
- **Deleted:** `roles-permissions/components/PermissionMatrix.tsx`، `admins/components/AssignRoleDialog.tsx`.

#### Validation
- Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم (`chart-area-interactive.tsx`).
- **بيانات المعاينة غير موجودة في الـ Build** (بحث نصي عن أسماء وأرقام المعاينة = 0)؛ أُصلح تسرّب أولي لبيانات المدراء بجعل التخزين كسولاً.

#### Manual Testing (المتصفح، معاينة Super Admin + بيانات)
- الرئيسية: 6/1/1/1/0/0/12/2، المتابعة (1 مراجعة، 1 مهلة، 1 بدء تحضير، 2 نفاد)، 5 أحدث طلبات، 5 تسليمات قادمة مرتبة.
- الجدول: 6 طلبات بحالات دفع وطلب مختلفة؛ المجدولة (MG-1038)، الشحن (MG-1035، MG-1029 مع أرامكس والتتبع)، الهدايا (MG-1038، MG-1029)، المناسبات (MG-1032).
- إضافة مدير: فارغ → 5 رسائل؛ كلمة مرور ضعيفة وتأكيد مختلف → رسالتان؛ «تحديد القسم — الطلبات» → 6/6 مع «عرض إعدادات التوصيل» → «تم اختيار 7 من 24»؛ بريد مكرر → «البريد الإلكتروني مستخدم لمدير آخر.»؛ بريد جديد → يُضاف بـ «7 صلاحية»، وكلمة المرور لا تظهر في أي مكان.
- إجراءات صفي: لنفسي «التفاصيل/تعديل البيانات» فقط؛ للمدير الجديد كل الإجراءات. تعديل الصلاحيات (إلغاء قسم الطلبات + عرض الإحصائيات) → «2 صلاحية».
- مدير بصلاحيات `orders.view,shipping.view`: الدخول يحوّل إلى `/admin/orders`؛ تفاصيل الطلب → 403؛ `/local` يحوّل إلى `/international` مع تبويب المحلي معطّل ولا أزرار إضافة؛ `/admin/admins` → 403. منطق الـ Sidebar: الطلبات + التوصيل والشحن فقط؛ مدير مفوّض (`dashboard.view, admins.view, admins.create`): الرئيسية + إدارة المدراء.
- لم يُختبر: Mobile لهذه التحديثات بالتفصيل؛ الطباعة؛ أي ربط حقيقي.

#### Remaining
- **قرار Farah:** إبقاء صفحة الأدوار كقوالب أو إزالتها.
- تأكيد مفاتيح الصلاحيات الرسمية وسياسة كلمة المرور وطريقة إنشاء الحساب مع الـ Backend (س5، س7).
- **إزالة `src/preview/` وسطور التبديل عند ربط الـ Backend** (خطوات في `src/preview/README.md`).

---

### Task: حذف صفحة «الأدوار والصلاحيات» (قرار Farah)

- **Date:** 2026-11-28
- **Status:** Completed
- **Reason:** بعد اعتماد الصلاحيات المخصصة لكل مدير، لم تعد الأدوار مطلوبة؛ الصلاحيات تُدار من «إدارة المدراء» فقط.
- **Removed:** مجلد `src/features/super-admin/roles-permissions/` كاملاً (الصفحة، النموذج، الـ API، الـ hook، الـ labels، الـ types)، عنصر الـ Sidebar، المسار `ROUTES.roles` وتسجيله في `part-b-routes.tsx`، تسمية `nav.roles`، وبيانات/مصدر المعاينة للأدوار (`PREVIEW_ROLES`، `rolesPreviewApi`).
- **Modified:** `sidebar-config.ts`، `app/labels.ts`، `router/paths.ts`، `routes/part-b-routes.tsx`، `preview/data/settings.data.ts`، `preview/sources/super-admin.preview.ts`، `permission-catalog.ts` (تعليق)، والتوثيق (`IMPLEMENTATION_PLAN.md`، `CLAUDE.md`، `docs/api-contracts/{super-admin,README}.md`).
- **Kept:** `PermissionPicker` المشترك والكتالوج المركزي (يستخدمهما إدارة المدراء)، و`role_type` (`admin` / `super_admin`) للتمييز بين المدير ومدير النظام.
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم. لا مراجع متبقية (بحث نصي).
- **Manual Testing:** الـ Sidebar 16 عنصراً؛ «إدارة النظام»: المدراء، إعدادات النظام، الدفع، العمولة، السجل. `/admin/roles` يعرض «هذا القسم قيد الإنشاء» كأي مسار غير معروف.
- **Note:** concept.md §12 يذكر «الأدوار والصلاحيات» كقسم؛ القرار الحالي يغطيه داخل «إدارة المدراء».

---

### Task: ADM-40 — توليد Types الـ API من الـ Swagger

- **Date:** 2026-11-29
- **Status:** Completed
- **Added:** `openapi-typescript@7.13.0` (devDependency، إصدار ثابت — موافقة Farah). سكربت `npm run gen:api-types` يولّد `src/shared/types/api/schema.d.ts` من `docs/api/swagger.yaml`. ملف `src/shared/types/api/index.ts` (هيدر + أسماء مختصرة: `ApiSchema<"AdminOrder">`، `ApiPaths`، `ApiOperation<id>`، `ApiQuery<id>`).
- **Peer conflict:** المكتبة تطلب `typescript ^5.x` والمشروع على 6.0.3 (لا إصدار أحدث). الحل بقرار Farah: `"overrides": { "openapi-typescript": { "typescript": "$typescript" } }` في `package.json` فتستخدم TS 6 الخاص بالمشروع، و`npm install/ci` يعملان عادياً.
- **Rules:** `schema.d.ts` مولَّد ولا يُعدَّل يدوياً (يُعاد توليده عند تغيّر الـ Swagger). الـ Features تستورد من `@/shared/types/api` فقط، والمكونات لا ترى الشكل الخام.
- **Not changed:** `pagination.ts`، `api-response.ts`، Types الطلبات (ADM-41/ADM-45).
- **Validation:** التوليد ✅ (6103 سطراً)، Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم (`chart-area-interactive.tsx`).

---

### Task: Stage S — المواءمة مع الـ Swagger (ADM-41، 43، 44، 45، 46، 47)

- **Date:** 2026-11-29
- **Status:** Completed (ADM-42 محجوبة على س20 — لم تُنفَّذ)
- **ADM-41 api-client:** `token-store.ts` جديد (access بالذاكرة، refresh في `localStorage` بقرار س19، كل وصول داخل try/catch). `api-client.ts`: Bearer، تحديث واحد مشترك عند 401 ثم إعادة الطلب مرة، `startSession`/`endSession`/`refreshSession`/`hasStoredSession`، أزيل `withCredentials`. `api-error.ts` يقرأ `ErrorResponse` (`code`، `fieldErrors`، `requestId`). `pagination.ts` = `{data, meta: PageMeta}`. حُذف `api-response.ts`. سكربت التوليد صار مع `--empty-objects-unknown` (الـ Swagger فيه `allOf` بكائن فارغ كان يتولّد `Record<string, never>`).
- **ADM-43 Auth:** الدخول بالهاتف (`POST /auth/login`)، استعادة الجلسة بالـ refresh token، الخروج يلغي الـ refresh token. حساب `customer` يُرفض برسالة. `AuthUser = {id, name, phone}`. **صلاحيات الـ `admin` فارغة حتى س17.**
- **ADM-44 الصلاحيات والـ Sidebar:** 26 مفتاحاً مربوطة بـ enum الـ Swagger (`satisfies`)، 7 أقسام، `IMPLIED_VIEW_PERMISSION`. `PermissionPicker`: منح العرض تلقائياً وإزالة التابع عند إلغاء العرض، أزيل القفل/التفويض. Sidebar 9 عناصر؛ المدراء والسجل `super_admin` فقط. `paths.ts` بلا المسارات الملغاة. `DataTableFilterSelect.allLabel` صار اختيارياً.
- **ADM-45 الطلبات:** `order-api.types.ts` (خام) ← `order-mappers.ts` ← `order.types.ts` (نماذج). `orders.api.ts` بـ transport خام (HTTP/preview) + mapping: list، details، approve، reject، status، cancel (سبب إلزامي)، shipment (PUT)، PATCH (نقدي مدفوع / ملاحظة توصيل)، refunds، grandmas. `status-flow.ts` جديد (مسار واحد؛ قبول الشحن/المناسبة معطّل قبل `paid`؛ إلغاء من pending/confirmed؛ استرداد للملغي المدفوع). `OrderFormDialogs.tsx` (شحنة، ملاحظة، استرداد). العروض الأربعة أزرار فلترة (`quick-views.ts`)، فلتر الجدة، ترتيب `sort`، عمود الإجمالي، بلا بحث نصي. التفاصيل: أسعار، دفع، دفعات، استردادات، سجل الحالات، `grandma_contact`. حُذف: `PaymentCountdown`، `ShipOrderDialog`، `orders-lookups.api.ts`، `views/`، المسارات الفرعية. `shared/order-display` بقيم الـ Swagger + `paymentMethodTypeLabels`.
- **ADM-46 الرئيسية:** `GET /admin/dashboard` مع mapping، الكتل حسب الصلاحيات الثلاث، الروابط فقط لمن يملك عرض القسم. «أحدث الطلبات» تحت `dashboard.view_attention_orders` (س26).
- **ADM-47 الحذف والنقل:** حُذف `features/delivery-shipping`، `super-admin/{system-settings,payment-settings,commission}`، `shared/components/settings-card`، ومصادر المعاينة المرتبطة. نُقل `super-admin/admins` → `features/admins`، و`activity-log` → `features/admins/activity-log` (أزيل الحذف والتفويض فقط؛ الحقول والـ Endpoints القديمة باقية حتى ADM-60/62). **تعديل في ملف A:** `part-a-routes.tsx` أُزيلت منه customers/categories/boxes (انتقلت لـ B) — يجب إبلاغ A.
- **Preview:** `orders.data.ts` بشكل `AdminOrder` الخام (7 طلبات + 3 جدّات)، `dashboard.preview.ts` يبني `Dashboard` خاماً، `activity-log.*` منفصل، README محدّث.
- **Docs:** `docs/api-contracts/README.md` معلّم كمُستبدَل. الخطة: حالات المهام + س26. CLAUDE.md: السياق الدائم.
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم (`chart-area-interactive.tsx`).
- **Manual Testing (المتصفح، معاينة Super Admin + بيانات):** الرئيسية (5 بطاقات بأرقام مطابقة للجدول، 3 قوائم متابعة، 4 تسليمات قادمة، أحدث الطلبات)؛ Sidebar 9 عناصر؛ الجدول 7 طلبات، «المجدولة» → `?scheduled=true&sort=prepare_start_date` (1038 فقط)، «الشحن» → 1035/1029/1020؛ تفاصيل 1035 (قبول/رفض/إلغاء، أقسام الشحن والدفع 40+15=55 كما أرسلها الخادم)؛ 1041 نقدي معلّق: قبول، رفض، تسجيل النقد، ملاحظة التوصيل، إلغاء؛ الرفض بسبب → «غير متاحة في وضع المعاينة» دون تغيير؛ نافذة إضافة مدير: «2 من 26» عند اختيار «قبول ورفض» (العرض تلقائياً)، وإلغاء العرض يزيل التابع؛ Mobile 375px بلا تمرير أفقي.
- **لم يُختبر:** صفحة الدخول ومسار التوكن/التحديث مع Backend حقيقي (لا Backend؛ وضع المعاينة يتجاوز الدخول)، الطباعة، مدير `admin` بصلاحيات (س17 يجعلها فارغة خارج المعاينة).
- **Remaining:** ADM-42 (س20)، إبلاغ A بتعديل `part-a-routes.tsx` وبعقود C4–C8، س17/س18/س26.

---

### Task: Stage 2 — العملاء والتصنيفات والمواسم (ADM-50، 51، 52 + Checkpoint 2)

- **Date:** 2026-11-30
- **Status:** Completed
- **ADM-50 قائمة العملاء:** `features/customers/` جديد. `customers.api.ts` (transport خام HTTP/preview + mapping)، `useCustomers` (بحث `q` مؤجَّل + صفحة)، `CustomersPage` (الاسم يفتح الملف، الهاتف، تاريخ الإنشاء، `AccountStatusBadge`، ترقيم). لا عدد طلبات/اشتراكات (غير موجود في الـ API — س8).
- **ADM-51 ملف العميل:** `CustomerProfilePage` — البيانات، العناوين (`customers.view_addresses`)، `CustomerOrdersSection` و`CustomerSubscriptionsSection` (`customers.view_orders_subscriptions`، ترقيم 5 من الخادم، رابط القائمة الكاملة لمن يملك `orders.view`/`subscriptions.view`). الطلب يُفتح فقط لمن يملك `orders.view`. تسميات حالة الاشتراك داخل الـ Feature (لا استيراد من A).
- **ADM-52 التصنيفات والمواسم:** `features/taxonomy/` جديد، المسار `/admin/taxonomy` بحارس `products.view | products.create_edit` وبلا عنصر Sidebar. جدولان مع إضافة/تعديل (`TaxonomyFormDialogs`) لمن يملك `products.create_edit`؛ تحقق: الاسم 1–100، نهاية الموسم ≥ البداية. الـ API يعيد مصفوفة كاملة، فالترقيم (10) يُقطع منها محلياً (س10). لا حذف.
- **Routes:** `ROUTES.customerDetails`، `ROUTES.taxonomy`، `customerDetailsPath()`، `customerSubscriptionsPath()`؛ عناوين الصفحات في `app/labels.ts`.
- **Preview:** `customers.preview.ts` (نفس عملاء الطلبات + عناوين + اشتراكان)، `taxonomy.preview.ts` (4 تصنيفات، 3 مواسم؛ الحفظ «غير متاح»). `orders.data.ts` يصدّر `PREVIEW_CUSTOMERS` و`PREVIEW_ZONES`.
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم.
- **Manual Testing (المتصفح، Super Admin + معاينة):** القائمة 4 عملاء؛ ملف سارة: العنوان الافتراضي، طلبان (#1041، #1029)، اشتراك #601؛ «كل طلبات العميل» → `/admin/orders?customer=201` بطلبين وشارة فلتر العميل (**Checkpoint 2 ✅**)؛ `/admin/taxonomy`: 4 تصنيفات و3 مواسم بحالاتها؛ موسم بنهاية قبل البداية → رسالة تحقق؛ بتواريخ صحيحة → «غير متاحة في وضع المعاينة».
- **لم يُختبر:** إخفاء الأقسام لمدير بلا صلاحية (يحتاج جلسة `admin` بصلاحيات — س17)؛ صفحة اشتراكات A مع `?customer=`.
- **Remaining:** س8، س10، س12؛ إبلاغ A بأن `/admin/subscriptions?customer=ID` يجب أن يُطبّق الفلتر (C5).

---

### Task: Stage 3 — المدراء والصلاحيات والسجل والصناديق والرسائل الصوتية (ADM-60 → ADM-64)

- **Date:** 2026-11-30
- **Status:** Completed (ADM-64 جزئياً: بلا صورة QR — س14). ADM-65 (التغليف) محجوبة على س16 ولم تُنفَّذ.
- **ADM-60 المدراء:** `features/admins/` على `/super-admin/admins`: نموذج `Admin` من `AdminUser`، القائمة بفلتر الحالة وترقيم (لا بحث نصي في الـ API)، الإضافة (الاسم الأول/العائلة، الهاتف، كلمة مرور 8–128 + تأكيد، صلاحيات)، التعديل بـ PATCH مع إعادة تعيين كلمة مرور اختيارية، التعطيل/التفعيل بـ PATCH `status`. حُذف `setStatus`/`remove` وقاعدة «حرف ورقم» المؤقتة (الـ Swagger يحدد 8–128 فقط).
- **ADM-61 الصلاحيات:** `usePermissionCatalog` يحمّل `GET /super-admin/permissions` ويحوّل المفاتيح إلى `permission_ids`؛ إن نقص مفتاح من قائمة الخادم يُرفض الحفظ برسالة (لا إرسال جزئي). `PUT …/permissions` استبدال كامل.
- **ADM-62 السجل:** `activity-log.ts` على `/super-admin/activity-logs` (`user_id`، `entity_type`، الفترة، ترقيم). الأسماء من `useAdminOptions` (أول 100 مدير)، `entityTypeLabel` لأنواع concept §25 والباقي كما هو. فلاتر: المدير + الفترة.
- **ADM-63 الصناديق:** `features/boxes/` + `/admin/boxes` (حارس `products.view | products.create_edit`، بلا Sidebar). `boxes.api.ts` (منتجات `is_box`، صور، lookups، رسائل صوتية) مع mapping. `BoxFormDialog`: التحقق بحدود الـ Swagger، `made_to_order` ⇒ مدة تحضير وجدولة إجبارية وبلا مخزون، `ready` ⇒ مخزون، تغيير الجدة يمسح المحتويات المرتبطة والرسالة، الشحن معطّل إن كان أي منتج في الصندوق غير قابل للشحن مع تنبيه للبنود النصية. `BoxImagesDialog` بروابط https فقط.
- **ADM-64 الرسائل الصوتية:** `VoiceMessagesPanel` (تبويب): اختيار الجدة، جدول (العنوان، مشغّل الصوت، الحالة، رمز QR مع نسخ)، إضافة/تعديل بـ `grandmas.create_edit`؛ بلا `grandmas.view` يظهر تنبيه بدل الجدول.
- **Preview:** admins/activity-log بالشكل الخام، `taxonomy.data.ts` منفصل، `products.data.ts` (5 منتجات، صندوقان، 3 رسائل)، `boxes.preview.ts` (قراءة فقط).
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم.
- **Manual Testing (المتصفح، Super Admin + معاينة):** `/admin/boxes` صندوقان بالقنوات والتوفر والحالة؛ تعديل «صندوق مونة الشتاء»: الجدولة مفعّلة ومقفلة (يُحضَّر عند الطلب)، الشحن معطّل مع رسالة (المعمول غير قابل للشحن)، خيار الرسالة الصوتية = رسالة الحاجة فاطمة فقط؛ تبويب الرسائل: أم محمد → رسالتان (مفعّلة/معطّلة) مع رموز QR؛ المدراء 4 بالشكل الجديد، إضافة «سلمى عيسى» بصلاحية واحدة → تظهر «1 صلاحية»؛ السجل 5 قيود بأسماء المدراء.
- **لم يُختبر:** الحفظ الحقيقي للصناديق والصور والرسائل (المعاينة ترفض الحفظ)، إخفاء الأقسام لجلسة `admin` (س17)، Mobile لهذه الشاشات.
- **Remaining:** س10، س12، س13، س14، س15، س16، س21؛ دمج حقول المنتج مع مكوّن A المشترك عند توفره (C8).

---

### Task: قرارات Farah — مكان الشاشات، QR، cart، البنية، بيانات المعاينة

- **Date:** 2026-11-30
- **Status:** Completed
- **س12 مكان الشاشات:** «الصناديق والرسائل الصوتية» و«التصنيفات والمواسم» صارت عناصر فرعية تحت «المنتجات» في الـ Sidebar (concept §13: ليست أقساماً مستقلة). `SidebarItem.children` جديد؛ `NavMain` يعرضها بـ `SidebarMenuSub` (مفتوحة دائماً، تمييز العنصر الفرعي النشط فقط)؛ `AppSidebar` يُظهر القسم إن سُمح به أو بأحد فروعه. المسارات: `/admin/products/boxes`، `/admin/products/categories-seasons`، مسجّلة بـ `sectionRoute(getSidebarItem(...))` (الحارس والعنوان من العنصر). `getSidebarItem` يبحث في الفروع أيضاً.
- **س14 QR:** لا مكتبة؛ الصورة يعيدها الباك مع الصندوق. حُدّث نص الواجهة وسؤال B19 (طلب حقلي `qr_url`/`public_url`).
- **س24 cart:** لا سلة في الداشبورد (السلة في الموقع، LocalStorage).
- **س25 البنية:** الرئيسية تبقى `features/dashboard-home` (endpoint خاص وكتل من عدة أقسام)، والسجل يبقى `features/admins/activity-log` (Super Admin + أسماء المدراء). بلا نقل ملفات.
- **س20 بيانات المعاينة:** لا MSW. `src/preview/` بشكل الـ Swagger الخام؛ وُحّد سطر التبديل في السجل ليطابق الباقي (`const transport = …`)، وREADME يسرد نقاط التبديل السبع وطريقة العرض مع الباك (`VITE_PREVIEW_DATA=` فارغ + `VITE_API_BASE_URL`). ADM-42 مغلقة.
- **Docs:** الخطة (§3.1، §5، §8، ADM-42، ADM-52/63، §12: س12/14/20/24/25 محسومة)، CLAUDE.md، BACKEND_QUESTIONS.md (B19).
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم.
- **Manual Testing:** Sidebar: «المنتجات» وتحته العنصران؛ `/admin/products/boxes` يفتح الصناديق مع تمييز العنصر الفرعي؛ `/admin/products/categories-seasons` يفتح التصنيفات والمواسم؛ `/admin/products` (A) ما زال «قيد الإنشاء».

---

### Task: رد الباك على B1–B23

- **Date:** 2026-11-30
- **Status:** Completed (تحليل + تطبيق ما هو مؤكد في العقد الحالي)
- **Docs:** نسخة الرد في `docs/api/BACKEND_ANSWERS.md`؛ ملخص الحالة في الخطة §12.0؛ ADM-65 مؤجلة (B20)؛ Stage W جديدة (ADM-70 `/me.permissions`، ADM-71 الرفع، ADM-72 QR، ADM-73 تحسينات العقد) لا تبدأ قبل نشر Swagger المحدث.
- **Code:** الرئيسية: «أحدث الطلبات» لم تعد مربوطة بـ `dashboard.view_attention_orders` (B6: الباك يحذف غير المسموح والمفتاح مفتوح). تفاصيل الطلب: عمود «الإجمالي» لكل سطر = الكمية × سعر الوحدة للعرض (B12).
- **مطابق دون تغيير:** B2، B5، B9، B10، B13، B17، B19.
- **تعارضات لقرار Farah:** B7 (التأكيد التلقائي بعد الدفع: الباك vs concept §35)، B14 (ساعات استقبال الجدة).
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم.

---

### Task: مواءمة Swagger v3.1.0 (ADM-70، 71، 72، 74)

- **Date:** 2026-11-30
- **Status:** Completed
- **الفرق عن v3.0.0:** 3 endpoints جديدة (`POST /admin/uploads/images`، `POST /admin/uploads/audio`، `GET /admin/voice-messages/{id}/qr`)، `GET /me` → `MyProfile` (+ `permissions`)، `VoiceMessage.public_url`، `Category.allows_shipping` (إلزامي في `CategoryInput`). لا حذف ولا تغيير في endpoints قائمة. أعيد توليد الـ Types و`ENDPOINTS.md` (111 عملية).
- **ADM-70:** `auth.api.ts` يقرأ `GET /me` بعد الدخول والاستعادة؛ `api-client` يستدعي `setForbiddenHandler` عند 403 فيعيد `AuthProvider` قراءة الملف (مرة واحدة في كل مرة). `super_admin` كامل بالدور.
- **ADM-71:** `FileUploadButton` (فحص النوع والحجم 5/20 ميغابايت) في صور الصندوق (رفع ثم ربط) والرسالة الصوتية (رفع يملأ `audio_url`). `ApiError` + نوعا `too_large` (413) و`unsupported_type` (415) بنصوص عربية.
- **ADM-72:** `VoiceQrDialog` (PNG من الباك، تنزيل، طباعة، `public_url`) من تبويب الرسائل ومن صف الصندوق المرتبط برسالة (`grandmas.view`). المعاينة: صورة بديلة مرسومة محلياً (`preview/preview-qr.ts`، غير قابلة للمسح).
- **ADM-74:** التصنيفات: عمود «الشحن» ومفتاح «يسمح بالشحن الخارجي»؛ نموذج الصندوق يعطّل الشحن إن كان التصنيف لا يسمح.
- **Docs:** الخطة (الإصدار، Stage W، §6، §12: س15/س17 محسومة)، CLAUDE.md، `docs/api/BACKEND_QUESTIONS_R2.md` (R1–R3 + الباقي من B).
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم.
- **Manual Testing (معاينة):** التصنيفات بعمود الشحن (طبخات: لا، مونة: نعم…)؛ صف الصندوق: «تعديل / الصور / رمز QR»؛ نافذة QR بصورة وتنزيل وطباعة؛ نافذة الصور فيها «رفع ملف» + تلميح الأنواع والحجم + الرابط اليدوي.
- **لم يُختبر:** الرفع الفعلي وتنزيل QR الحقيقي وقراءة `/me` (يحتاج باكاً)، والطباعة في نافذة منبثقة.

---

### Task: قرارا Farah — B7 (نتبع الباك) وB14 (إلغاء ساعات الجدة)

- **Date:** 2026-11-30
- **Status:** Completed
- **B7:** `status-flow.ts`: «قبول» فقط لطلب `pending` نقدي (`cash_on_delivery`)؛ `isAwaitingPayment` لطلب `pending` إلكتروني غير مدفوع يعرض تنبيه «بانتظار دفع العميل الإلكتروني… يتأكد تلقائياً» مع «رفض»/«إلغاء». حُذف منطق «القبول معطّل حتى الدفع». نصوص القبول محدّثة. المعاينة: #1035 صار `pending/unpaid` (حالة «مدفوع + بانتظار المراجعة» لم تعد ممكنة).
- **B14:** حُذفت `order_hours_from/to` من `OrderGrandmaContact` والـ mapper وصفحة التفاصيل والتسميات (يبقى هاتف التواصل).
- **Docs:** الخطة (§6.2، §12.0، س1/س7 محسومة)، CLAUDE.md (قاعدة القرارين)، `BACKEND_QUESTIONS_R2.md` (R4: رفض approve للإلكتروني غير المدفوع؟، R5: حذف ساعات الجدة من العقد).
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم.
- **Manual Testing (معاينة):** #1035 (شحن إلكتروني غير مدفوع): التنبيه + «رفض» + «إلغاء» بلا «قبول»، وقسم الجدة بلا ساعات؛ #1041 (نقدي): «قبول، رفض، تسجيل النقد، ملاحظة التوصيل، إلغاء».

---

### Task: Swagger v3.3.0 + إزالة QR من الداشبورد

- **Date:** 2026-12-01
- **Status:** Completed
- **الفرق عن v3.1.0 (ما يخص الداشبورد):** `PermissionKey` enum (و`MyProfile.permissions` منه)، حذف `Order.reject_reason` (الرفض = `cancel_reason`، ADR-028). باقي التغييرات للموقع/A: المراجعات صارت لكل عنصر طلب (`POST /orders/{id}/reviews`)، وخطة الاشتراك تتطلب صندوقاً. أعيد توليد الـ Types و`ENDPOINTS.md` (111 عملية).
- **Code:** حُذف `reject_reason` من النموذج والـ mapper والتفاصيل؛ قسم «الإلغاء» يعرض «سبب الإلغاء أو الرفض». `permissions-config` يتحقق من `PermissionKey`.
- **لا QR (قرار Farah):** حُذفت `VoiceQrDialog` و`preview/preview-qr.ts` واستدعاء `/qr`؛ عمود الرسالة وإجراء QR من قائمة الصناديق؛ قسم الرسالة الصوتية من نموذج الصندوق (`voice_message_id` يُعاد كما وصل)؛ عمود الرمز ونسخه من تبويب التسجيلات. التسجيلات الصوتية للجدة باقية (قائمة، إضافة، تعديل، رفع). أُصلح خلال التعديل: إجراء «تعديل» في التسجيلات بقي مشروطاً بـ `grandmas.create_edit`.
- **Docs:** `BACKEND_ANSWERS_R2.md` (نسخة الرد)، `BACKEND_OPEN_ITEMS.md` (ما طُبّق + المفتوح)، الخطة (الإصدار، §6، ADM-64/72/74، §12.0)، CLAUDE.md.
- **Validation:** Type Check ✅، Build ✅، Lint: الخطأ الوحيد القديم.
- **Manual Testing (معاينة):** الصناديق: أعمدة بلا «رسالة صوتية»، القائمة «تعديل / الصور»، النموذج بأربعة أقسام بلا الرسالة؛ الطلب #1020: «سبب الإلغاء أو الرفض».

---

## ADM-API — ربط الباك (2026-12-02)
- Swagger 3.3.0 ← 3.3.4: لا تغيير في المسارات أو الصلاحيات؛ Types معاد توليدها.
- أُضيف: `shared/lib/query`، `shared/lib/url`، `shared/lib/reference`، `useListParams`، `useListQuery`، `useAppMutation`، `useSearchInput`، `endpoint-sources.ts`.
- حُذفت بيانات المعاينة لكل الميزات عدا الرئيسية. أُصلح `package-lock.json` (كان `react-is` ناقصاً على main).
- التحقق: type-check وbuild ناجحان؛ lint فيه الخطأ القديم وحده؛ تجربة متصفح على خادم وهمي مؤقت. **لم تُجرَّب على الباك الحقيقي.**
- 2026-12-03: Swagger 3.4.0، ربط الرئيسية وحذف `src/preview`، proxy للتطوير، قيود حقول الصندوق حسب صلاحيات الباك، شرح المتطلبات في منتقي الصلاحيات، وإعادة قراءة الصلاحيات عند العودة للتبويب.
- 2026-12-06 (ملاحظات الكوتش، فرع `feat/web-b-coach-fixes`): صفحات B والدخول والرئيسية lazy (`lazyPage` + `RouteLoading`، الحزمة الأساسية 1.1MB ← 564KB؛ الباقي صفحات A بـ `part-a-routes.tsx` بانتظار موافقة A)، «تسجيل الدخول» صار `h1`، و`BoxFormDialog` على React Hook Form + zod (موافقة فرح على المكتبة) مع `lib/box-form.ts` و`BoxContentsSection`. النماذج الأربعة بـ `safeParse` اليدوي كلها لـ A. التحقق: tsc وlint وbuild، واختبار منطق المخطط؛ **لم تُجرَّب الواجهة على الباك.**
- 2026-12-06: كل صفحات A كمان lazy (موافقة فرح؛ الحزمة الأساسية 398KB وأغلبها react-dom). Vitest: 55 اختبار في 9 ملفات (parsers، api-error، normalizeIds، التنسيق، الصلاحيات والـ sidebar، تدفق حالات الطلب، العروض السريعة، ملخص الجدة، الدخول، المدراء، الصندوق، المنتج والخطة والاسترداد، السجل). جُرّب أن الاختبار يفشل عند كسر `status-flow`.
- 2026-12-06: كل نماذج الداشبورد صارت React Hook Form + zodResolver عبر `shared/lib/forms/use-zod-form.ts` (`useZodForm`: القيم، `set`، `error` يقرأ المسارات المتداخلة، `valid()`/`parse()` عبر `handleSubmit` فالأخطاء بتنمسح وقت التعديل بعد أول إرسال؛ `validatorSchema` يغلّف المدقّقات المختبرة). B: الدخول، المدير، الصلاحيات، التصنيف والموسم، الشحنة/الملاحظة/الاسترداد، الصندوق. A (موافقة فرح): المنتج، الجدة، الخطة، استرداد الاشتراك — نفس المخططات، مع headers. مخططات جديدة `orders/validation/order-forms.schema.ts` و`taxonomy/validation/taxonomy.schema.ts`. التحقق: tsc، lint (الخطأ القديم وحده)، 63 اختبار، build؛ صفحة الدخول جُرّبت بالمتصفح (أخطاء الإرسال الفارغ وانمساحها). **باقي النماذج الداخلية ما جُرّبت لأنها بدها تسجيل دخول.**
