/* ------------------------------------------------------------------ */
/* About page copy — both locales.                                    */
/* The story is the provided "About Us" narrative; below it the five   */
/* connected disciplines render as one integrated journey.             */
/* ------------------------------------------------------------------ */

export interface AboutStep {
  /** English discipline name (kept in English in both locales). */
  title: string;
  description: string;
}

export interface AboutCopy {
  metaTitle: string;
  metaDescription: string;
  ogLocale: string;
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  meta: string;
  brand: string;
  /** Paragraphs may wrap brand names in **double asterisks**. */
  paragraphs: readonly string[];
  highlight: string;
  closing: string;
  signature: string;
  system: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    lead: string;
    steps: readonly AboutStep[];
  };
}

const en: AboutCopy = {
  metaTitle: 'About Us — Brain Media',
  metaDescription:
    'Brain Media is an integrated marketing and brand-building partner in the UAE — from strategy, identity and websites to content, production and digital growth.',
  ogLocale: 'en_US',
  eyebrow: 'About Us',
  titleLead: 'We build brands,',
  titleAccent: 'and lead their journey toward growth.',
  meta: 'Abu Dhabi · United Arab Emirates',
  brand: 'Brain Media',
  paragraphs: [
    'At **Brain Media**, we believe that building a successful brand does not begin with a single service, nor is it achieved through separate marketing solutions; it begins with an integrated strategic vision in which every step connects to the next, creating a coherent experience, a strong identity and an influential digital presence.',
    'We are your strategic and integrated partner on the journey of building and developing your brand. We accompany you from the very first idea and work to establish your brand from the ground up — starting with creating the logo and designing the visual identity that reflects its personality and values, all the way to building its digital presence and developing its marketing tools.',
    'We design and develop websites using the latest technologies and digital solutions, employing artificial intelligence technologies wherever they add real value, and integrating online payment gateways and shipping and delivery systems to provide an integrated digital experience that serves your business and simplifies your customers’ journey.',
    'Our journey does not stop at building the identity and the website. We create, develop and manage social media accounts, produce creative content, design posts and visual materials, and handle photography, video production and editing — alongside planning and managing advertising campaigns across various digital platforms.',
  ],
  highlight:
    'What sets Brain Media apart is that we do not treat these services as separate tasks, but as one interconnected system. Visual identity establishes the look of the brand, the website turns its presence into a digital experience, content strengthens its connection with its audience, and advertising campaigns expand its reach and support its commercial goals.',
  closing:
    'From the first idea, to building the brand, to launching, developing and growing it — we work with you at every stage, with one vision and one goal: to build a strong foundation and a growth-ready future for your brand.',
  signature: 'Brain Media — From idea to growth, your partner at every step.',
  system: {
    eyebrow: 'One system',
    titleLead: 'One integrated system.',
    titleAccent: 'Every step leads to the next.',
    lead: 'The work journey moves through five connected stages — not separate tasks, but one continuous line from the first idea to sustainable growth.',
    steps: [
      {
        title: 'Brand Foundation',
        description: 'Establishing the brand, the logo and the visual identity.',
      },
      {
        title: 'Digital Development',
        description:
          'Designing and developing websites and connecting digital systems and services.',
      },
      {
        title: 'Social Media Management',
        description: 'Creating, developing and managing social media accounts.',
      },
      {
        title: 'Creative Production',
        description: 'Creative design, photography, video production and editing.',
      },
      {
        title: 'Digital Marketing',
        description:
          'Planning and managing advertising campaigns, improving performance and achieving goals.',
      },
    ],
  },
};

