/* ------------------------------------------------------------------ */
/* Privacy Policy copy — both locales.                                */
/* Long-form legal text is kept out of the UI dictionary and rendered */
/* through the dedicated /[locale]/privacy page.                     */
/* ------------------------------------------------------------------ */

export const PRIVACY_LAST_UPDATED_ISO = '2026-12-18';

export type PrivacyBlock =
  | { kind: 'p'; text: string }
  | { kind: 'sub'; text: string }
  | { kind: 'list'; items: readonly string[] }
  | { kind: 'contact' };

export interface PrivacyContactRow {
  label: string;
  value: string;
  href?: string;
  /** Keep handles, numbers and URLs left-to-right inside Arabic copy. */
  ltr?: boolean;
  /** Placeholder value (e.g. email pending approval). */
  pending?: boolean;
}

export interface PrivacySection {
  id: string;
  title: string;
  blocks: readonly PrivacyBlock[];
}

export interface PrivacyPolicyCopy {
  metaTitle: string;
  metaDescription: string;
  ogLocale: string;
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  brandLine: string;
  lastUpdatedLabel: string;
  lastUpdated: string;
  tocLabel: string;
  tocAriaLabel: string;
  contactBrand: string;
  contactRows: readonly PrivacyContactRow[];
  sections: readonly PrivacySection[];
}

