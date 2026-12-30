import type { ProductionSlug } from '../production';
import type { ReelSlug } from '../reels';
import type { WorkSlug } from '../work';

/**
 * The rule that opens a section: the section name on one edge, a short aside
 * on the other. The numbers that used to sit in front of the name are gone —
 * the page reads as a continuous argument, not a numbered list.
 */
export interface SectionHeadCopy {
  /** Section name, e.g. "Services". */
  label: string;
  /** Short kicker on the opposite side of the rule. */
  aside: string;
}

export interface ReelCopy {
  /** Portfolio section, e.g. "Restaurants". */
  category: string;
  /** The brand the loop was shot for. */
  project: string;
  /** What that whole section holds, straight from the deck. */
  counts: string;
}

/** One station on the services line. */
export interface ServiceItem {
  /** Two-digit order marker, e.g. "01". */
  step: string;
  /** The service name, kept to one line where possible. */
  name: string;
  /** One sentence on what the discipline actually does. */
  summary: string;
  /** The concrete deliverables, short nouns only. */
  includes: readonly string[];
}

/** One project on the work wall. */
export interface WorkProjectCopy {
  /** The name as the brand writes it. */
  name: string;
  /** One sentence under the name, in the Instrument caption rhythm. */
  description: string;
  /** Sector and city, e.g. "Café · Abu Dhabi" — one line, never wraps to three. */
  meta: string;
  /** What we actually delivered, short nouns only. */
  scope: readonly string[];
}

/**
 * The archive page (`/[locale]/work`). The category names themselves come from
 * the manifest so a new discipline cannot drift between data and interface;
 * everything here is the chrome around them.
 */
export interface WorkArchiveCopy {
  eyebrow: string;
  /** The heading is split so the closing word can carry the accent colour. */
  titleLead: string;
  titleAccent: string;
  lead: string;
  /** Link in the archive toolbar that opens the reel library (`/[locale]/reels`). */
  reelsLink: string;
  statsProjects: string;
  statsIdentities: string;
  statsProductions: string;
  statsDigital: string;
  filtersLabel: string;
  all: string;
  featured: string;
  viewLabel: string;
  sheet: string;
  index: string;
  indexProject: string;
  indexCategory: string;
  indexSector: string;
  indexYear: string;
  indexHint: string;
  empty: string;
  /** Read before the count in the live region, e.g. "Showing". */
  showing: string;
  /** Sits between the visible count and the total, e.g. "of". */
  of: string;
  project: string;
  projects: string;
  /** Shown above the sheet when scripting is off; all projects stay visible. */
  noscript: string;
  openProject: string;
  featuredLabel: string;
  formatLabel: string;
  metaTitle: string;
  metaDescription: string;
}

/** One project page (`/[locale]/work/[slug]`). */
export interface WorkCaseCopy {
  back: string;
  indexLabel: string;
  /** Joins the index and the total, e.g. "12 of 48". */
  of: string;
  servicesLabel: string;
  sectorLabel: string;
  locationLabel: string;
  yearLabel: string;
  categoryLabel: string;
  visit: string;
  next: string;
  previous: string;
  /** Names the previous / next navigation landmark. */
  pagerLabel: string;
  related: string;
  allWork: string;
  galleryLabel: string;
  /** Opens the card that links a paired case (e.g. the TEDx website) under the gallery. */
  companionLabel: string;
  companionCta: string;
  /** Rule label above the event reels section (case pages that carry one). */
  reelsLabel: string;
  /** Link on that rule pointing at the full reel library. */
  reelsAll: string;
  image: string;
  close: string;
  notFoundTitle: string;
  notFoundBody: string;
  notFoundCta: string;
}

/** One claim on the USP bento. */
export interface UspCardCopy {
  /** The claim, kept to one or two lines. */
  title: string;
  /** One supporting sentence. */
  description: string;
}

/** One stage on the process board. */
export interface ProcessStageCopy {
  /** Two-digit order marker, e.g. "01". */
  number: string;
  /** Stage name, kept to one line inside the 348px card. */
  title: string;
  /** One sentence on what happens at this stage. */
  description: string;
  /** Mask file under `/assets/10-process/`. */
  icon: string;
}

