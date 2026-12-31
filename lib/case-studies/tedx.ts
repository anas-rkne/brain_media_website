import type { CaseStudyEntry } from './types';

/**
 * TEDxAlFalah Youth website — transcribed from
 * `tedxalfalahyouth-website/docs/20-portfolio-report-ar.md` (sections 1–16)
 * and translated to English. Every figure and system here comes from the
 * report; nothing is invented.
 */
export const TEDX_WEBSITE_CASE: CaseStudyEntry = {
  ar: {
    label: 'دراسة الحالة',
    title: 'منصة تشغيل حدث كاملة، من أول فكرة إلى آخر ضوء على المسرح.',
    lead: [
      '«Tomorrow, Now.» — منصة رقمية متكاملة لإدارة حضور حدث TEDxAlFalah Youth: من الموقع التعريفي واستقبال المتحدثين، إلى نظام تفاعل حي مع الجمهور على المسرح (Live Q&A Wall).',
      'لم نبنِ «موقعاً تعريفياً» فقط، بل منظومة تشغيل كاملة للحدث تعمل من أول التسويق حتى ما بعد نهاية الفعالية.',
    ],
    stats: [
      { value: '20', label: 'صفحة وواجهة لكل لغة' },
      { value: '23', label: 'نقطة API' },
      { value: '5', label: 'واجهات متزامنة لجدار الأسئلة' },
      { value: '871+', label: 'مفتاح ترجمة متطابق' },
      { value: '105/105', label: 'عنصر تحكم مغطى بالاختبارات' },
      { value: '19', label: 'وثيقة تقنية' },
    ],
    tocLabel: 'محتويات الدراسة',
    tagsLabel: 'التقنيات والوسوم',
    tags: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Tailwind CSS v4',
      'next-intl',
      'Sanity CMS',
      'Real-time SSE',
      'Live Q&A',
      'Polls',
      'Analytics Dashboard',
      'Admin Panel',
      'RBAC / JWT',
      'Cloudflare Turnstile',
      'Upstash Redis',
      'Google Sheets API',
      'SMTP',
      'SEO / JSON-LD',
      'PWA',
      'RTL',
      'Three.js',
      'Framer Motion',
      'Playwright',
      'WCAG-minded UX',
    ],
    chapters: [
      {
        id: 'summary',
        number: '01',
        kicker: 'الملخص التنفيذي',
        title: 'منظومة تشغيل كاملة للحدث، لا موقع تعريفي فقط',
        lead: 'تعمل المنظومة من أول التسويق حتى ما بعد نهاية الفعالية، عبر سبعة محاور رئيسية:',
        blocks: [
          {
            kind: 'cards',
            items: [
              {
                title: 'الحضور الرقمي',
                body: 'موقع رسمي ثنائي اللغة (عربي/إنجليزي مع RTL كامل)، بهوية بصرية مميزة وحركة وتفاعل متقدم.',
              },
              {
                title: 'المحتوى',
                body: 'ربط كامل بنظام إدارة محتوى Sanity CMS مع لوحة تحكم مستقلة للعميل وتحديث تلقائي للموقع عند النشر.',
              },
              {
                title: 'المتحدثون',
                body: 'نظام تقديم إلكتروني بمسارين (متحدث شاب / خبير)، تحقق ذكي، إشعارات بريدية فورية، ومزامنة مع Google Sheets.',
              },
              {
                title: 'الإدارة',
                body: 'لوحة إدارة للطلبات بإحصائيات ورسوم بيانية وتصفية وبحث وإرسال قرارات القبول/الرفض وتصدير Excel وصلاحيات متعددة.',
              },
              {
                title: 'التفاعل الحي',
                body: 'جدار أسئلة وأجوبة حي (Live Q&A Wall) بخمس واجهات متزامنة لحظياً: لوحة المشرف، هاتف الحاضر، شاشة العرض الكبيرة، شاشة المتحدث، والاستبيان — مع استفتاءات حية، سحابة كلمات، تحليلات، وتصدير CSV.',
              },
              {
                title: 'الحماية',
                body: 'مصادقة JWT بصلاحيات، Cloudflare Turnstile، تحديد معدل الطلبات (Upstash Redis)، رؤوس أمان وCSP، حماية من XSS وحقن الصيغ، وتخزين ذرّي آمن.',
              },
              {
                title: 'الجودة',
                body: 'منظومة اختبار متعددة الطبقات (وحدة، عقد API، مصفوفة صلاحيات، متصفح آلي، تزامن، حمل، تغطية عناصر) + خطة اختبار يوم الفعالية وتوثيق تشغيلي كامل.',
              },
            ],
          },
          {
            kind: 'kv',
            title: 'بطاقة المشروع',
            columns: 2,
            items: [
              { label: 'العميل / الحدث', value: 'TEDxAlFalah Youth — حدث TEDx شبابي مستقل في أبوظبي' },
              { label: 'الشعار / الثيم', value: '«THE SPARK» — Where every idea begins' },
              { label: 'نوع المشروع', value: 'موقع مؤسسي/تسويقي + منصات تشغيل فعالية + نظام إدارة محتوى' },
              { label: 'اللغات', value: 'العربية (RTL) والإنجليزية (LTR) — تبديل فوري' },
              { label: 'الرابط الرسمي', value: 'www.tedxalfalahyouth.com' },
              {
                label: 'التقنيات الأساسية',
                value: 'Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · next-intl · Sanity CMS · Framer Motion · Three.js · SSE',
              },
              {
                label: 'التكاملات',
                value: 'Sanity · SMTP (Hostinger) · Google Sheets · Cloudflare Turnstile · Upstash Redis · Google Analytics 4 · Platinumlist · Leaflet',
              },
              { label: 'الاستضافة', value: 'Hostinger Node.js (مخرجات standalone) + PM2' },
              {
                label: 'حجم المنظومة',
                value: '20 صفحة/واجهة لكل لغة · 23 نقطة API · 16 مساراً لنظام Q&A · 19 وثيقة تقنية',
              },
            ],
          },
        ],
      },
      {
        id: 'brief',
        number: '02',
        kicker: 'الفكرة والتحدي',
        title: 'الحدث لا يحتاج موقعاً… بل أدوات تدير يومه',
        lead: 'الحدث لا يحتاج موقعاً يعرض التاريخ والمكان فحسب، بل يحتاج أدوات تدير يوم الفعالية نفسه:',
        blocks: [
          {
            kind: 'cards',
            variant: 'steps',
            items: [
              {
                title: 'إقناع الجمهور وجذب الحضور',
                body: 'بهوية بصرية قوية وسرد متكامل للثيم والمتحدثين والأجندة.',
              },
              {
                title: 'استقبال طلبات المتحدثين',
                body: 'بمسارين عمريين مختلفين ولديهما متطلبات نظامية (موافقة ولي الأمر للمتحدث الشاب).',
              },
              {
                title: 'تمكين فريق غير تقني',
                body: 'من تحديث المحتوى دون لمس الكود.',
              },
              {
                title: 'إدارة تفاعل حي أثناء الحفل',
                body: 'بعشرات إلى مئات الحضور: أسئلة تُطرح من الهواتف، تُراجع، تُعرض على الشاشة الكبيرة، وتظهر للمتحدث في الوقت المناسب.',
              },
              {
                title: 'قياس أثر ما بعد الفعالية',
                body: 'عبر تحليلات واستبيان وتصدير بيانات.',
              },
            ],
          },
          {
            kind: 'callout',
            title: 'الحل',
            body: 'منصة واحدة متكاملة، عربية/إنجليزية، تعمل على الاستضافة الحالية للعميل، وبأقل اعتماد ممكن على خدمات خارجية مدفوعة.',
          },
        ],
      },
      {
        id: 'system',
        number: '03',
        kicker: 'ما بنيناه',
        title: 'المنظومة والواجهات',
        lead: 'سبعة أنظمة مترابطة تغطي رحلة الحاضر والمتحدث والمشرف وفريق التنظيم:',
        blocks: [
          {
            kind: 'cards',
            items: [
              {
                title: 'الموقع العام',
                body: 'واجهة تسويقية كاملة باللغتين تعرّف بالحدث والثيم والمتحدثين والفريق والرعاة والأجندة.',
              },
              {
                title: 'نظام التقديم',
                body: 'استمارة متقدمة بمسارين مع تحقق لحظي وإشعارات بريدية وحفظ تلقائي في Google Sheets.',
              },
              {
                title: 'لوحة إدارة الطلبات',
                body: 'لوحة تحكم للمشرفين بصلاحيات، إحصائيات، رسوم بيانية، قرارات وإيميلات وتصدير Excel.',
              },
              {
                title: 'جدار الأسئلة الحي',
                body: 'نظام متكامل ومنفصل بخمس واجهات، بث لحظي SSE، تحكم كامل للمشرف، وتحكم دقيق في ظهور كل سؤال على كل شاشة.',
              },
              {
                title: 'الاستبيان والتحليلات',
                body: 'استبيان ما بعد الفعالية (NPS + تقييم + تعليق) ولوحة تحليلات حية للأسئلة والاستفتاءات والحضور.',
              },
              {
                title: 'إدارة المحتوى',
                body: 'Sanity Studio مستقل بأنواع محتوى منظمة، وربط Webhook لإعادة توليد الصفحات تلقائياً.',
              },
              {
                title: 'التكاملات والحماية',
                body: 'بريد SMTP، Turnstile، Rate Limiting، JWT، CORS، تعقيم، رؤوس أمان، وسياسات Fail-Safe.',
              },
            ],
          },
          {
            kind: 'table',
            title: 'الصفحات والواجهات (عربي/إنجليزي)',
            head: ['الصفحة', 'المسار', 'أبرز المحتويات والمزايا'],
            rows: [
              [
                'الرئيسية',
                '/',
                'Hero بآلة كاتبة متحركة، عدّاد تنازلي Flip Clock، كرة أرضية ثلاثية الأبعاد، قسم الثيم «THE SPARK»، عن الحدث، أبرز المحطات، لمحة عن الفريق والمتحدثين والرعاة، دعوة للتقديم (تُظهر/تُخفى بمفتاح)، ونموذج تواصل.',
              ],
              ['المتحدثون', '/speakers', 'شبكة المتحدثين مع صور ونبذات وبطاقة تفصيلية (Modal)، وترتيب حسب الموجات المعلنة.'],
              ['الفريق', '/team', 'بطاقات أعضاء الفريق التنظيمي بصور ومعالجة ذكية للأبعاد.'],
              ['الرعاة', '/sponsors', 'جدار شعارات الرعاة بصورة ثابتة أنيقة.'],
              [
                'الأجندة',
                '/schedule',
                'جدول يوم الفعالية التفاعلي (الجلسات، الأوقات، التصنيفات) بمصدر بيانات واحد قابل للتحديث.',
              ],
              ['الخط الزمني', '/timeline', 'رحلة الحدث/المشروع عبر مراحله الزمنية.'],
              [
                'التقديم',
                '/apply',
                'استمارة المتحدثين بمسارين + شرح الشروط + الأسئلة الشائعة + إغلاق تلقائي عند انتهاء الموعد.',
              ],
              [
                'التذاكر',
                '/tickets',
                'معلومات التذاكر وزر الشراء الخارجي عبر Platinumlist (بلا دفع داخل الموقع) + صفحتا نجاح/إلغاء.',
              ],
              ['الشكر', '/thank-you', 'صفحة تأكيد بعد إرسال الفورم.'],
              ['المشاركة الحية', '/live', 'واجهة الحاضر في جدار الأسئلة (تفاصيل في قسم جدار الأسئلة الحي).'],
              ['شاشة العرض', '/live/screen', 'شاشة المسرح الكبيرة (وضع عرض كامل Full-Screen).'],
              ['شاشة المتحدث', '/live/speaker', 'واجهة المتحدث على المنصة (وضع عرض كامل).'],
              ['الاستبيان', '/live/survey', 'استبيان ما بعد الفعالية.'],
              ['لوحة الأسئلة', '/admin/live', 'لوحة تحكم جدار الأسئلة.'],
              ['لوحة الطلبات', '/admin/applications', 'إدارة طلبات المتحدثين.'],
              [
                'صفحات جاهزة (مخفية حالياً)',
                '/venue · /activations',
                'صفحات المكان والتجارب جاهزة في الكود ومخفية بقرار العميل، تُفعَّل عند الحاجة.',
              ],
            ],
          },
          {
            kind: 'list',
            title: 'مزايا الواجهة العامة',
            columns: 2,
            items: [
              'ثنائية اللغة الكاملة مع 871+ مفتاح ترجمة متطابق بين اللغتين، وتبديل لغة يحافظ على سياق الصفحة.',
              'خطوط محلية 100% (Inter + Noto Kufi Arabic) — لا اتصال بـ Google Fonts، سرعة أعلى وخصوصية أفضل.',
              'تفاعل بصري متقدم: Framer Motion، تأثيرات كتابة، كرة أرضية ثلاثية الأبعاد، خريطة، شريط تقدّم قراءة، انتقالات صفحات، وحركات مرتبطة بالتمرير.',
              'هوية PWA: أيقونات وsite.webmanifest وService Worker بكاش آمن.',
              'SEO متقدم: Metadata لكل صفحة، JSON-LD (Event / Organization / WebSite / FAQ / Breadcrumbs)، Sitemap، Robots، وhreflang للغتين، مع تكامل Google Analytics 4.',
            ],
          },
        ],
      },
      {
        id: 'applications',
        number: '04',
        kicker: 'المتحدثون والإدارة',
        title: 'نظام التقديم ولوحة إدارة الطلبات',
        lead: 'مسار متكامل من استمارة المتقدم حتى قرار القبول أو الرفض وتصدير البيانات:',
        blocks: [
          {
            kind: 'list',
            title: 'استمارة التقديم (المسار العام)',
            items: [
              'مساران: «متحدث شاب» (Young Speaker) و«خبير» (Expert) بحقول وشروط خاصة بكل مسار.',
              'تحقق ذكي عبر Zod: حدود الكلمات (ملخص الفكرة ≤ 300 كلمة، لماذا تهمك ≤ 150)، العمر، الحقول الإلزامية، الموافقة على الشروط.',
              'موافقة ولي الأمر إلزامية للمتحدث الشاب، وبيانات المؤسسة/مجال العمل إلزامية للخبير.',
              'موعد إغلاق تلقائي يُدار من مصدر واحد قابل للضبط بالبيئة.',
              'حماية من البوتات عبر Turnstile + تحديد معدل الطلبات.',
              'إشعارات بريدية فورية عبر SMTP العميل: إيميل تأكيد أنيق للمتقدم + إشعار إداري تفصيلي يصل إلى صندوقين معاً (apply@ و marhaba@).',
              'حفظ تلقائي في Google Sheets (صف كامل البيانات) — وفشل الحفظ لا يُسقط الطلب (قناة الإيميل تبقى الضمان).',
              'رسائل خطأ واضحة لكل حالة (انتهاء الموعد، حد الطلبات، خطأ تحقق، إلخ).',
            ],
          },
          {
            kind: 'list',
            title: 'لوحة إدارة الطلبات (/admin/applications)',
            items: [
              'دخول آمن بكلمة مرور + JWT بصلاحيات (admin / viewer) مع إمكانية تغيير كلمة المرور.',
              'مؤشرات إحصائية: إجمالي الطلبات، الجديد، المقبول، المرفوض، توزيع المسارات.',
              'رسوم بيانية للاتجاه اليومي، مصادر الطلبات، ومقارنة المسارات.',
              'بحث وتصفية متعددة: بالاسم/البريد/الهاتف، حسب المسار، الحالة، والفترة الزمنية.',
              'بطاقة تفاصيل الطلب بكل الحقول مع الملاحظات الداخلية.',
              'إدارة الحالة (تحديث جماعي أو فردي) وإرسال إيميلات القرار (قبول/رفض) مع تتبّع تاريخ الإرسال.',
              'تصدير Excel (xlsx) لكل الطلبات.',
              'تحديث تلقائي كل 15 ثانية مع إيقاف ذكي عند إخفاء التبويب.',
              'أدوار وصلاحيات: واجهة مقيدة للعرض فقط، و503/429 برسائل واضحة عند الضغط أو الصيانة.',
            ],
          },
        ],
      },
      {
        id: 'live-qa',
        number: '05',
        kicker: 'النظام الأبرز',
        title: 'جدار الأسئلة الحية (Live Q&A Wall)',
        lead: 'نظام تفاعلي كامل يعمل أثناء الفعالية، مبني على بث لحظي (SSE) مع بديل استطلاع دوري تلقائي، ولا يحتاج قاعدة بيانات خارجية — بياناته ملفات JSON على خادم العميل بكتابة ذرّية وقفل تسلسلي، ويضم 16 مسار API خاصاً به.',
        blocks: [
          {
            kind: 'cards',
            title: 'الواجهات الخمس المتزامنة',
            items: [
              {
                title: 'هاتف الحاضر — /live',
                body: 'الانضمام بالاسم، طرح الأسئلة (باسم أو مجهول)، التصويت على الأسئلة، المشاركة في الاستفتاءات، الإجابة المفتوحة على الأسئلة، ومتابعة حالة سؤاله لحظياً.',
              },
              {
                title: 'شاشة العرض — /live/screen',
                body: 'عرض الأسئلة على المسرح بأحجام كبيرة، تدوير تلقائي للأسئلة المؤهلة، أو تثبيت يدوي، سحابة كلمات، نتائج استفتاء، QR للانضمام، وإحصائيات المشاركين.',
              },
              {
                title: 'شاشة المتحدث — /live/speaker',
                body: 'قائمة الأسئلة المعتمدة غير المجابة فقط، تنقّل يدوي، زر «تمت الإجابة»، إظهار الإجابات المعتمدة للمتحدث وحده، وإمكانية إيقاف الشاشة من اللوحة.',
              },
              {
                title: 'لوحة الإدارة — /admin/live',
                body: 'إنشاء وإدارة الجلسات، مراجعة الأسئلة واعتمادها/رفضها، تمييزها، التحكم الدقيق بظهورها على كل سطح، إدارة الاستفتاءات، أسئلة من فريق التنظيم، تحليلات، تصدير CSV، وصندوق الاستبيان.',
              },
              {
                title: 'الاستبيان — /live/survey',
                body: 'استبيان ما بعد الفعالية: NPS (0–10) + تقييم بالنجوم + تعليق، مرّة واحدة لكل حاضر.',
              },
            ],
          },
          {
            kind: 'cards',
            variant: 'steps',
            title: 'رحلة الحاضر (Attendee Journey)',
            items: [
              {
                title: 'انضمام',
                body: 'بالاسم (حتى 60 حرفاً) مع هوية قابلة للاستعادة بعد تحديث الصفحة (reclaim token) — لا حضور مكرر.',
              },
              {
                title: 'طرح سؤال',
                body: 'حتى 300 حرف مع خيار مجهول الهوية، وتصنيف اختياري، وكشف تلقائي للأسئلة المكررة/الشبيهة (تشابه ≥ 75%) دون إزعاج.',
              },
              {
                title: 'متابعة الحالة لحظياً',
                body: '«قيد المراجعة» ← «مُعتمد» أو «لم يُعتمد» دون تحديث الصفحة.',
              },
              {
                title: 'التصويت',
                body: 'على الأسئلة المعتمدة (تصويت وسحب تصويت) دون تكرار.',
              },
              {
                title: 'إجابة مفتوحة',
                body: 'يمكن للحاضر إضافة إجابة على سؤال معتمد (مع حصة محددة وتعديل الإجابة) تُرفع للمتحدث بعد الاعتماد.',
              },
              {
                title: 'استفتاءات حية',
                body: 'تصويت واحد لكل حاضر، والنتائج لا تظهر إلا بقرار المشرف.',
              },
              {
                title: 'سلوك شبكة متين',
                body: 'تنبيه واضح عند انقطاع الاتصال، عدم فقدان الهوية/الأسئلة، وعودة تلقائية.',
              },
            ],
          },
          {
            kind: 'list',
            title: 'أدوات المشرف',
            items: [
              'جلسات متعددة: إنشاء/تفعيل/إيقاف/حذف، جلسة نشطة واحدة فقط، وتبديل فوري بينها.',
              'مراجعة قبل النشر: لا يظهر أي سؤال للجمهور أو الشاشة قبل الاعتماد.',
              'تمييز (Featured) وتعليم كمجاب (Answered) ورفض/اعتماد.',
              'فصل الظهور الثلاثي لكل سؤال: إخفاء عن الجمهور فقط (يبقى على الشاشة)، إخفاء عن البروجكتور (يسقط من الشاشة، وإذا كان مثبّتاً تعود الشاشة لوضع الانتظار)، إخفاء عن المتحدث فقط.',
              'تحكم بشاشة العرض: وضع تلقائي (دوران كل ~7 ثوانٍ)، تثبيت سؤال، «التالي/السابق»، وضع يدوي، وسحابة كلمات.',
              'استفتاءات: إنشاء 2–6 خيارات (عربي/إنجليزي)، بدء/إيقاف، إظهار/إخفاء النتائج، حذف — مع منع التصويت المزدوج.',
              'أسئلة فريق التنظيم: تُنشر معتمدة فوراً وبشارة المصدر، مع خيار وضعها مباشرة على الشاشة.',
              'إدارة الإجابات: اعتماد أو رفض إجابات الحضور المفتوحة.',
              'تحليلات حية: إجمالي الأسئلة/المعتمد/الأصوات/الحضور، التصنيفات، المشاعر (تحليل تلقائي إيجابي/محايد/سلبي)، التوزيع الزمني، وأعلى الأسئلة.',
              'تصدير CSV آمن (حماية من حقن الصيغ في Excel) بترويسة Authorization لا في الرابط.',
              'صندوق الاستبيان: استعراض ردود NPS والتقييمات والتعليقات.',
            ],
          },
          {
            kind: 'list',
            title: 'التصميم التقني والموثوقية',
            columns: 2,
            items: [
              'تزامن لحظي: Server-Sent Events (SSE) بترويسات منع التخزين المؤقت + fallback polling.',
              'تخزين ذرّي: كتابة عبر ملف مؤقت ثم إعادة تسمية + قفل كتابة، يعمل عبر عدة عمليات/عمليات PM2 (تم اختباره تحت تزامن متعدد العمليات).',
              'فصل البيانات العامة عن الإدارية: اللقطة العامة لا تسرّب أي حقول إدارية أو محتوى معلّق/مرفوض أو أسرار الجلسة.',
              'عزل بيانات الإنتاج: QA_DATA_DIR إلزامي في الإنتاج (حارس يمنع الكتابة داخل مجلد البناء)، ونسخ احتياطية من ملفي البيانات.',
              'تحمل الأخطاء: رسائل HTTP واضحة، idempotency للنقر المزدوج، تعامل هادئ مع 401/409/429.',
              'حماية: JWT (مدة افتراضية 12 ساعة قابلة للضبط) + أدوار، Turnstile على نقاط الحضور/الأسئلة/التصويت/الاستبيان، Rate Limiting لكل نقطة، تحقق من الأصل (CORS)، تعقيم النصوص ضد XSS.',
            ],
          },
        ],
      },
      {
        id: 'content',
        number: '06',
        kicker: 'المحتوى والتكاملات',
        title: 'إدارة المحتوى — Sanity CMS والتكاملات الخارجية',
        lead: 'الفريق يحدّث المحتوى بنفسه دون كود، والمنظومة مربوطة بتسع تكاملات خارجية اختيرت لتقليل الاعتماد على الخدمات المدفوعة:',
        blocks: [
          {
            kind: 'list',
            title: 'Sanity CMS',
            columns: 2,
            items: [
              'Sanity Studio مستقل (مجلد studio/) بنفس هوية الموقع، منشور على نطاق Studio أو يُشغَّل محلياً.',
              'أنواع محتوى منظمة: المتحدثون (بموجات إعلان)، الفريق، الرعاة، الفعاليات/الجلسات، معرض الصور، ونوع تحكم eventInfo (التاريخ، المكان، ومفاتيح إظهار المتحدثين/الرعاة/الفريق).',
              'قراءة عبر CDN مع معالجة الصور وتحسين أبعادها.',
              'فشل آمن (Fail-Safe): غياب المحتوى أو إعدادات Sanity لا يُعطل الموقع — أقسام فارغة تُخفى بأناقة.',
              'Webhook لإبطال الكاش: عند نشر/تعديل المحتوى في Studio يُستدعى /api/revalidate محمي بسر، فتتحدث الصفحات المتأثرة تلقائياً.',
              'صفر اعتماد على المطور: الفريق يحدّث المحتوى بنفسه دون كود.',
            ],
          },
          {
            kind: 'table',
            title: 'التكاملات الخارجية',
            head: ['التكامل', 'الوظيفة', 'ملاحظات'],
            rows: [
              ['Sanity CMS', 'مصدر المحتوى الديناميكي', 'قراءة CDN + Webhook revalidate'],
              ['SMTP Hostinger', 'إيميلات التقديم والتواصل والإشعارات الإدارية', 'موثّق SPF/DKIM/DMARC، فوري من دومين العميل'],
              ['Google Sheets', 'تخزين طلبات المتحدثين', 'Service Account، 18 عموداً، فشل الحفظ غير قاتل'],
              ['Cloudflare Turnstile', 'مكافحة البوتات في الفورمات وQ&A', 'Fail-Closed في الإنتاج (لا تمرير بدون مفاتيح)'],
              ['Upstash Redis', 'تحديد معدل الطلبات', 'سياسات لكل نقطة (تسجيل دخول، فورمات، Q&A)'],
              ['Google Analytics 4', 'قياس الزيارات', 'يُحمَّل في الإنتاج فقط'],
              ['Platinumlist', 'بيع التذاكر خارجياً', 'زر شراء خارجي، لا دفع داخل الموقع'],
              ['Leaflet / خرائط', 'عرض موقع الفعالية', 'خطوط وخرائط محلية/آمنة حسب CSP'],
            ],
          },
        ],
      },
      {
        id: 'security',
        number: '07',
        kicker: 'الأمان والأداء',
        title: 'الأمان والموثوقية وتجربة المستخدم',
        blocks: [
          {
            kind: 'list',
            title: 'الأمان والموثوقية',
            items: [
              'رؤوس أمان وCSP صارمة في next.config.ts (قائمة بيضاء للمصادر، حماية من التضمين والتطفل).',
              'مصادقة إدارية: JWT موقّع (jose) مع tokenVersion لإبطال التوكنات، أدوار admin/viewer، وحد لمعدل محاولات الدخول.',
              'حماية الفورمات: Turnstile + Rate Limiting + تحقق Zod + تعقيم + CORS/Origin allowlist.',
              'سياسة واضحة للفشل: Turnstile في الإنتاج Fail-Closed، وبقية التكاملات Fail-Safe حتى لا يتوقف الموقع/الفعالية بسبب خدمة خارجية.',
              'تخزين متين: JSON ذرّي بلا فقدان جزئي، قفل كتابة، وحارس مسار إنتاجي.',
              'البيانات الحساسة: لا أسرار في المتصفح، التوكنات في Session Storage/ترويسات، التصدير محمي، والفرونت إند لا يعرض حقولاً إدارية.',
            ],
          },
          {
            kind: 'list',
            title: 'تجربة المستخدم والتصميم والأداء',
            items: [
              'هوية بصرية مميزة: ثيم داكن/فاتح متوازن، تباين مدروس، خطوط محلية، وحركة مقصودة تخدم السرد لا تزاحمه.',
              'RTL كامل: ليس انعكاساً آلياً فقط — تخطيط واتجاهات وأيقونات وأرقام مدروسة.',
              'الأداء: خطوط محلية، صور عبر Sanity CDN، مخرجات Next.js standalone، تقليل الطلبات الخارجية، PWA، وبث SSE خفيف بدل WebSocket.',
              'الوصولية: بنية عناوين دلالية، aria-labels، تركيز واضح، حركة قابلة للتخفيف.',
              'SEO: Metadata لكل صفحة + Open Graph + JSON-LD شامل + Sitemap/Robots + hreflang + GA4.',
            ],
          },
        ],
      },
      {
        id: 'quality',
        number: '08',
        kicker: 'الجودة والاختبارات',
        title: 'جودة ليست شعاراً: كل طبقة مغطاة باختبار',
        blocks: [
          {
            kind: 'table',
            title: 'طبقات الاختبار والنتائج',
            head: ['الطبقة', 'التغطية', 'النتيجة المحققة'],
            rows: [
              ['مفاتيح الترجمة (i18n)', 'تطابق مفاتيح AR/EN', '871 مفتاحاً متطابقاً'],
              ['الوحدة (Unit)', 'منطق الخدمة، التخزين، التطبيع، كشف التكرار، المشاعر', '134/134'],
              ['عقد API (Contract)', 'شكل الاستجابات والترويسات والحماية', '31/31'],
              ['مصفوفة الصلاحيات (Matrix)', 'كل دور × كل نقطة × كل حالة', '138/138'],
              ['الجناح الكامل للـ API', '16 قسماً وظيفياً (جلسات، أسئلة، ظهور، polls، SSE، إجابات، تحليلات، تصدير…)', 'مغطى بالكامل'],
              ['تغطية عناصر التحكم', 'ربط كل عنصر تحكم في اللوحة باختبار', '105/105 عنصراً، صفر فجوات'],
              ['متصفح آلي (Playwright)', '7 أجنحة: الحلقة الكاملة، الأسطح الثلاثة، شاشات المسرح، شاشة المتحدث، الاستبيان، الحماية', 'مجتازة'],
              ['التزامن متعدد العمليات (Cluster)', 'عمليتان خادم على نفس مخزن البيانات', 'لا فقدان/تعارض'],
              ['حمل (Load/Soak)', '40 مستخدماً متزامناً لمدة 30 ثانية', 'جاهز للتشغيل'],
              ['الفحص الساكن', 'TypeScript + ESLint', 'صفر أخطاء'],
              ['البناء الإنتاجي', 'next build', 'ناجح'],
              [
                'خطة يوم الفعالية',
                '7 أجزاء: جاهزية بيئية، فحوص آلية، مصفوفة يدوية، بروفة كاملة، تدريبات فشل واسترداد، تحقق إنتاج، ما بعد الفعالية',
                'موثّقة بالكامل',
              ],
            ],
          },
          {
            kind: 'callout',
            body: 'التغطية ليست شعاراً: كل زر ونافذة وتبويب في لوحة Q&A له اختبار آلي يمتد من منطق الخادم إلى المتصفح الحقيقي، مع خطة تشغيل يومية وتدريبات أعطال (انقطاع شبكة، تلف ملف بيانات، قفل، إلخ).',
          },
        ],
      },
      {
        id: 'delivery',
        number: '09',
        kicker: 'التسليم والقيمة',
        title: 'التوثيق والتسليم والقيمة للعميل',
        blocks: [
          {
            kind: 'list',
            title: 'التوثيق والتسليم',
            items: [
              '19 وثيقة تقنية تغطي: النظرة العامة، البنية، التثبيت والمتغيرات، إدارة المحتوى، الفورمات والبريد، الأمان، SEO، النشر والاستضافة، دليل التشغيل، استكشاف الأخطاء، الاختبارات، التسليم، مسارات البريد، نظام Q&A، خطط الاختبار، التحليل التنافسي، وخطة يوم الفعالية.',
              'دليل مستخدم عربي مصوّر لنظام Q&A (HTML + PDF) للمشرفين والحضور والمتحدثين.',
              'قالب بيئة .env.local.example بشرح لكل متغير.',
              'أوامر تشغيل واختبار جاهزة عبر npm (verify:qa, test:qa:*) لفحص المنظومة قبل أي نشر، وخطة تسليم وتشغيل تتيح لفريق العميل إدارة الحدث يومياً بلا مطور.',
            ],
          },
          {
            kind: 'cards',
            title: 'القيمة التي يحصل عليها العميل',
            items: [
              {
                title: 'منصة واحدة لكل شيء',
                body: 'الموقع، التقديم، المحتوى، التذاكر، التفاعل الحي، والتحليلات.',
              },
              {
                title: 'تكلفة تشغيل منخفضة',
                body: 'لا قاعدة بيانات مدفوعة لنظام Q&A (تخزين ملفات على خادم العميل) وبريد عبر SMTP الدومين نفسه.',
              },
              {
                title: 'استقلالية كاملة',
                body: 'المحتوى من Sanity، والواجهات العربية/الإنجليزية، والتفعيل بمفاتيح دون مطور.',
              },
              {
                title: 'جاهزية ليوم الفعالية',
                body: 'نظام Q&A مُحكَم بتدريبات فشل، يدعم عدة جلسات، ويتحمل التزامن.',
              },
              {
                title: 'بيانات قابلة للقياس',
                body: 'تحليلات حية، تصدير CSV/Excel، واستبيان ما بعد الفعالية.',
              },
              {
                title: 'أمان بمستوى إنتاجي',
                body: 'يحمي بيانات المتقدمين (بما فيهم القُصّر) وحضور الفعالية.',
              },
              {
                title: 'قابلية التوسع',
                body: 'إضافة جلسات/استفتاءات/صفحات مستقبلية دون إعادة بناء.',
              },
            ],
          },
        ],
      },
    ],
  },

  en: {
    label: 'Case study',
    title: 'A complete event operating system, from the first idea to the last light on stage.',
    lead: [
      '"Tomorrow, Now." — an integrated digital platform for TEDxAlFalah Youth: from the marketing website and speaker applications to a real-time audience interaction system on stage (Live Q&A Wall).',
      'We did not build a brochure website. We built a complete event operating system that runs from the first marketing push to long after the final session.',
    ],
    stats: [
      { value: '20', label: 'pages & interfaces per language' },
      { value: '23', label: 'API endpoints' },
      { value: '5', label: 'synchronised Live Q&A surfaces' },
      { value: '871+', label: 'matching translation keys' },
      { value: '105/105', label: 'UI controls covered by tests' },
      { value: '19', label: 'technical documents' },
    ],
    tocLabel: 'Inside the case study',
    tagsLabel: 'Stack & tags',
    tags: [
      'Next.js 16',
      'React 19',
      'TypeScript',
      'Tailwind CSS v4',
      'next-intl',
      'Sanity CMS',
      'Real-time SSE',
      'Live Q&A',
      'Polls',
      'Analytics Dashboard',
      'Admin Panel',
      'RBAC / JWT',
      'Cloudflare Turnstile',
      'Upstash Redis',
      'Google Sheets API',
      'SMTP',
      'SEO / JSON-LD',
      'PWA',
      'RTL',
      'Three.js',
      'Framer Motion',
      'Playwright',
      'WCAG-minded UX',
    ],
    chapters: [
      {
        id: 'summary',
        number: '01',
        kicker: 'Executive summary',
        title: 'An event operating system, not just a website',
        lead: 'The platform runs from the first marketing push to long after the event ends, across seven connected pillars:',
        blocks: [
          {
            kind: 'cards',
            items: [
              {
                title: 'Digital presence',
                body: 'An official bilingual website (Arabic/English with full RTL), a distinctive visual identity, and advanced motion and interaction.',
              },
              {
                title: 'Content',
                body: 'Full integration with Sanity CMS, an independent client dashboard, and automatic site updates on publish.',
              },
              {
                title: 'Speakers',
                body: 'An electronic application system with two tracks (Young Speaker / Expert), smart validation, instant email notifications, and Google Sheets sync.',
              },
              {
                title: 'Administration',
                body: 'An applications dashboard with statistics, charts, filtering and search, accept/reject decisions and emails, Excel export, and multi-role permissions.',
              },
              {
                title: 'Live engagement',
                body: 'A real-time Live Q&A Wall with five synchronised surfaces: moderation panel, attendee phone, stage screen, speaker screen, and survey — with live polls, a word cloud, analytics, and CSV export.',
              },
              {
                title: 'Security',
                body: 'Role-based JWT authentication, Cloudflare Turnstile, rate limiting (Upstash Redis), security headers and CSP, XSS and formula-injection protection, and safe atomic storage.',
              },
              {
                title: 'Quality',
                body: 'A multi-layer testing suite (unit, API contract, permissions matrix, browser automation, concurrency, load, control coverage) plus an event-day test plan and complete operational documentation.',
              },
            ],
          },
          {
            kind: 'kv',
            title: 'Project card',
            columns: 2,
            items: [
              { label: 'Client / event', value: 'TEDxAlFalah Youth — an independent youth TEDx event in Abu Dhabi' },
              { label: 'Theme / tagline', value: '"THE SPARK" — Where every idea begins' },
              {
                label: 'Project type',
                value: 'Corporate/marketing website + event operations platforms + content management system',
              },
              { label: 'Languages', value: 'Arabic (RTL) and English (LTR) — instant switching' },
              { label: 'Official website', value: 'www.tedxalfalahyouth.com' },
              {
                label: 'Core technologies',
                value: 'Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · next-intl · Sanity CMS · Framer Motion · Three.js · SSE',
              },
              {
                label: 'Integrations',
                value: 'Sanity · SMTP (Hostinger) · Google Sheets · Cloudflare Turnstile · Upstash Redis · Google Analytics 4 · Platinumlist · Leaflet',
              },
              { label: 'Hosting', value: 'Hostinger Node.js (standalone output) + PM2' },
              {
                label: 'System scale',
                value: '20 pages/interfaces per language · 23 API endpoints · 16 Q&A routes · 19 technical documents',
              },
            ],
          },
        ],
      },
      {
        id: 'brief',
        number: '02',
        kicker: 'The brief',
        title: 'An event does not need a website — it needs tools that run its day',
        lead: 'The event did not need a site that only lists the date and venue. It needed tools that run the event day itself:',
        blocks: [
          {
            kind: 'cards',
            variant: 'steps',
            items: [
              {
                title: 'Convince the audience and drive attendance',
                body: 'With a strong visual identity and a complete narrative for the theme, speakers, and agenda.',
              },
              {
                title: 'Receive speaker applications',
                body: 'Across two age tracks with different statutory requirements (guardian consent for young speakers).',
              },
              {
                title: 'Empower a non-technical team',
                body: 'To update content without touching code.',
              },
              {
                title: 'Manage live engagement during the show',
                body: 'With tens to hundreds of attendees: questions submitted from phones, moderated, shown on the big screen, and surfaced to the speaker at the right moment.',
              },
              {
                title: 'Measure post-event impact',
                body: 'Through analytics, a survey, and data export.',
              },
            ],
          },
          {
            kind: 'callout',
            title: 'The solution',
            body: "One integrated Arabic/English platform that runs on the client's existing hosting with minimal reliance on paid external services.",
          },
        ],
      },
      {
        id: 'system',
        number: '03',
        kicker: 'What we built',
        title: 'The system and its surfaces',
        lead: 'Seven connected systems covering the journey of attendees, speakers, moderators, and the organising team:',
        blocks: [
          {
            kind: 'cards',
            items: [
              {
                title: 'Public website',
                body: 'A complete bilingual marketing front that presents the event, theme, speakers, team, sponsors, and agenda.',
              },
              {
                title: 'Application system',
                body: 'An advanced two-track form with live validation, email notifications, and automatic saving to Google Sheets.',
              },
              {
                title: 'Applications dashboard',
                body: 'An admin panel with permissions, statistics, charts, decisions and emails, and Excel export.',
              },
              {
                title: 'Live Q&A Wall',
                body: 'A standalone system with five surfaces, real-time SSE streaming, full moderator control, and per-screen visibility control for every question.',
              },
              {
                title: 'Survey and analytics',
                body: 'A post-event survey (NPS + rating + comment) and a live analytics dashboard for questions, polls, and attendance.',
              },
              {
                title: 'Content management',
                body: 'An independent Sanity Studio with structured content types and a Webhook that regenerates pages automatically.',
              },
              {
                title: 'Integrations and protection',
                body: 'SMTP email, Turnstile, rate limiting, JWT, CORS, sanitisation, security headers, and fail-safe policies.',
              },
            ],
          },
          {
            kind: 'table',
            title: 'Pages and interfaces (Arabic / English)',
            head: ['Page', 'Route', 'Highlights'],
            rows: [
              [
                'Home',
                '/',
                'Hero with a typewriter effect, Flip Clock countdown, 3D globe, "THE SPARK" theme section, about the event, key milestones, a glimpse of the team, speakers and sponsors, an apply call-to-action (shown/hidden with a flag), and a contact form.',
              ],
              ['Speakers', '/speakers', 'Speaker grid with photos, bios, and a detailed modal card, ordered by announcement wave.'],
              ['Team', '/team', 'Organising team cards with photos and smart aspect-ratio handling.'],
              ['Sponsors', '/sponsors', 'An elegant static sponsor logo wall.'],
              [
                'Schedule',
                '/schedule',
                'An interactive event-day agenda (sessions, times, categories) driven by a single updatable data source.',
              ],
              ['Timeline', '/timeline', 'The event/project journey through its milestones.'],
              [
                'Apply',
                '/apply',
                'Two-track speaker application form, requirements, FAQ, and automatic closing when the deadline passes.',
              ],
              [
                'Tickets',
                '/tickets',
                'Ticket information and an external purchase button via Platinumlist (no on-site payment) plus success/cancel pages.',
              ],
              ['Thank you', '/thank-you', 'A confirmation page after submitting the form.'],
              ['Live participation', '/live', 'The attendee interface for the Q&A wall (details in the Live Q&A chapter).'],
              ['Stage screen', '/live/screen', 'The big stage screen in full-screen presentation mode.'],
              ['Speaker screen', '/live/speaker', 'The on-stage speaker interface in full-screen presentation mode.'],
              ['Survey', '/live/survey', 'The post-event survey.'],
              ['Q&A admin', '/admin/live', 'The Live Q&A Wall control panel.'],
              ['Applications admin', '/admin/applications', 'Speaker application management.'],
              [
                'Ready pages (currently hidden)',
                '/venue · /activations',
                'Venue and activations pages are built and hidden by client decision, ready to enable when needed.',
              ],
            ],
          },
          {
            kind: 'list',
            title: 'Public interface advantages',
            columns: 2,
            items: [
              'Complete bilingual experience with 871+ matching translation keys, and language switching that preserves the page context.',
              '100% local fonts (Inter + Noto Kufi Arabic) — no Google Fonts requests, faster loading and better privacy.',
              'Advanced visual interaction: Framer Motion, typewriter effects, a 3D globe, map, reading progress bar, page transitions, and scroll-linked motion.',
              'PWA identity: icons, site.webmanifest, and a Service Worker with safe caching.',
              'Advanced SEO: per-page metadata, JSON-LD (Event / Organization / WebSite / FAQ / Breadcrumbs), Sitemap, Robots, hreflang for both languages, and Google Analytics 4.',
            ],
          },
        ],
      },
      {
        id: 'applications',
        number: '04',
        kicker: 'Speakers & admin',
        title: 'Speaker applications and the admin dashboard',
        lead: 'One connected flow from the applicant form to the accept/reject decision and data export:',
        blocks: [
          {
            kind: 'list',
            title: 'Application form (public track)',
            items: [
              'Two tracks: "Young Speaker" and "Expert", each with its own fields and requirements.',
              'Smart validation with Zod: word limits (idea summary ≤ 300 words, why it matters ≤ 150), age, required fields, and terms consent.',
              'Guardian consent is mandatory for Young Speakers; organisation/work-field details are mandatory for Experts.',
              'Automatic closing date managed from a single environment-configurable source.',
              'Bot protection via Turnstile + rate limiting.',
              'Instant email notifications via the client SMTP: a polished confirmation email to the applicant + a detailed admin notification delivered to two inboxes (apply@ and marhaba@).',
              'Automatic save to Google Sheets (a full data row) — a Sheets failure never drops the application, because email remains the guarantee.',
              'Clear error messages for every case (deadline passed, rate limit, validation error, etc.).',
            ],
          },
          {
            kind: 'list',
            title: 'Applications dashboard (/admin/applications)',
            items: [
              'Secure password login + role-based JWT (admin / viewer) with password change support.',
              'Summary metrics: total applications, new, accepted, rejected, and track distribution.',
              'Charts for daily trend, application sources, and track comparison.',
              'Multi-field search and filters: name/email/phone, track, status, and date range.',
              'A full application detail card with every field and internal notes.',
              'Status management (bulk or single) and decision emails (accept/reject) with send-history tracking.',
              'Excel (xlsx) export for all applications.',
              'Auto-refresh every 15 seconds, smartly paused when the tab is hidden.',
              'Roles and permissions: a read-only restricted view, and clear 503/429 messages under pressure or maintenance.',
            ],
          },
        ],
      },
      {
        id: 'live-qa',
        number: '05',
        kicker: 'The flagship system',
        title: 'The Live Q&A Wall',
        lead: 'A complete interactive system that runs during the event, built on real-time Server-Sent Events (SSE) with an automatic polling fallback, and with no external database — its data lives in atomic JSON files on the client server behind a sequential write lock. It includes 16 dedicated API routes.',
        blocks: [
          {
            kind: 'cards',
            title: 'Five synchronised surfaces',
            items: [
              {
                title: 'Attendee phone — /live',
                body: 'Join with a name, submit questions (named or anonymous), vote on questions, join polls, add open answers, and follow the live status of their question.',
              },
              {
                title: 'Stage screen — /live/screen',
                body: 'Large-format question display for the stage, automatic rotation of eligible questions or manual pinning, word cloud, poll results, a join QR code, and participant stats.',
              },
              {
                title: 'Speaker screen — /live/speaker',
                body: 'Only approved, unanswered questions; manual navigation, a "Mark as answered" button, approved answers visible only to the speaker, and the ability to stop the screen from the dashboard.',
              },
              {
                title: 'Admin panel — /admin/live',
                body: 'Create and manage sessions, review and approve/reject questions, feature them, control their visibility on each surface, manage polls, organisation-team questions, analytics, CSV export, and the survey inbox.',
              },
              {
                title: 'Survey — /live/survey',
                body: 'Post-event survey: NPS (0–10) + star rating + comment, once per attendee.',
              },
            ],
          },
          {
            kind: 'cards',
            variant: 'steps',
            title: 'Attendee journey',
            items: [
              {
                title: 'Join',
                body: 'With a name (up to 60 characters) and an identity recoverable after a page refresh (reclaim token) — no duplicate attendance.',
              },
              {
                title: 'Submit a question',
                body: 'Up to 300 characters, optional anonymity, an optional category, and automatic detection of duplicate/similar questions (similarity ≥ 75%) without interrupting the attendee.',
              },
              {
                title: 'Follow status live',
                body: '"Under review" → "Approved" or "Not approved" without refreshing the page.',
              },
              {
                title: 'Vote',
                body: 'On approved questions (vote and withdraw) without duplicates.',
              },
              {
                title: 'Open answer',
                body: 'Attendees can add an answer to an approved question (within a fixed quota and editable) which is promoted to the speaker after moderation.',
              },
              {
                title: 'Live polls',
                body: 'One vote per attendee; results appear only when the moderator chooses.',
              },
              {
                title: 'Resilient networking',
                body: 'A clear banner when the connection drops, no loss of identity or questions, and automatic recovery.',
              },
            ],
          },
          {
            kind: 'list',
            title: 'Moderator tools',
            items: [
              'Multiple sessions: create/activate/pause/delete, one active session at a time, and instant switching.',
              'Review before publishing: no question reaches the audience or any screen before approval.',
              'Feature (Featured), mark as answered (Answered), and reject/approve.',
              'Independent three-way visibility per question: hide from the audience only (stays on screen), hide from the projector (drops from the stage screen, and if pinned the screen returns to standby), or hide from the speaker only.',
              'Stage screen control: automatic mode (rotation every ~7 seconds), pin a question, next/previous, manual mode, and word cloud.',
              'Polls: create 2–6 options (Arabic/English), start/stop, show/hide results, delete — with duplicate-vote prevention.',
              'Organisation-team questions: published immediately as approved with a source badge, and an option to place them straight on screen.',
              'Answer management: approve or reject open attendee answers.',
              'Live analytics: totals for questions/approved/votes/attendees, categories, sentiment (automatic positive/neutral/negative analysis), time distribution, and top questions.',
              'Secure CSV export (Excel formula-injection protection) with an Authorization header instead of a URL token.',
              'Survey inbox: browse NPS responses, ratings, and comments.',
            ],
          },
          {
            kind: 'list',
            title: 'Technical design and reliability',
            columns: 2,
            items: [
              'Real-time sync: Server-Sent Events (SSE) with no-cache headers + fallback polling.',
              'Atomic storage: write to a temp file then rename + a write lock, working across multiple processes/PM2 workers (tested under multi-process concurrency).',
              'Public/admin data separation: the public snapshot leaks no admin fields, pending/rejected content, or session secrets.',
              'Production data isolation: QA_DATA_DIR is mandatory in production (a guard blocks writes inside the build folder), plus backups of both data files.',
              'Fault tolerance: clear HTTP messages, idempotency for double clicks, and calm handling of 401/409/429.',
              'Security: JWT (12-hour default, configurable) + roles, Turnstile on join/question/vote/survey endpoints, per-endpoint rate limiting, origin validation (CORS), and XSS sanitisation.',
            ],
          },
        ],
      },
      {
        id: 'content',
        number: '06',
        kicker: 'Content & integrations',
        title: 'Content management — Sanity CMS and external integrations',
        lead: 'The team updates content without code, and the platform connects to nine external integrations chosen to keep dependence on paid services low:',
        blocks: [
          {
            kind: 'list',
            title: 'Sanity CMS',
            columns: 2,
            items: [
              'An independent Sanity Studio (studio/ folder) in the site identity, deployed on a Studio domain or run locally.',
              'Structured content types: speakers (with announcement waves), team, sponsors, events/sessions, photo gallery, and an eventInfo control type (date, venue, and show/hide switches for speakers, sponsors, and team).',
              'CDN reads with image processing and optimised dimensions.',
              'Fail-safe: missing content or Sanity configuration never breaks the site — empty sections are hidden gracefully.',
              'Cache invalidation Webhook: publishing/editing content in Studio calls /api/revalidate (secret-protected), and affected pages update automatically.',
              'Zero developer dependency: the team updates content on its own without code.',
            ],
          },
          {
            kind: 'table',
            title: 'External integrations',
            head: ['Integration', 'Role', 'Notes'],
            rows: [
              ['Sanity CMS', 'Dynamic content source', 'CDN reads + revalidate Webhook'],
              ['SMTP Hostinger', 'Application, contact, and admin notification emails', 'SPF/DKIM/DMARC configured, instant from the client domain'],
              ['Google Sheets', 'Speaker application storage', 'Service Account, 18 columns, save failure is non-fatal'],
              ['Cloudflare Turnstile', 'Bot protection on forms and Q&A', 'Fail-Closed in production (no pass without keys)'],
              ['Upstash Redis', 'API rate limiting', 'Per-endpoint policies (login, forms, Q&A)'],
              ['Google Analytics 4', 'Traffic measurement', 'Loaded in production only'],
              ['Platinumlist', 'External ticket sales', 'External purchase button, no on-site payment'],
              ['Leaflet / maps', 'Event venue display', 'Local/safe map tiles and fonts according to CSP'],
            ],
          },
        ],
      },
      {
        id: 'security',
        number: '07',
        kicker: 'Security & performance',
        title: 'Security, reliability, and user experience',
        blocks: [
          {
            kind: 'list',
            title: 'Security and reliability',
            items: [
              'Strict security headers and CSP in next.config.ts (source allowlist, framing and tampering protection).',
              'Admin authentication: signed JWT (jose) with tokenVersion for token revocation, admin/viewer roles, and login-attempt rate limits.',
              'Form protection: Turnstile + rate limiting + Zod validation + sanitisation + CORS/origin allowlist.',
              'A clear failure policy: Turnstile is Fail-Closed in production, while other integrations are Fail-Safe so a third-party service never stops the site or the event.',
              'Durable storage: atomic JSON with no partial writes, a write lock, and a production-path guard.',
              'Sensitive data: no secrets in the browser, tokens in Session Storage/headers, protected exports, and no admin fields exposed to the front end.',
            ],
          },
          {
            kind: 'list',
            title: 'UX, design, and performance',
            items: [
              'A distinctive visual identity: balanced dark/light theme, studied contrast, local fonts, and deliberate motion that serves the narrative instead of competing with it.',
              'Full RTL: not just an automatic flip — layouts, directions, icons, and numbers are designed for it.',
              'Performance: local fonts, images through Sanity CDN, Next.js standalone output, fewer external requests, PWA, and lightweight SSE instead of WebSocket.',
              'Accessibility: semantic heading structure, aria-labels, visible focus, and motion that can be reduced.',
              'SEO: per-page metadata + Open Graph + comprehensive JSON-LD + Sitemap/Robots + hreflang + GA4.',
            ],
          },
        ],
      },
      {
        id: 'quality',
        number: '08',
        kicker: 'Quality & QA',
        title: 'Quality is not a slogan: every layer is covered by tests',
        blocks: [
          {
            kind: 'table',
            title: 'Test layers and results',
            head: ['Layer', 'Coverage', 'Result'],
            rows: [
              ['Translation keys (i18n)', 'AR/EN key parity', '871 matching keys'],
              ['Unit', 'Service logic, storage, normalisation, duplicate detection, sentiment', '134/134'],
              ['API contract', 'Response shapes, headers, and protection', '31/31'],
              ['Permissions matrix', 'Every role × every endpoint × every state', '138/138'],
              ['Full API suite', '16 functional sections (sessions, questions, visibility, polls, SSE, answers, analytics, export…)', 'Fully covered'],
              ['Control coverage', 'Every dashboard control linked to a test', '105/105 controls, zero gaps'],
              ['Browser automation (Playwright)', '7 suites: full loop, the three surfaces, stage screens, speaker screen, survey, security', 'Passing'],
              ['Multi-process concurrency (Cluster)', 'Two server processes on the same data store', 'No loss or conflict'],
              ['Load / soak', '40 concurrent users for 30 seconds', 'Ready to run'],
              ['Static checks', 'TypeScript + ESLint', 'Zero errors'],
              ['Production build', 'next build', 'Passing'],
              [
                'Event-day plan',
                '7 parts: environment readiness, automated checks, manual matrix, full rehearsal, failure/recovery drills, production verification, post-event',
                'Fully documented',
              ],
            ],
          },
          {
            kind: 'callout',
            body: 'Coverage is not a claim: every button, window, and tab in the Q&A dashboard has an automated test spanning server logic to a real browser, backed by a daily operations plan and failure drills (network loss, corrupted data files, locks, etc.).',
          },
        ],
      },
      {
        id: 'delivery',
        number: '09',
        kicker: 'Delivery & value',
        title: 'Documentation, handover, and client value',
        blocks: [
          {
            kind: 'list',
            title: 'Documentation and handover',
            items: [
              '19 technical documents covering: overview, architecture, installation and environment variables, content management, forms and email, security, SEO, deployment and hosting, operations guide, troubleshooting, testing, handover, email routes, the Q&A system, test plans, competitive analysis, and the event-day plan.',
              'An illustrated Arabic user guide for the Q&A system (HTML + PDF) for moderators, attendees, and speakers.',
              'An .env.local.example template explaining every variable.',
              'Ready-to-run npm commands (verify:qa, test:qa:*) to check the system before any deployment, plus a handover and operations plan that lets the client team run the event daily without a developer.',
            ],
          },
          {
            kind: 'cards',
            title: 'Value delivered to the client',
            items: [
              {
                title: 'One platform for everything',
                body: 'Website, applications, content, tickets, live engagement, and analytics.',
              },
              {
                title: 'Low running cost',
                body: 'No paid database for the Q&A system (files live on the client server) and email through the same domain SMTP.',
              },
              {
                title: 'Full independence',
                body: 'Content from Sanity, Arabic/English interfaces, and feature flags without a developer.',
              },
              {
                title: 'Event-day readiness',
                body: 'A Q&A system hardened with failure drills, supporting multiple sessions and concurrency.',
              },
              {
                title: 'Measurable data',
                body: 'Live analytics, CSV/Excel export, and a post-event survey.',
              },
              {
                title: 'Production-grade security',
                body: 'Protects applicant data (including minors) and event attendance.',
              },
              {
                title: 'Scalability',
                body: 'Add future sessions, polls, or pages without rebuilding.',
              },
            ],
          },
        ],
      },
    ],
  },
};
