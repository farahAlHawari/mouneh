/**
 * @labels appLabels
 * @feature app
 * @purpose Arabic UI strings for the dashboard shell (layout, sidebar, header, guard pages).
 */
export const appLabels = {
  brandName: "مونة الجدّات",
  brandSubtitle: "لوحة الإدارة",
  navGroups: {
    main: "الأقسام",
    system: "إدارة النظام",
  },
  nav: {
    home: "الرئيسية",
    orders: "الطلبات",
    products: "المنتجات",
    boxes: "الصناديق",
    taxonomy: "التصنيفات والمواسم",
    grandmas: "الجدّات",
    subscriptions: "الاشتراكات",
    customers: "العملاء",
    reports: "التقارير",
    admins: "إدارة المدراء",
    activityLog: "سجل النشاطات",
  },
  devPreview: {
    title: "وضع المعاينة (للتطوير فقط)",
    description: "جلسة تجريبية محلية بلا Backend — لا يوجد رمز دخول، فطلبات الخادم ستُرفض. لا يظهر هذا الوضع في نسخة الإنتاج.",
  },
  routeLoading: "جارٍ تحميل الصفحة…",
  routeTitles: {
    orderDetails: "تفاصيل الطلب",
    customerDetails: "ملف العميل",
  },
  accessDenied: {
    title: "لا تملك صلاحية الوصول",
    description:
      "ليس لديك صلاحية لعرض هذه الصفحة. تواصل مع مدير النظام إذا كنت تحتاج إليها.",
    backHome: "العودة إلى الرئيسية",
  },
  underConstruction: {
    title: "هذا القسم قيد الإنشاء",
    description: "لم تُجهَّز هذه الصفحة بعد، وستتوفر في مرحلة قادمة.",
    backHome: "العودة إلى الرئيسية",
  },
} as const