/** One package card in the packages section. */
export interface PackageCardCopy {
  /** Stable slug used for DOM ids and WhatsApp attribution. */
  id: string;
  /** Running two-digit marker across all package cards. */
  number: string;
  /** The package name, verbatim from the approved list. */
  name: string;
  /** Technical subtitle or audience, only where the source states one. */
  note?: string;
  /** Bullet items, literal from the approved list. */
  items: readonly string[];
  /** Exclusions and client-side costs shown under the items; each entry is one note. */
  notes?: readonly string[];
  /** The large value that takes the price slot — a timeline or a count. */
  value: string;
  /** What the value counts, e.g. "weeks", "working days", "print items". */
  unit: string;
  /** Two short lines for the handwritten signature; `\n` splits the lines. */
  tagline: string;
  /** Marks the one recommended package. */
  recommended?: boolean;
}

/** One tab of the packages section. */
export interface PackageGroupCopy {
  /** `websites` | `identity` | `video` | `digital`. */
  id: string;
  /** Tab label. */
  label: string;
  /** The line above the grid for this group. */
  intro: string;
  /** The group's cards, in approved order. */
  cards: readonly PackageCardCopy[];
}

/** One loop on the production rail. */
export interface ProductionItem {
  /** The brand the loop was shot for, written the way the brand writes it. */
  client: string;
  /** What the clip is of — two words at most. */
  sector: string;
}

/** One reel in the library and the lightbox. */
export interface ReelItemCopy {
  /** Speaker or reel name; speaker names stay in English in both locales. */
  title: string;
  /** One-line context under the title, e.g. "TEDx Al Falah Youth". */
  meta: string;
}

/**
 * The player chrome shared by the reel library wall and the embedded wall on
 * the TEDx event case page.
 */
export interface ReelsWallCopy {
  /** Accessible name of a card while its reel is stopped. */
  play: string;
  /** Accessible name of the player control while the reel is running. */
  pause: string;
  /** Accessible name once the reel has reached its last frame. */
  replay: string;
  /** Dismisses the player. */
  close: string;
  /** Previous / next reel inside the open player. */
  previous: string;
  next: string;
  /** Accessible name of the modal player. */
  dialogLabel: string;
  /** Small link under a TEDx reel card that opens the event case page. */
  caseLink: string;
}

/** The reel library page (`/[locale]/reels`). */
export interface ReelsCopy extends ReelsWallCopy {
  metaTitle: string;
  metaDescription: string;
  titleLead: string;
  titleAccent: string;
  lead: string;
  /** Keyed by reel slug; the order itself lives in `lib/reels.ts`. */
  items: Readonly<Record<ReelSlug, ReelItemCopy>>;
}

/** One side of the value argument: the broken way and the resolved way. */
export interface ValueState {
  /** Two-digit order marker, e.g. "01". */
  step: string;
  /** Small label beside the step, e.g. "The usual way". */
  kicker: string;
  /** The sentence that carries the side's point. */
  title: string;
  /** One supporting line — the whole argument, kept short. */
  line: string;
}

/**
 * The single source of truth for every translated string on the site.
 *
 * Both `en.ts` and `ar.ts` are checked against this interface with
 * `satisfies Dictionary`, so a missing or extra key fails `next build`
 * instead of surfacing as an empty label in production.
 */