const en: PrivacyPolicyCopy = {
  metaTitle: 'Privacy Policy — Brain Media',
  metaDescription:
    'How Brain Media collects, uses, stores and protects personal data across its website and services.',
  ogLocale: 'en_US',
  eyebrow: 'Legal',
  titleLead: 'Privacy',
  titleAccent: 'Policy.',
  brandLine: 'Brain Media — Privacy Policy',
  lastUpdatedLabel: 'Last updated',
  lastUpdated: '18 December 2026',
  tocLabel: 'On this page',
  tocAriaLabel: 'Privacy Policy sections',
  contactBrand: 'Brain Media',
  contactRows: [
    { label: 'Website', value: 'https://brainmedia.site', href: 'https://brainmedia.site', ltr: true },
    { label: 'WhatsApp', value: '+971 50 130 3758', href: 'https://wa.me/971501303758', ltr: true },
    {
      label: 'Instagram',
      value: '@brain_media.ae',
      href: 'https://instagram.com/brain_media.ae',
      ltr: true,
    },
    { label: 'Email', value: 'To be added once approved.', pending: true },
  ],
  sections: [
    {
      id: 'introduction',
      title: 'Introduction',
      blocks: [
        { kind: 'p', text: 'Welcome to the Brain Media website.' },
        {
          kind: 'p',
          text: 'At Brain Media, we place great importance on the privacy of our visitors and clients. We are committed to protecting personal data and handling it responsibly and transparently, in accordance with the applicable legislation of the United Arab Emirates.',
        },
        {
          kind: 'p',
          text: 'This Privacy Policy explains how we collect, use, store and protect your personal data, the purposes for which it is processed, and the rights available to you when using our website, contacting us, or requesting our services.',
        },
      ],
    },
    {
      id: 'information-we-collect',
      title: 'Information We Collect',
      blocks: [
        {
          kind: 'p',
          text: 'We may collect the following information when you use the website or contact us:',
        },
        { kind: 'sub', text: 'First: Personal Information' },
        {
          kind: 'list',
          items: [
            'Full name.',
            'Email address, when provided.',
            'Phone number or WhatsApp contact number.',
            'Company or brand name.',
            'Details of enquiries, service requests and quotations.',
          ],
        },
        { kind: 'sub', text: 'Second: Project and Service Information' },
        {
          kind: 'p',
          text: 'We may collect information and files shared with us by clients in order to assess their needs and deliver the requested services, including:',
        },
        {
          kind: 'list',
          items: [
            'Project details and requirements.',
            'Images, videos, files and documents.',
            'Logos, marketing materials and visual identity assets.',
            'Information related to websites and digital accounts belonging to projects.',
          ],
        },
        { kind: 'sub', text: 'Third: Technical Information' },
        {
          kind: 'p',
          text: 'Some information may be collected automatically when you visit the website, including:',
        },
        {
          kind: 'list',
          items: [
            'Internet Protocol (IP) address.',
            'Device and browser type.',
            'Operating system.',
            'Pages visited and time spent browsing.',
            'Referral source and interactions with the website.',
          ],
        },
      ],
    },
    {
      id: 'how-we-use-information',
      title: 'How We Use Information',
      blocks: [
        { kind: 'p', text: 'We use the data we collect for the following purposes:' },
        {
          kind: 'list',
          items: [
            'Responding to enquiries and requests received through the website and WhatsApp.',
            'Preparing quotations, proposals and marketing plans.',
            'Providing design, visual identity, website development and digital marketing services.',
            'Delivering projects and managing client relationships.',
            'Improving user experience and website performance.',
            'Analysing visits and measuring advertising campaign performance.',
            'Evaluating and improving the effectiveness of our marketing services.',
            'Sending project- and service-related updates.',
            'Sending marketing messages and offers where consent or another appropriate legal basis exists.',
            'Complying with legal and regulatory requirements.',
          ],
        },
      ],
    },
    {
      id: 'cookies-and-tracking',
      title: 'Cookies and Tracking Technologies',
      blocks: [
        {
          kind: 'p',
          text: 'The Brain Media website uses digital analytics and tracking technologies to understand visitor behaviour, improve website performance and measure the effectiveness of advertising campaigns.',
        },
        { kind: 'p', text: 'These technologies may include:' },
        { kind: 'sub', text: 'Google Analytics' },
        {
          kind: 'p',
          text: 'We use Google Analytics to analyse visitor traffic and understand how visitors interact with the website, including pages visited, traffic sources and browsing behaviour, in order to improve user experience and website performance.',
        },
        { kind: 'sub', text: 'Meta Pixel' },
        {
          kind: 'p',
          text: 'We use Meta Pixel to measure the effectiveness of advertising campaigns on Meta platforms, understand visitor interactions with the website, and improve advertising targeting and audience retargeting where applicable.',
        },
        {
          kind: 'p',
          text: 'Cookies may be used to operate essential website functions, analyse traffic, measure advertising performance and support marketing activities.',
        },
      ],
    },
    {
      id: 'whatsapp-and-forms',
      title: 'WhatsApp and Website Forms',
      blocks: [
        {
          kind: 'p',
          text: 'The Brain Media website allows you to contact us through the contact form and WhatsApp.',
        },
        {
          kind: 'p',
          text: 'When using these channels, we may collect information you voluntarily provide, such as your name, phone number, email address and details of your enquiry or project.',
        },
        {
          kind: 'p',
          text: 'We use this information to respond to requests, communicate with prospective clients, prepare quotations, discuss project requirements and provide services.',
        },
        {
          kind: 'p',
          text: 'When using WhatsApp, communications are also subject to the privacy policy and terms of use of WhatsApp, a Meta company.',
        },
      ],
    },
    {
      id: 'online-payment',
      title: 'Online Payment',
      blocks: [
        {
          kind: 'p',
          text: 'At present, the Brain Media website does not offer online payment processing through the website.',
        },
        {
          kind: 'p',
          text: 'In the future, we may introduce online payment options in cooperation with approved payment service providers.',
        },
        {
          kind: 'p',
          text: 'If this service is added, this Privacy Policy will be updated to explain the data that may be processed, how it is handled, and any relevant third parties.',
        },
      ],
    },
    {
      id: 'sharing-information',
      title: 'Sharing Information with Third Parties',
      blocks: [
        { kind: 'p', text: 'Brain Media does not sell the personal data of clients or visitors.' },
        {
          kind: 'p',
          text: 'However, certain information may be shared with external service providers where necessary to operate the website, deliver services or achieve the purposes described in this Policy, including:',
        },
        {
          kind: 'list',
          items: [
            'Hosting and server providers.',
            'Technical and software service providers.',
            'Google Analytics.',
            'Meta platforms and their advertising services.',
            'Communication and email service providers.',
            'Government and regulatory authorities where there is a legal obligation to do so.',
          ],
        },
        {
          kind: 'p',
          text: 'Information is shared only to the extent necessary to achieve the specified purpose, while observing relevant legal requirements.',
        },
      ],
    },
    {
      id: 'storage-and-protection',
      title: 'Data Storage and Protection',
      blocks: [
        { kind: 'p', text: 'The Brain Media website is hosted within the United Arab Emirates.' },
        {
          kind: 'p',
          text: 'We take appropriate technical and organisational measures to help protect personal data against unauthorised access, alteration, disclosure, loss or misuse.',
        },
        {
          kind: 'p',
          text: 'Access to information is restricted to individuals and entities whose role requires them to view it in order to deliver services and manage the business.',
        },
        {
          kind: 'p',
          text: 'However, the security of information transmitted or stored electronically cannot be guaranteed absolutely.',
        },
      ],
    },
    {
      id: 'transfer-outside-uae',
      title: 'Transfer of Data Outside the United Arab Emirates',
      blocks: [
        {
          kind: 'p',
          text: 'Although the website is hosted within the United Arab Emirates, some data may be processed or transferred outside the country through external technical services and tools we use, such as Google Analytics, Meta Pixel and WhatsApp.',
        },
        {
          kind: 'p',
          text: 'In such cases, we seek to observe the applicable legal requirements and safeguards in the United Arab Emirates regarding the transfer and cross-border processing of personal data.',
        },
      ],
    },
    {
      id: 'data-retention',
      title: 'Data Retention',
      blocks: [
        {
          kind: 'p',
          text: 'We retain personal data for the period necessary to achieve the purposes for which it was collected, including providing services, managing projects and fulfilling legal and contractual obligations.',
        },
        {
          kind: 'p',
          text: 'When there is no longer a need to retain the data, we take appropriate steps to delete or anonymise it, unless retention is required by law.',
        },
      ],
    },
    {
      id: 'data-subject-rights',
      title: 'Rights of Data Subjects',
      blocks: [
        {
          kind: 'p',
          text: 'In accordance with applicable legislation in the United Arab Emirates, data subjects may have the following rights, subject to legal conditions and exceptions:',
        },
        {
          kind: 'list',
          items: [
            'Request information about the personal data being processed and the purposes of its use.',
            'Request access to personal data.',
            'Request correction or updating of inaccurate data.',
            'Request deletion of personal data in cases permitted by law.',
            'Request restriction or suspension of data processing in cases provided by law.',
            'Object to data processing for direct marketing purposes.',
            'Withdraw consent where processing is based on consent.',
            'Request transfer of personal data in a structured, machine-readable format, where legally applicable.',
            'Lodge a complaint with the competent authority in accordance with applicable legal procedures.',
          ],
        },
        {
          kind: 'p',
          text: 'To exercise any of these rights, you may contact us using the contact details set out in this Policy.',
        },
      ],
    },
    {
      id: 'external-links',
      title: 'Links and External Websites',
      blocks: [
        {
          kind: 'p',
          text: 'Our website may contain links to external websites or platforms owned by third parties.',
        },
        {
          kind: 'p',
          text: 'Brain Media is not responsible for the privacy policies or data protection practices of those websites, and we recommend reviewing their privacy policies before sharing any personal information through them.',
        },
      ],
    },
    {
      id: 'childrens-privacy',
      title: "Children's Privacy",
      blocks: [
        {
          kind: 'p',
          text: 'Our website is not intended to knowingly collect personal data from children without appropriate consent or legal basis.',
        },
        {
          kind: 'p',
          text: "If we become aware that a child's personal data has been collected inappropriately, we will take the necessary steps to address the matter in accordance with applicable legislation.",
        },
      ],
    },
    {
      id: 'policy-changes',
      title: 'Changes to this Privacy Policy',
      blocks: [
        {
          kind: 'p',
          text: 'Brain Media reserves the right to update or amend this Privacy Policy from time to time to reflect changes in our services, technologies, or legal and regulatory requirements.',
        },
        {
          kind: 'p',
          text: 'The updated version will be published on this page with the last updated date amended.',
        },
      ],
    },
    {
      id: 'contact-us',
      title: 'Contact Us',
      blocks: [
        {
          kind: 'p',
          text: 'If you have any questions or requests regarding this Privacy Policy or how your personal data is collected and used, you can contact us via:',
        },
        { kind: 'contact' },
        {
          kind: 'p',
          text: 'We are committed to handling your privacy and personal data requests and enquiries with care and attention.',
        },
      ],
    },
  ],
};

