/* ------------------------------------------------------------------ */
/* Terms & Conditions copy — both locales.                            */
/* Rendered through the dedicated /[locale]/terms page.               */
/* ------------------------------------------------------------------ */

export const TERMS_LAST_UPDATED_ISO = '2026-12-18';

export type TermsBlock =
  | { kind: 'p'; text: string }
  | { kind: 'sub'; text: string }
  | { kind: 'list'; items: readonly string[] }
  | { kind: 'contact' };

export interface TermsContactRow {
  label: string;
  value: string;
  href?: string;
  ltr?: boolean;
  pending?: boolean;
}

export interface TermsSection {
  id: string;
  title: string;
  blocks: readonly TermsBlock[];
}

export interface TermsCopy {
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
  contactRows: readonly TermsContactRow[];
  sections: readonly TermsSection[];
}

const en: TermsCopy = {
  metaTitle: 'Terms & Conditions — Brain Media',
  metaDescription:
    'The terms and conditions governing the use of the Brain Media website and the services provided by the company.',
  ogLocale: 'en_US',
  eyebrow: 'Legal',
  titleLead: 'Terms &',
  titleAccent: 'Conditions.',
  brandLine: 'Brain Media — Terms & Conditions',
  lastUpdatedLabel: 'Last updated',
  lastUpdated: '18 December 2026',
  tocLabel: 'On this page',
  tocAriaLabel: 'Terms & Conditions sections',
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
        { kind: 'p', text: 'Welcome to Brain Media.' },
        {
          kind: 'p',
          text: 'These Terms & Conditions set out the rules and controls governing the use of the Brain Media website and the use of the services provided by the company.',
        },
        {
          kind: 'p',
          text: 'By using the website, requesting any of our services, or signing a service agreement, the client acknowledges that they have read and understood these Terms & Conditions and agrees to be bound by them alongside the detailed terms set out in their service contract.',
        },
      ],
    },
    {
      id: 'services',
      title: 'Services Provided',
      blocks: [
        {
          kind: 'p',
          text: 'Brain Media provides an integrated range of marketing, design and digital development services, including but not limited to:',
        },
        {
          kind: 'list',
          items: [
            'Logo design, visual identity design and brand building.',
            'Design and development of websites and online stores.',
            'Development of digital solutions and integration of artificial intelligence technologies.',
            'Connecting websites to online payment gateways and shipping and delivery services.',
            'Creation, development and management of social media accounts.',
            'Design of content, posts and marketing materials.',
            'Photography, video production, visual content production and editing.',
            'Planning and management of digital advertising campaigns across various platforms.',
            'Provision of marketing and strategic consultancy and services.',
          ],
        },
        {
          kind: 'p',
          text: 'The details of each service, scope of work, deliverables, duration and fees vary according to the commercial proposal and service contract approved between the parties.',
        },
      ],
    },
    {
      id: 'requests-and-contracts',
      title: 'Requesting Services and Entering into Contracts',
      blocks: [
        {
          kind: 'p',
          text: 'The scope of work, fees, timeline and agreed deliverables are determined through the quotation or commercial proposal and the service contract.',
        },
        {
          kind: 'p',
          text: 'The agreement becomes binding on both parties after the approval and signature procedures are completed as set out in the contract.',
        },
        {
          kind: 'p',
          text: 'The client is responsible for reviewing the service details, scope of work, deliverables and obligations before signing the contract.',
        },
      ],
    },
    {
      id: 'payment-and-refunds',
      title: 'Payment Policy and Non-Refundable Fees',
      blocks: [
        {
          kind: 'p',
          text: 'When the client signs a service contract with Brain Media and pays the agreed fees or costs, this constitutes final approval of the scope of work, services and contractual terms set out in the contract.',
        },
        {
          kind: 'p',
          text: 'Accordingly, amounts paid for the contracted services are non-refundable, in whole or in part, once the contract has been signed and its value paid, given that the engagement involves the allocation of resources, time and effort and the commencement of project implementation procedures.',
        },
        {
          kind: 'p',
          text: 'This clause does not affect any rights or obligations that cannot be excluded under the laws applicable in the United Arab Emirates.',
        },
      ],
    },
    {
      id: 'client-obligations',
      title: 'Client Obligations',
      blocks: [
        { kind: 'p', text: 'The client undertakes to:' },
        {
          kind: 'list',
          items: [
            'Provide all information, materials and files required to implement the project.',
            'Provide Brain Media with accurate content, references and data necessary for the work.',
            'Review designs and deliverables and provide feedback and approvals within the agreed deadlines.',
            'Comply with the specified deadlines for payment of instalments.',
            'Ensure that they hold the necessary rights and licences for the materials provided to the company.',
            'Refrain from using the project deliverables in any manner that violates laws or the rights of other parties.',
            'Appoint a person responsible for communication and approvals, where the project requires it.',
          ],
        },
      ],
    },
    {
      id: 'revisions',
      title: 'Revisions and Amendments Policy',
      blocks: [
        {
          kind: 'p',
          text: 'The client is bound by the limits of revisions and amendments specified for each service as set out in the service contract concluded between the parties.',
        },
        {
          kind: 'p',
          text: 'These limits include the number, scope and nature of revision rounds. Requests that exceed the agreed scope are not considered revisions included within the contract value.',
        },
        {
          kind: 'p',
          text: 'Brain Media has the right to provide an additional quotation for implementing amendments or additional requests, and they will not be implemented until the client approves the additional costs.',
        },
        {
          kind: 'p',
          text: 'The client also undertakes to provide their feedback, approvals, materials and required information within the deadlines set for the project.',
        },
        {
          kind: 'p',
          text: 'If the client delays in sending feedback, or requests additional or repeated amendments that affect the workflow and schedule, Brain Media has the right to extend the project implementation period in proportion to the delay and the additional time required to implement the amendments, without this being considered a breach of the delivery date by the company.',
        },
      ],
    },
    {
      id: 'timeline-and-delivery',
      title: 'Timeline and Project Delivery',
      blocks: [
        {
          kind: 'p',
          text: 'The time period for implementing each project is determined according to the scope of work agreed in the service contract.',
        },
        {
          kind: 'p',
          text: 'The implementation period begins as determined by the contract, taking into account receipt of the required requirements, materials and due payments.',
        },
        {
          kind: 'p',
          text: 'Delivery dates may be affected if the client delays in providing the required information, files or approvals, or if additional amendments affecting the workflow are requested.',
        },
        {
          kind: 'p',
          text: 'In such cases, the schedule is adjusted in proportion to the delay and the additional implementation requirements.',
        },
      ],
    },
    {
      id: 'intellectual-property',
      title: 'Intellectual Property Rights and Use of Work',
      blocks: [
        {
          kind: 'p',
          text: 'Intellectual property rights, designs and final project deliverables are subject to what is agreed in the client’s service contract.',
        },
        {
          kind: 'p',
          text: 'The contract must set out the scope of rights the client obtains, the mechanism for delivering final files, and any rights or licences relating to materials used in the project.',
        },
        {
          kind: 'p',
          text: 'Delivery of previews, drafts or initial concepts does not mean that commercial usage rights transfer to the client unless they are approved and the related financial obligations are settled in accordance with the contract.',
        },
      ],
    },
    {
      id: 'portfolio-rights',
      title: 'Brain Media’s Right to Showcase Projects and Use Them in Its Portfolio',
      blocks: [
        {
          kind: 'p',
          text: 'Brain Media reserves the right to showcase projects and work it has carried out for clients within its portfolio, website, official social media accounts, and the company’s introductory and marketing materials, in order to highlight its experience and previous work.',
        },
        {
          kind: 'p',
          text: 'This includes displaying designs, visual identities, websites, creative materials and final project deliverables, while taking care not to disclose confidential information or data not authorised for publication.',
        },
        {
          kind: 'p',
          text: 'If the client wishes to keep the project confidential or prevent Brain Media from publishing it or using it within its portfolio and platforms, this must be expressly stated in the client’s contract before the project implementation begins.',
        },
        {
          kind: 'p',
          text: 'In this case, additional fees are agreed for exclusive rights or restrictions on publication and non-display of the project, according to the nature of the service and the scope of rights requested, and this is documented in the contract or a separate contractual annex.',
        },
      ],
    },
    {
      id: 'third-parties',
      title: 'Services and Third Parties',
      blocks: [
        {
          kind: 'p',
          text: 'Some services provided by Brain Media may rely on external platforms, tools or service providers, such as:',
        },
        {
          kind: 'list',
          items: [
            'Digital advertising platforms.',
            'Hosting and domain services.',
            'Online payment gateways.',
            'Shipping and delivery companies.',
            'Technical tools and software.',
            'Artificial intelligence services.',
          ],
        },
        {
          kind: 'p',
          text: 'Services provided by these parties are subject to their own terms and policies, and their costs, features or availability may change in accordance with the policies of the providing entities.',
        },
        {
          kind: 'p',
          text: 'Brain Media is not responsible for failures, changes or decisions issued by external parties beyond its control, while undertaking to exercise the necessary professional care to address issues that fall within the scope of its services.',
        },
      ],
    },
    {
      id: 'campaigns-and-budgets',
      title: 'Advertising Campaigns and Marketing Budgets',
      blocks: [
        {
          kind: 'p',
          text: 'Advertising campaign management is subject to the scope of service agreed in the client’s contract.',
        },
        {
          kind: 'p',
          text: 'Advertising budgets paid to platforms such as Meta, Google, TikTok and others are not included in campaign management fees unless expressly stated otherwise in the contract.',
        },
        {
          kind: 'p',
          text: 'The client bears the costs of advertising budgets and any direct fees imposed by advertising platforms or external service providers.',
        },
        {
          kind: 'p',
          text: 'Brain Media manages campaigns and optimises their performance in accordance with the agreed objectives and strategy, without guaranteeing specific results, sales figures or returns, given that results are affected by multiple factors including the market, competition, audience behaviour, platform policies and available budgets.',
        },
      ],
    },
    {
      id: 'confidentiality',
      title: 'Confidentiality and Protection of Client Information',
      blocks: [
        {
          kind: 'p',
          text: 'Brain Media undertakes to treat the information, files and data provided by clients confidentially and not to use them outside the scope of implementing the agreed services, except in cases approved by the client or permitted or required by law.',
        },
        {
          kind: 'p',
          text: 'The client also undertakes not to share the company’s internal information or confidential materials without prior approval.',
        },
      ],
    },
    {
      id: 'limitation-of-liability',
      title: 'Limitation of Liability',
      blocks: [
        {
          kind: 'p',
          text: 'Brain Media exercises the necessary professional care to implement services in accordance with the standards agreed in the contract.',
        },
        {
          kind: 'p',
          text: 'The company is not liable for damages or losses resulting from incorrect information provided by the client, the client’s delay in providing the company with requirements, decisions of external parties, or circumstances beyond the company’s reasonable control.',
        },
        {
          kind: 'p',
          text: 'This clause does not limit any liability that cannot be excluded or restricted under applicable laws.',
        },
      ],
    },
    {
      id: 'changes-to-terms',
      title: 'Changes to Terms & Conditions',
      blocks: [
        {
          kind: 'p',
          text: 'Brain Media reserves the right to update or amend these Terms & Conditions when necessary, and the updated version will be published on the website with the last updated date amended.',
        },
        {
          kind: 'p',
          text: 'The updated terms apply to use of the website and new requests after their publication, without prejudice to the terms of contracts previously signed, unless the parties agree otherwise in writing.',
        },
      ],
    },
    {
      id: 'governing-law',
      title: 'Governing Law and Dispute Resolution',
      blocks: [
        {
          kind: 'p',
          text: 'These Terms & Conditions are governed by the laws applicable in the United Arab Emirates.',
        },
        {
          kind: 'p',
          text: 'If any dispute arises relating to use of the website or the provision of services, the parties shall first seek to resolve it amicably. If this is not possible, the dispute shall be handled in accordance with the legally prescribed procedures and jurisdictions.',
        },
      ],
    },
    {
      id: 'contact-us',
      title: 'Contact Us',
      blocks: [
        {
          kind: 'p',
          text: 'For any enquiries regarding these Terms & Conditions, you can contact Brain Media via:',
        },
        { kind: 'contact' },
      ],
    },
  ],
};