export interface Dictionary {
  meta: {
    title: string;
    description: string;
    ogLocale: string;
  };
  nav: {
    home: string;
    primary: string;
    services: string;
    work: string;
    about: string;
    packages: string;
    faq: string;
    contact: string;
    whatsapp: string;
    whatsappAria: string;
    instagram: string;
    pinterest: string;
    menu: string;
    close: string;
    language: string;
    switchTo: string;
    /** Header-only services dropdown, mirroring the reference nav pattern. */
    servicesMenu: string;
    servicesLead: string;
    servicesAll: string;
    serviceItems: readonly {
      title: string;
      description: string;
    }[];
  };
  hero: {
    eyebrow: string;
    /** Latin brand wordmark that sits behind the neural brain. */
    wordmark: string;
    /** Rendered one line per entry on tablet and desktop; the accent line is outlined. */
    titleLines: readonly string[];
    accentLine: number;
    /** Two-line composition shown on phones (≤767px). */
    titleLinesMobile: readonly string[];
    accentLineMobile: number;
    primaryCta: string;
    secondaryCta: string;
    workCta: string;
    /** Prefilled WhatsApp text, kept per locale. */
    whatsappMessage: string;
    location: string;
    year: string;
    scroll: string;
    /** Continuous service marquee carried on the hero floor strip. */
    floor: {
      /** Accessible name for the ticker. */
      label: string;
      /** One entry per icon; `key` picks the matching line icon. */
      items: readonly {
        key: string;
        label: string;
      }[];
    };
  };
  intro: {
    /** The heading is split so the closing phrase can carry the accent colour. */
    titleLead: string;
    titleAccent: string;
    lead: string;
    note: string;
    /** Accessible name for the origin map. */
    mapLabel: string;
    location: {
      /** The beacon label on the UAE outline. */
      node: string;
    };
  };
  value: SectionHeadCopy & {
    /** The heading is split: the muted half states the problem, the ink half the standard. */
    titleLead: string;
    titleAccent: string;
    /** The two supporting paragraphs beside the headline. */
    paragraphs: readonly string[];
    /** The five disciplines, one per column of the grid. */
    cards: readonly {
      step: string;
      title: string;
      line: string;
    }[];
    /** The scattered state, read beside the stack. */
    before: {
      kicker: string;
      title: string;
      line: string;
    };
    /** The resolved state, swapped in as the cards land. */
    after: {
      kicker: string;
      title: string;
      line: string;
    };
    /** Caption under the target frame once everything is in place. */
    frameCaption: string;
    /** The calibration readout that rides above the monolith. */
    telemetry: {
      /** Scattered state, e.g. "5 disconnected channels". */
      statusBefore: string;
      /** Locked state, e.g. "Brain Media core // locked". */
      statusAfter: string;
      /** Label in front of the drift number, e.g. "Drift tolerance". */
      toleranceLabel: string;
      /** Readout under each plate's drift value once it lands. */
      locked: string;
    };
    quote: string;
  };
  services: SectionHeadCopy & {
    /** The heading is split so one phrase can carry the accent colour. */
    titleLead: string;
    titleAccent: string;
    lead: string;
    /** Five stations, in the order the work travels. */
    items: readonly ServiceItem[];
    /** Read out before the deliverables line, for screen readers. */
    includesLabel: string;
    /** Split like the heading, so the closing line can land on an accent. */
    noteLead: string;
    noteAccent: string;
  };
  work: SectionHeadCopy & {
    /** The heading is split into three parts so the middle phrase can carry the accent. */
    titleLead: string;
    titleAccent: string;
    titleTail: string;
    /** Keyed by manifest slug; the order itself lives in `lib/work.ts`. */
    projects: Readonly<Record<WorkSlug, WorkProjectCopy>>;
    /** Sits on the media when a card is hovered or focused. */
    openProject: string;
    /** CTA under the grid; `{count}` is replaced with the archive total. */
    viewAll: string;
  };
  workArchive: WorkArchiveCopy;
  workCase: WorkCaseCopy;
  /**
   * The rail: seven reels held like plates on a shallow curve. Each one rests
   * on its still and plays once with sound when its play square is pressed;
   * the one in the middle names the stage.
   */
  production: {
    /** The rule that opens the band, same shape as every other section. */
    label: string;
    aside: string;
    title: string;
    /** Accessible name of the play control while the centre clip is stopped. */
    play: string;
    /** Accessible name of the same control while the centre clip is running. */
    pause: string;
    /** Small label in the detail overlay, e.g. "Reel 03". */
    reel: string;
    /** Dismisses the detail overlay. */
    close: string;
    /** Link in the stage footer that opens the full reel library. */
    allReels: string;
    /** Keyed by reel slug; the order itself lives in `lib/production.ts`. */
    items: Readonly<Record<ProductionSlug, ProductionItem>>;
  };
  /** The reel library (`/[locale]/reels`): every vertical film in one place. */
  reels: ReelsCopy;
  /**
   * §07 — the five-card bento. Five claims, five small machines: a conveyor
   * of disciplines, a gauge, a one-press delivery, coins compounding out of
   * a vault, and the local market wired back to the mark.
   */
  usp: {
    /** The heading is split so the closing phrase can carry the accent colour. */
    titleLead: string;
    titleAccent: string;
    cards: {
      integrated: UspCardCopy;
      strategy: UspCardCopy;
      delivery: UspCardCopy;
      partnership: UspCardCopy;
      market: UspCardCopy;
    };
    /** Copy that lives inside the gauge artwork. */
    gauge: {
      /** The live chip beside the pulsing dot. */
      live: string;
      /** Words cycled through the readout as the needle moves. */
      readouts: readonly string[];
    };
    /** Label on the button the cursor presses. */
    action: {
      label: string;
    };
    /** Chips wired around the mark. */
    flow: {
      labels: readonly string[];
    };
  };
  /**
   * §08 — the end-to-end journey, reusing the process board mechanic: a key
   * at the centre, a line drawn stage by stage, and four cards the path
   * passes through.
   */
  process: {
    /** The heading is split so the closing phrase can carry the ink colour. */
    titleLead: string;
    titleAccent: string;
    /** The aside that sits opposite the heading. */
    aside: string;
    stages: readonly ProcessStageCopy[];
  };
  packages: {
    /** Small label above the heading. */
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    aside: string;
    /** Accessible name for the tab list. */
    tablistLabel: string;
    /** The button on every package card. */
    cta: string;
    /** The badge on the recommended card. */
    recommendedLabel: string;
    /** Label above a card's notes list. */
    notesLabel: string;
    /** WhatsApp template; `{package}` is replaced with the card name. */
    whatsappMessage: string;
    /** The shared bar under the grid for people who are unsure. */
    helperTitle: string;
    helperText: string;
    helperCta: string;
    helperMessage: string;
    groups: readonly PackageGroupCopy[];
  };
  /**
   * §10 — the partner wall: one quiet marquee of every approved logo.
   * The marks are decorative, so the copy lives in the heading only.
   */
  partners: {
    /** Small label above the heading. */
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    aside: string;
    /** Accessible name for the logo wall. */
    ariaLabel: string;
  };
  /**
   * §12 — the objections wall: the eight questions that stop people from
   * writing, answered in plain language before the final CTA.
   */
  faq: {
    /** Small label above the heading. */
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    aside: string;
    /** Accessible name for the accordion list. */
    listLabel: string;
    items: readonly {
      question: string;
      answer: string;
    }[];
    helper: {
      title: string;
      body: string;
      /** Label on the primary WhatsApp button. */
      whatsapp: string;
      /** Prefilled WhatsApp text, kept per locale. */
      whatsappMessage: string;
    };
  };
  /**
   * §13 — the closing move. One action, stated once, with the direct
   * lines beside it for people who would rather write than click.
   */
  contact: {
    /** Small label above the heading. */
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    lead: string;
    /** Primary WhatsApp button. */
    cta: string;
    /** Prefilled WhatsApp text, kept per locale. */
    whatsappMessage: string;
    /** One reassurance line under the button. */
    note: string;
    /** Label above the direct-contact rows. */
    directLabel: string;
    /** Row labels; the values themselves live in `lib/site.ts`. */
    instagram: string;
    pinterest: string;
    email: string;
    whatsapp: string;
    location: string;
  };
  /**
   * §14 — the Instagram window: a static profile card and a grid of the
   * latest posts, closing the page after the contact move.
   */
  instagram: {
    eyebrow: string;
    titleLead: string;
    titleAccent: string;
    lead: string;
    /** Primary follow button. */
    cta: string;
    /** Stat labels; the numbers live in `lib/instagram.ts`. */
    postsLabel: string;
    followersLabel: string;
    followingLabel: string;
    /** Accessible name for the post grid. */
    galleryLabel: string;
  };
  /**
   * The footer: the closing wordmark and the quiet bottom bar. The old
   * studio cards and link columns are gone.
   */
  footer: {
    /** Bottom bar. */
    rights: string;
    colophon: string;
    backToTop: string;
    /** Bottom-bar link to the reel library. */
    reels: string;
    /** Bottom-bar links to the legal pages. */
    privacy: string;
    terms: string;
  };
}