const ar: PrivacyPolicyCopy = {
  metaTitle: 'سياسة الخصوصية — Brain Media',
  metaDescription:
    'كيف تجمع Brain Media البيانات الشخصية وتستخدمها وتخزنها وتحميها عبر موقعها الإلكتروني وخدماتها.',
  ogLocale: 'ar_AE',
  eyebrow: 'قانوني',
  titleLead: 'سياسة',
  titleAccent: 'الخصوصية.',
  brandLine: 'Brain Media – سياسة الخصوصية',
  lastUpdatedLabel: 'تاريخ آخر تحديث',
  lastUpdated: '18 ديسمبر 2026',
  tocLabel: 'في هذه الصفحة',
  tocAriaLabel: 'أقسام سياسة الخصوصية',
  contactBrand: 'Brain Media',
  contactRows: [
    {
      label: 'الموقع الإلكتروني',
      value: 'https://brainmedia.site',
      href: 'https://brainmedia.site',
      ltr: true,
    },
    { label: 'WhatsApp', value: '+971 50 130 3758', href: 'https://wa.me/971501303758', ltr: true },
    {
      label: 'Instagram',
      value: '@brain_media.ae',
      href: 'https://instagram.com/brain_media.ae',
      ltr: true,
    },
    { label: 'البريد الإلكتروني', value: 'سيتم إضافته عند اعتماده.', pending: true },
  ],
  sections: [
    {
      id: 'introduction',
      title: 'مقدمة',
      blocks: [
        { kind: 'p', text: 'مرحباً بكم في موقع Brain Media.' },
        {
          kind: 'p',
          text: 'نحن في Brain Media نولي خصوصية زوارنا وعملائنا أهمية كبيرة، ونلتزم بحماية البيانات الشخصية والتعامل معها بمسؤولية وشفافية، وفقاً للتشريعات المعمول بها في دولة الإمارات العربية المتحدة.',
        },
        {
          kind: 'p',
          text: 'توضح سياسة الخصوصية هذه كيفية جمع بياناتكم الشخصية واستخدامها وتخزينها وحمايتها، والأغراض التي تتم معالجتها من أجلها، والحقوق المتاحة لكم عند استخدام موقعنا الإلكتروني أو التواصل معنا أو طلب خدماتنا.',
        },
      ],
    },
    {
      id: 'information-we-collect',
      title: 'المعلومات التي نقوم بجمعها',
      blocks: [
        {
          kind: 'p',
          text: 'قد نقوم بجمع المعلومات التالية عند استخدام الموقع أو التواصل معنا:',
        },
        { kind: 'sub', text: 'أولاً: المعلومات الشخصية' },
        {
          kind: 'list',
          items: [
            'الاسم الكامل.',
            'عنوان البريد الإلكتروني، عند تقديمه.',
            'رقم الهاتف أو رقم التواصل عبر WhatsApp.',
            'اسم الشركة أو العلامة التجارية.',
            'تفاصيل الاستفسارات وطلبات الخدمات وعروض الأسعار.',
          ],
        },
        { kind: 'sub', text: 'ثانياً: معلومات المشاريع والخدمات' },
        {
          kind: 'p',
          text: 'قد نجمع المعلومات والملفات التي يشاركها العملاء معنا بهدف دراسة احتياجاتهم وتنفيذ الخدمات المطلوبة، ومنها:',
        },
        {
          kind: 'list',
          items: [
            'تفاصيل المشروع ومتطلباته.',
            'الصور والفيديوهات والملفات والمستندات.',
            'الشعارات والمواد التسويقية والهوية البصرية.',
            'المعلومات المتعلقة بالمواقع الإلكترونية والحسابات الرقمية الخاصة بالمشاريع.',
          ],
        },
        { kind: 'sub', text: 'ثالثاً: المعلومات التقنية' },
        {
          kind: 'p',
          text: 'قد يتم جمع بعض المعلومات تلقائياً عند زيارة الموقع، ومنها:',
        },
        {
          kind: 'list',
          items: [
            'عنوان بروتوكول الإنترنت (IP).',
            'نوع الجهاز والمتصفح.',
            'نظام التشغيل.',
            'الصفحات التي تتم زيارتها ومدة التصفح.',
            'مصدر الزيارة والتفاعلات مع الموقع.',
          ],
        },
      ],
    },
    {
      id: 'how-we-use-information',
      title: 'كيفية استخدام المعلومات',
      blocks: [
        { kind: 'p', text: 'نستخدم البيانات التي نجمعها للأغراض التالية:' },
        {
          kind: 'list',
          items: [
            'الرد على الاستفسارات والطلبات الواردة عبر الموقع وWhatsApp.',
            'إعداد عروض الأسعار والمقترحات والخطط التسويقية.',
            'تقديم خدمات التصميم والهوية البصرية وتطوير المواقع والتسويق الرقمي.',
            'تنفيذ المشاريع وإدارة العلاقة مع العملاء.',
            'تحسين تجربة المستخدم وأداء الموقع الإلكتروني.',
            'تحليل الزيارات وقياس أداء الحملات الإعلانية.',
            'تقييم فعالية خدماتنا التسويقية وتحسينها.',
            'إرسال التحديثات المتعلقة بالمشاريع والخدمات.',
            'إرسال الرسائل والعروض التسويقية عند توفر الموافقة أو الأساس القانوني المناسب.',
            'الالتزام بالمتطلبات القانونية والتنظيمية.',
          ],
        },
      ],
    },
    {
      id: 'cookies-and-tracking',
      title: 'ملفات تعريف الارتباط وتقنيات التتبع',
      blocks: [
        {
          kind: 'p',
          text: 'يستخدم موقع Brain Media تقنيات تحليل وتتبع رقمية لفهم سلوك الزوار وتحسين أداء الموقع وقياس فعالية الحملات الإعلانية.',
        },
        { kind: 'p', text: 'وقد تشمل هذه التقنيات:' },
        { kind: 'sub', text: 'Google Analytics' },
        {
          kind: 'p',
          text: 'نستخدم Google Analytics لتحليل حركة الزوار وفهم كيفية تفاعلهم مع الموقع، بما في ذلك الصفحات التي تتم زيارتها ومصادر الزيارات وسلوك التصفح، بهدف تحسين تجربة المستخدم وأداء الموقع.',
        },
        { kind: 'sub', text: 'Meta Pixel' },
        {
          kind: 'p',
          text: 'نستخدم Meta Pixel لقياس فعالية الحملات الإعلانية على منصات Meta، وفهم تفاعلات الزوار مع الموقع، وتحسين استهداف الحملات الإعلانية وإعادة استهداف الجمهور عند الاقتضاء.',
        },
        {
          kind: 'p',
          text: 'وقد تُستخدم ملفات تعريف الارتباط من أجل تشغيل الوظائف الأساسية للموقع وتحليل الزيارات وقياس الأداء الإعلاني ودعم أنشطة التسويق.',
        },
      ],
    },
    {
      id: 'whatsapp-and-forms',
      title: 'التواصل عبر WhatsApp ونماذج الموقع',
      blocks: [
        {
          kind: 'p',
          text: 'يوفر موقع Brain Media إمكانية التواصل معنا عبر نموذج الاتصال وWhatsApp.',
        },
        {
          kind: 'p',
          text: 'عند استخدام هذه الوسائل، قد نقوم بجمع المعلومات التي تقدمونها طوعاً، مثل الاسم ورقم الهاتف والبريد الإلكتروني وتفاصيل الاستفسار أو المشروع.',
        },
        {
          kind: 'p',
          text: 'نستخدم هذه المعلومات للرد على الطلبات والتواصل مع العملاء المحتملين وإعداد عروض الأسعار ومناقشة متطلبات المشاريع وتقديم الخدمات.',
        },
        {
          kind: 'p',
          text: 'وعند استخدام WhatsApp، تخضع عملية التواصل أيضاً لسياسة الخصوصية وشروط الاستخدام الخاصة بمنصة WhatsApp التابعة لشركة Meta.',
        },
      ],
    },
    {
      id: 'online-payment',
      title: 'الدفع الإلكتروني',
      blocks: [
        {
          kind: 'p',
          text: 'في الوقت الحالي، لا يوفر موقع Brain Media إمكانية إتمام عمليات الدفع الإلكتروني من خلال الموقع.',
        },
        {
          kind: 'p',
          text: 'وقد نعمل مستقبلاً على إضافة خيارات دفع إلكتروني بالتعاون مع مزودي خدمات الدفع المعتمدين.',
        },
        {
          kind: 'p',
          text: 'وفي حال إضافة هذه الخدمة، سيتم تحديث سياسة الخصوصية لتوضيح البيانات التي قد تتم معالجتها وآلية التعامل معها وأي أطراف خارجية ذات صلة.',
        },
      ],
    },
    {
      id: 'sharing-information',
      title: 'مشاركة المعلومات مع أطراف ثالثة',
      blocks: [
        { kind: 'p', text: 'لا تقوم Brain Media ببيع البيانات الشخصية للعملاء أو الزوار.' },
        {
          kind: 'p',
          text: 'ومع ذلك، قد تتم مشاركة بعض المعلومات مع مزودي الخدمات الخارجيين عند الحاجة لتشغيل الموقع أو تقديم الخدمات أو تحقيق الأغراض الموضحة في هذه السياسة، ومنهم:',
        },
        {
          kind: 'list',
          items: [
            'مزودو خدمات الاستضافة والخوادم.',
            'مزودو الخدمات التقنية والبرمجية.',
            'خدمات Google Analytics.',
            'منصات Meta وخدماتها الإعلانية.',
            'مزودو خدمات التواصل والبريد الإلكتروني.',
            'الجهات الحكومية والتنظيمية عند وجود التزام قانوني بذلك.',
          ],
        },
        {
          kind: 'p',
          text: 'تتم مشاركة المعلومات بالقدر اللازم لتحقيق الغرض المحدد، مع مراعاة المتطلبات القانونية ذات الصلة.',
        },
      ],
    },
    {
      id: 'storage-and-protection',
      title: 'تخزين البيانات وحمايتها',
      blocks: [
        { kind: 'p', text: 'تتم استضافة الموقع الإلكتروني الخاص بـ Brain Media داخل دولة الإمارات العربية المتحدة.' },
        {
          kind: 'p',
          text: 'ونتخذ التدابير التقنية والتنظيمية المناسبة للمساعدة في حماية البيانات الشخصية من الوصول غير المصرح به أو التعديل أو الإفصاح أو الفقدان أو سوء الاستخدام.',
        },
        {
          kind: 'p',
          text: 'وتقتصر إمكانية الوصول إلى المعلومات على الأشخاص والجهات التي تتطلب طبيعة عملهم الاطلاع عليها لتنفيذ الخدمات وإدارة الأعمال.',
        },
        {
          kind: 'p',
          text: 'ومع ذلك، لا يمكن ضمان أمان نقل المعلومات أو تخزينها إلكترونياً بصورة مطلقة.',
        },
      ],
    },
    {
      id: 'transfer-outside-uae',
      title: 'نقل البيانات خارج دولة الإمارات العربية المتحدة',
      blocks: [
        {
          kind: 'p',
          text: 'على الرغم من أن الموقع مستضاف داخل دولة الإمارات العربية المتحدة، فقد تتم معالجة بعض البيانات أو نقلها خارج الدولة من خلال خدمات وأدوات تقنية خارجية نستخدمها، مثل Google Analytics وMeta Pixel وWhatsApp.',
        },
        {
          kind: 'p',
          text: 'وفي هذه الحالات، نحرص على مراعاة المتطلبات والضمانات القانونية المعمول بها في دولة الإمارات بشأن نقل البيانات الشخصية ومعالجتها عبر الحدود.',
        },
      ],
    },
    {
      id: 'data-retention',
      title: 'الاحتفاظ بالبيانات',
      blocks: [
        {
          kind: 'p',
          text: 'نحتفظ بالبيانات الشخصية للمدة اللازمة لتحقيق الأغراض التي جُمعت من أجلها، بما في ذلك تقديم الخدمات وإدارة المشاريع والوفاء بالالتزامات القانونية والتعاقدية.',
        },
        {
          kind: 'p',
          text: 'وعندما تنتفي الحاجة إلى الاحتفاظ بالبيانات، نتخذ الإجراءات المناسبة لحذفها أو إخفاء هويتها، ما لم يكن الاحتفاظ بها مطلوباً بموجب القانون.',
        },
      ],
    },
    {
      id: 'data-subject-rights',
      title: 'حقوق أصحاب البيانات',
      blocks: [
        {
          kind: 'p',
          text: 'وفقاً للتشريعات المعمول بها في دولة الإمارات العربية المتحدة، قد يكون لأصحاب البيانات الشخصية الحقوق التالية، وفقاً للشروط والاستثناءات القانونية:',
        },
        {
          kind: 'list',
          items: [
            'طلب معرفة البيانات الشخصية التي تتم معالجتها وأغراض استخدامها.',
            'طلب الوصول إلى البيانات الشخصية.',
            'طلب تصحيح البيانات غير الدقيقة أو تحديثها.',
            'طلب حذف البيانات الشخصية في الحالات التي يسمح بها القانون.',
            'طلب تقييد أو إيقاف معالجة البيانات في الحالات المقررة قانوناً.',
            'الاعتراض على معالجة البيانات لأغراض التسويق المباشر.',
            'سحب الموافقة عندما تكون المعالجة مستندة إلى الموافقة.',
            'طلب نقل البيانات الشخصية بصيغة منظمة وقابلة للقراءة آلياً، حيثما ينطبق ذلك قانوناً.',
            'تقديم شكوى إلى الجهة المختصة وفقاً للإجراءات القانونية المعمول بها.',
          ],
        },
        {
          kind: 'p',
          text: 'لممارسة أي من هذه الحقوق، يمكنكم التواصل معنا عبر بيانات الاتصال الموضحة في هذه السياسة.',
        },
      ],
    },
    {
      id: 'external-links',
      title: 'الروابط والمواقع الخارجية',
      blocks: [
        {
          kind: 'p',
          text: 'قد يحتوي موقعنا على روابط لمواقع أو منصات خارجية تابعة لأطراف ثالثة.',
        },
        {
          kind: 'p',
          text: 'لا تتحمل Brain Media مسؤولية سياسات الخصوصية أو ممارسات حماية البيانات الخاصة بتلك المواقع، وننصح بمراجعة سياسات الخصوصية الخاصة بها قبل مشاركة أي معلومات شخصية من خلالها.',
        },
      ],
    },
    {
      id: 'childrens-privacy',
      title: 'خصوصية الأطفال',
      blocks: [
        {
          kind: 'p',
          text: 'لا يستهدف موقعنا الإلكتروني جمع البيانات الشخصية للأطفال بشكل مقصود دون وجود موافقة أو أساس قانوني مناسب.',
        },
        {
          kind: 'p',
          text: 'إذا علمنا بأنه تم جمع بيانات شخصية لطفل بطريقة غير مناسبة، فسنتخذ الإجراءات اللازمة لمعالجة الأمر وفقاً للتشريعات المعمول بها.',
        },
      ],
    },
    {
      id: 'policy-changes',
      title: 'التعديلات على سياسة الخصوصية',
      blocks: [
        {
          kind: 'p',
          text: 'تحتفظ Brain Media بحق تحديث أو تعديل سياسة الخصوصية من وقت لآخر بما يتناسب مع التغييرات في خدماتنا أو تقنياتنا أو المتطلبات القانونية والتنظيمية.',
        },
        {
          kind: 'p',
          text: 'سيتم نشر النسخة المحدثة على هذه الصفحة مع تعديل تاريخ آخر تحديث.',
        },
      ],
    },
    {
      id: 'contact-us',
      title: 'التواصل معنا',
      blocks: [
        {
          kind: 'p',
          text: 'إذا كانت لديكم أي استفسارات أو طلبات تتعلق بسياسة الخصوصية أو بكيفية جمع بياناتكم الشخصية واستخدامها، يمكنكم التواصل معنا عبر:',
        },
        { kind: 'contact' },
        {
          kind: 'p',
          text: 'نلتزم بالتعامل مع طلباتكم واستفساراتكم المتعلقة بالخصوصية والبيانات الشخصية بعناية واهتمام.',
        },
      ],
    },
  ],
};

export const PRIVACY_POLICY: Record<'en' | 'ar', PrivacyPolicyCopy> = { en, ar };