const ar: AboutCopy = {
  metaTitle: 'من نحن — Brain Media',
  metaDescription:
    'Brain Media شريكك الاستراتيجي المتكامل في بناء العلامات التجارية وتطويرها — من الهوية والمواقع إلى المحتوى والإنتاج والنمو الرقمي.',
  ogLocale: 'ar_AE',
  eyebrow: 'من نحن',
  titleLead: 'نبني العلامات التجارية،',
  titleAccent: 'ونقود رحلتها نحو النمو.',
  meta: 'أبوظبي · دولة الإمارات العربية المتحدة',
  brand: 'Brain Media',
  paragraphs: [
    'في **Brain Media**، نؤمن بأن بناء علامة تجارية ناجحة لا يبدأ بخدمة واحدة، ولا يتحقق من خلال حلول تسويقية منفصلة؛ بل يبدأ برؤية استراتيجية متكاملة، تتصل فيها كل خطوة بما بعدها لتصنع تجربة متناسقة وهوية قوية وحضوراً رقمياً مؤثراً.',
    'نحن شريكك الاستراتيجي والتكاملي في رحلة بناء وتطوير علامتك التجارية؛ نرافقك منذ الفكرة الأولى، ونعمل على تأسيس علامتك من الصفر، بدءاً من ابتكار الشعار وتصميم الهوية البصرية التي تعكس شخصيتها وقيمها، وصولاً إلى بناء حضورها الرقمي وتطوير أدواتها التسويقية.',
    'نصمم ونطور المواقع الإلكترونية باستخدام أحدث التقنيات والحلول الرقمية، مع توظيف تقنيات الذكاء الاصطناعي حيثما تضيف قيمة حقيقية، ودمج بوابات الدفع الإلكتروني وأنظمة الشحن والتوصيل، لتوفير تجربة رقمية متكاملة تخدم أعمالك وتسهّل رحلة عملائك.',
    'ولا تتوقف رحلتنا عند بناء الهوية والموقع؛ بل نعمل على إنشاء وتطوير وإدارة حسابات التواصل الاجتماعي، وإنتاج المحتوى الإبداعي، وتصميم المنشورات والمواد البصرية، والتصوير وإنتاج الفيديو والمونتاج، إلى جانب تخطيط وإدارة الحملات الإعلانية عبر مختلف المنصات الرقمية.',
  ],
  highlight:
    'ما يميز Brain Media هو أننا لا نتعامل مع هذه الخدمات كمهام منفصلة، بل كمنظومة واحدة مترابطة. فالهوية البصرية تؤسس لشكل العلامة، والموقع الإلكتروني يحوّل حضورها إلى تجربة رقمية، والمحتوى يعزز تواصلها مع جمهورها، والحملات الإعلانية توسّع انتشارها وتدعم أهدافها التجارية.',
  closing:
    'من أول فكرة، إلى بناء العلامة، إلى إطلاقها وتطويرها ونموها؛ نعمل معك في كل مرحلة، برؤية واحدة وهدف واحد: أن نبني لعلامتك التجارية أساساً قوياً ومستقبلاً قابلاً للنمو.',
  signature: 'Brain Media — من الفكرة إلى النمو، شريكك في كل خطوة.',
  system: {
    eyebrow: 'منظومة واحدة',
    titleLead: 'منظومة متكاملة،',
    titleAccent: 'كل خطوة تقود إلى التالية.',
    lead: 'تسير رحلة العمل عبر خمس مراحل مترابطة — ليست مهام منفصلة، بل خط واحد متصل من الفكرة الأولى إلى النمو المستدام.',
    steps: [
      {
        title: 'Brand Foundation',
        description: 'تأسيس العلامة التجارية والشعار والهوية البصرية.',
      },
      {
        title: 'Digital Development',
        description: 'تصميم وتطوير المواقع الإلكترونية وربط الأنظمة والخدمات الرقمية.',
      },
      {
        title: 'Social Media Management',
        description: 'إنشاء وتطوير وإدارة حسابات التواصل الاجتماعي.',
      },
      {
        title: 'Creative Production',
        description: 'التصميم الإبداعي، التصوير، إنتاج الفيديو والمونتاج.',
      },
      {
        title: 'Digital Marketing',
        description: 'تخطيط وإدارة الحملات الإعلانية وتحسين الأداء وتحقيق الأهداف.',
      },
    ],
  },
};

export const ABOUT_CONTENT: Record<'en' | 'ar', AboutCopy> = { en, ar };