const ar: TermsCopy = {
  metaTitle: 'الشروط والأحكام — Brain Media',
  metaDescription:
    'الشروط والأحكام المنظمة لاستخدام موقع Brain Media والاستفادة من الخدمات التي تقدمها الشركة.',
  ogLocale: 'ar_AE',
  eyebrow: 'قانوني',
  titleLead: 'الشروط',
  titleAccent: 'والأحكام.',
  brandLine: 'Brain Media – الشروط والأحكام',
  lastUpdatedLabel: 'تاريخ آخر تحديث',
  lastUpdated: '18 ديسمبر 2026',
  tocLabel: 'في هذه الصفحة',
  tocAriaLabel: 'أقسام الشروط والأحكام',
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
        { kind: 'p', text: 'مرحباً بكم في Brain Media.' },
        {
          kind: 'p',
          text: 'تحدد هذه الشروط والأحكام القواعد والضوابط المنظمة لاستخدام موقع Brain Media والاستفادة من الخدمات التي تقدمها الشركة.',
        },
        {
          kind: 'p',
          text: 'باستخدام الموقع أو طلب أي من خدماتنا أو توقيع عقد تقديم الخدمات، يقر العميل بأنه اطلع على هذه الشروط والأحكام وفهمها، ويوافق على الالتزام بها إلى جانب الشروط التفصيلية الواردة في عقد الخدمة الخاص به.',
        },
      ],
    },
    {
      id: 'services',
      title: 'الخدمات المقدمة',
      blocks: [
        {
          kind: 'p',
          text: 'تقدم Brain Media مجموعة متكاملة من خدمات التسويق والتصميم والتطوير الرقمي، وتشمل على سبيل المثال لا الحصر:',
        },
        {
          kind: 'list',
          items: [
            'تصميم الشعارات والهويات البصرية وبناء العلامات التجارية.',
            'تصميم وتطوير المواقع الإلكترونية والمتاجر الإلكترونية.',
            'تطوير الحلول الرقمية ودمج تقنيات الذكاء الاصطناعي.',
            'ربط المواقع ببوابات الدفع الإلكتروني وخدمات الشحن والتوصيل.',
            'إنشاء وتطوير وإدارة حسابات التواصل الاجتماعي.',
            'تصميم المحتوى والمنشورات والمواد التسويقية.',
            'التصوير الفوتوغرافي وتصوير الفيديو وإنتاج المحتوى المرئي والمونتاج.',
            'تخطيط وإدارة الحملات الإعلانية الرقمية عبر مختلف المنصات.',
            'تقديم الاستشارات والخدمات التسويقية والاستراتيجية.',
          ],
        },
        {
          kind: 'p',
          text: 'تختلف تفاصيل كل خدمة ونطاق العمل والمخرجات والمدة والتكاليف وفقاً للعرض التجاري وعقد الخدمة المعتمد بين الطرفين.',
        },
      ],
    },
    {
      id: 'requests-and-contracts',
      title: 'طلب الخدمات وإبرام العقود',
      blocks: [
        {
          kind: 'p',
          text: 'يتم تحديد نطاق العمل والتكاليف والمدة الزمنية والمخرجات المتفق عليها من خلال عرض السعر أو المقترح التجاري وعقد الخدمة.',
        },
        {
          kind: 'p',
          text: 'ويصبح الاتفاق ملزماً للطرفين بعد استكمال إجراءات الموافقة والتوقيع وفقاً لما هو موضح في العقد.',
        },
        {
          kind: 'p',
          text: 'ويتحمل العميل مسؤولية مراجعة تفاصيل الخدمة ونطاق العمل والمخرجات والالتزامات قبل توقيع العقد.',
        },
      ],
    },
    {
      id: 'payment-and-refunds',
      title: 'سياسة الدفع وعدم استرداد المبالغ',
      blocks: [
        {
          kind: 'p',
          text: 'عند توقيع العميل على عقد تقديم الخدمات مع Brain Media وسداد الرسوم أو التكاليف المتفق عليها، يُعد ذلك موافقة نهائية على نطاق العمل والخدمات وشروط التعاقد الواردة في العقد.',
        },
        {
          kind: 'p',
          text: 'وبناءً عليه، فإن المبالغ المدفوعة مقابل الخدمات المتعاقد عليها غير قابلة للاسترداد، كلياً أو جزئياً، بمجرد توقيع العقد وسداد قيمته، وذلك نظراً لارتباط التعاقد بتخصيص الموارد والوقت والجهد والبدء في إجراءات تنفيذ المشروع.',
        },
        {
          kind: 'p',
          text: 'ولا يؤثر هذا البند على أي حقوق أو التزامات لا يجوز استبعادها بموجب القوانين المعمول بها في دولة الإمارات العربية المتحدة.',
        },
      ],
    },
    {
      id: 'client-obligations',
      title: 'التزامات العميل',
      blocks: [
        { kind: 'p', text: 'يلتزم العميل بما يلي:' },
        {
          kind: 'list',
          items: [
            'تقديم جميع المعلومات والمواد والملفات المطلوبة لتنفيذ المشروع.',
            'تزويد Brain Media بالمحتوى والمراجع والبيانات الصحيحة اللازمة للعمل.',
            'مراجعة التصاميم والمخرجات وتقديم الملاحظات والاعتمادات خلال المدد المتفق عليها.',
            'الالتزام بالمواعيد المحددة لسداد الدفعات.',
            'التأكد من امتلاكه الحقوق والتراخيص اللازمة للمواد التي يقدمها للشركة.',
            'عدم استخدام مخرجات المشروع بطريقة تخالف القوانين أو حقوق الأطراف الأخرى.',
            'تعيين شخص مسؤول عن التواصل والاعتمادات، متى تطلب المشروع ذلك.',
          ],
        },
      ],
    },
    {
      id: 'revisions',
      title: 'سياسة التعديلات والمراجعات',
      blocks: [
        {
          kind: 'p',
          text: 'يلتزم العميل بحدود التعديلات والمراجعات المحددة لكل خدمة وفقاً لما هو موضح في عقد الخدمة المبرم بين الطرفين.',
        },
        {
          kind: 'p',
          text: 'وتشمل هذه الحدود عدد جولات التعديل ونطاقها وطبيعتها، ولا تُعد الطلبات التي تتجاوز النطاق المتفق عليه تعديلات مشمولة ضمن قيمة العقد.',
        },
        {
          kind: 'p',
          text: 'ويحق لـ Brain Media تقديم عرض سعر إضافي لتنفيذ التعديلات أو الطلبات الإضافية، ولا يتم تنفيذها إلا بعد موافقة العميل على التكاليف الإضافية.',
        },
        {
          kind: 'p',
          text: 'كما يلتزم العميل بتقديم ملاحظاته واعتماداته والمواد والمعلومات المطلوبة خلال المدد المحددة للمشروع.',
        },
        {
          kind: 'p',
          text: 'وفي حال تأخر العميل في إرسال الملاحظات أو طلب تعديلات إضافية أو متكررة تؤثر على سير العمل والجدول الزمني، يحق لـ Brain Media تمديد مدة تنفيذ المشروع بما يتناسب مع فترة التأخير والوقت الإضافي اللازم لتنفيذ التعديلات، دون اعتبار ذلك إخلالاً بموعد التسليم من جانب الشركة.',
        },
      ],
    },
    {
      id: 'timeline-and-delivery',
      title: 'المدة الزمنية وتسليم المشاريع',
      blocks: [
        {
          kind: 'p',
          text: 'يتم تحديد المدة الزمنية لتنفيذ كل مشروع وفقاً لنطاق العمل المتفق عليه في عقد الخدمة.',
        },
        {
          kind: 'p',
          text: 'وتبدأ مدة التنفيذ وفقاً لما يحدده العقد، مع مراعاة استلام المتطلبات والمواد اللازمة والدفعات المستحقة.',
        },
        {
          kind: 'p',
          text: 'قد تتأثر مواعيد التسليم في حال تأخر العميل في تقديم المعلومات أو الملفات أو الاعتمادات المطلوبة، أو في حال طلب تعديلات إضافية تؤثر على سير العمل.',
        },
        {
          kind: 'p',
          text: 'وفي هذه الحالات، يتم تعديل الجدول الزمني بما يتناسب مع التأخير ومتطلبات التنفيذ الإضافية.',
        },
      ],
    },
    {
      id: 'intellectual-property',
      title: 'حقوق الملكية الفكرية واستخدام الأعمال',
      blocks: [
        {
          kind: 'p',
          text: 'تخضع حقوق الملكية الفكرية والتصاميم والمخرجات النهائية للمشروع لما يتم الاتفاق عليه في عقد الخدمة الخاص بالعميل.',
        },
        {
          kind: 'p',
          text: 'ويجب أن يوضح العقد نطاق الحقوق التي يحصل عليها العميل، وآلية تسليم الملفات النهائية، وأي حقوق أو تراخيص متعلقة بالمواد المستخدمة في المشروع.',
        },
        {
          kind: 'p',
          text: 'ولا يعني تسليم المعاينات أو المسودات أو المفاهيم الأولية انتقال حقوق استخدامها التجاري إلى العميل، ما لم يتم اعتمادها وتسوية الالتزامات المالية المرتبطة بها وفقاً للعقد.',
        },
      ],
    },
    {
      id: 'portfolio-rights',
      title: 'حق Brain Media في عرض المشاريع واستخدامها ضمن معرض الأعمال',
      blocks: [
        {
          kind: 'p',
          text: 'تحتفظ Brain Media بحق عرض المشاريع والأعمال التي قامت بتنفيذها لصالح العملاء ضمن معرض أعمالها (Portfolio)، وموقعها الإلكتروني، وحساباتها الرسمية على منصات التواصل الاجتماعي، والمواد التعريفية والتسويقية الخاصة بالشركة، بهدف إبراز خبراتها وأعمالها السابقة.',
        },
        {
          kind: 'p',
          text: 'ويشمل ذلك عرض التصاميم والهويات البصرية والمواقع الإلكترونية والمواد الإبداعية والمخرجات النهائية للمشاريع، مع مراعاة عدم إفشاء المعلومات السرية أو البيانات غير المصرح بنشرها.',
        },
        {
          kind: 'p',
          text: 'وفي حال رغبة العميل في الاحتفاظ بسرية المشروع أو منع Brain Media من نشره أو استخدامه ضمن معرض أعمالها ومنصاتها، يجب النص على ذلك صراحةً في العقد الخاص بالعميل قبل بدء تنفيذ المشروع.',
        },
        {
          kind: 'p',
          text: 'وفي هذه الحالة، يتم الاتفاق على رسوم إضافية مقابل حقوق حصرية أو قيود النشر وعدم عرض المشروع، وفقاً لطبيعة الخدمة ونطاق الحقوق المطلوبة، ويتم توثيق ذلك ضمن العقد أو ملحق تعاقدي مستقل.',
        },
      ],
    },
    {
      id: 'third-parties',
      title: 'الخدمات والأطراف الخارجية',
      blocks: [
        {
          kind: 'p',
          text: 'قد تعتمد بعض الخدمات المقدمة من Brain Media على منصات أو أدوات أو مزودي خدمات خارجيين، مثل:',
        },
        {
          kind: 'list',
          items: [
            'منصات الإعلانات الرقمية.',
            'خدمات الاستضافة والنطاقات.',
            'بوابات الدفع الإلكتروني.',
            'شركات الشحن والتوصيل.',
            'الأدوات والبرمجيات التقنية.',
            'خدمات الذكاء الاصطناعي.',
          ],
        },
        {
          kind: 'p',
          text: 'تخضع الخدمات المقدمة من هذه الأطراف لشروطها وسياساتها الخاصة، وقد تتغير تكاليفها أو خصائصها أو مدى توفرها وفقاً لسياسات الجهات المزودة.',
        },
        {
          kind: 'p',
          text: 'ولا تتحمل Brain Media مسؤولية الأعطال أو التغييرات أو القرارات التي تصدر عن الأطراف الخارجية خارج نطاق سيطرتها، مع التزامها ببذل العناية المهنية اللازمة لمعالجة المشكلات التي تدخل ضمن نطاق خدماتها.',
        },
      ],
    },
    {
      id: 'campaigns-and-budgets',
      title: 'الحملات الإعلانية والميزانيات التسويقية',
      blocks: [
        {
          kind: 'p',
          text: 'تخضع إدارة الحملات الإعلانية لنطاق الخدمة المتفق عليه في عقد العميل.',
        },
        {
          kind: 'p',
          text: 'ولا تُعد الميزانيات الإعلانية المدفوعة لمنصات مثل Meta وGoogle وTikTok وغيرها مشمولة ضمن رسوم إدارة الحملات، ما لم ينص العقد صراحةً على خلاف ذلك.',
        },
        {
          kind: 'p',
          text: 'يتحمل العميل تكاليف الميزانيات الإعلانية وأي رسوم مباشرة تفرضها المنصات الإعلانية أو مزودو الخدمات الخارجيون.',
        },
        {
          kind: 'p',
          text: 'وتعمل Brain Media على إدارة الحملات وتحسين أدائها وفقاً للأهداف والاستراتيجية المتفق عليها، دون ضمان تحقيق نتائج أو أرقام مبيعات أو عوائد محددة، نظراً لتأثر النتائج بعوامل متعددة تشمل السوق والمنافسة وسلوك الجمهور وسياسات المنصات والميزانيات المتاحة.',
        },
      ],
    },
    {
      id: 'confidentiality',
      title: 'السرية وحماية معلومات العملاء',
      blocks: [
        {
          kind: 'p',
          text: 'تلتزم Brain Media بالتعامل مع المعلومات والملفات والبيانات التي يقدمها العملاء بسرية، وعدم استخدامها خارج نطاق تنفيذ الخدمات المتفق عليها، باستثناء الحالات التي يوافق عليها العميل أو التي يسمح بها أو يوجبها القانون.',
        },
        {
          kind: 'p',
          text: 'كما يلتزم العميل بعدم مشاركة المعلومات الداخلية أو المواد السرية الخاصة بالشركة دون موافقة مسبقة.',
        },
      ],
    },
    {
      id: 'limitation-of-liability',
      title: 'حدود المسؤولية',
      blocks: [
        {
          kind: 'p',
          text: 'تبذل Brain Media العناية المهنية اللازمة لتنفيذ الخدمات وفقاً للمعايير المتفق عليها في العقد.',
        },
        {
          kind: 'p',
          text: 'ولا تتحمل الشركة المسؤولية عن الأضرار أو الخسائر الناتجة عن معلومات غير صحيحة يقدمها العميل، أو تأخره في تزويد الشركة بالمتطلبات، أو قرارات الأطراف الخارجية، أو الظروف الخارجة عن السيطرة المعقولة للشركة.',
        },
        {
          kind: 'p',
          text: 'ولا يحد هذا البند من أي مسؤولية لا يجوز استبعادها أو تقييدها بموجب القوانين المعمول بها.',
        },
      ],
    },
    {
      id: 'changes-to-terms',
      title: 'التعديلات على الشروط والأحكام',
      blocks: [
        {
          kind: 'p',
          text: 'تحتفظ Brain Media بحق تحديث أو تعديل هذه الشروط والأحكام عند الحاجة، وسيتم نشر النسخة المحدثة على الموقع مع تعديل تاريخ آخر تحديث.',
        },
        {
          kind: 'p',
          text: 'وتسري الشروط المحدثة على استخدام الموقع والطلبات الجديدة بعد نشرها، دون المساس بالشروط الخاصة بالعقود الموقعة سابقاً، ما لم يتفق الطرفان كتابةً على خلاف ذلك.',
        },
      ],
    },
    {
      id: 'governing-law',
      title: 'القانون الواجب التطبيق وتسوية النزاعات',
      blocks: [
        {
          kind: 'p',
          text: 'تخضع هذه الشروط والأحكام للقوانين المعمول بها في دولة الإمارات العربية المتحدة.',
        },
        {
          kind: 'p',
          text: 'وفي حال نشوء أي خلاف يتعلق باستخدام الموقع أو تقديم الخدمات، يسعى الطرفان إلى تسويته ودياً أولاً، وفي حال تعذر ذلك تتم معالجة النزاع وفقاً للإجراءات والاختصاصات القضائية المقررة قانوناً.',
        },
      ],
    },
    {
      id: 'contact-us',
      title: 'التواصل معنا',
      blocks: [
        {
          kind: 'p',
          text: 'لأي استفسارات تتعلق بهذه الشروط والأحكام، يمكنكم التواصل مع Brain Media عبر:',
        },
        { kind: 'contact' },
      ],
    },
  ],
};

export const TERMS_CONDITIONS: Record<'en' | 'ar', TermsCopy> = { en, ar };
