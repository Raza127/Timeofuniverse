export type LegalPageId =
  | 'privacy-policy'
  | 'terms-of-service'
  | 'disclaimer'
  | 'cookie-policy'
  | 'about-contact';

export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalPageContent {
  id: LegalPageId;
  navLabel: string;
  title: string;
  seoTitle: string;
  seoDescription: string;
  lastUpdated: string;
  summary: string;
  sections: LegalSection[];
}

export const LEGAL_PAGES: LegalPageContent[] = [
  {
    id: 'privacy-policy',
    navLabel: 'Privacy Policy',
    title: 'Privacy Policy',
    seoTitle: 'Privacy Policy – Time of Universe',
    seoDescription:
      'Read how Time of Universe protects your privacy. Zero personal data tracking, client-side time calculations, and local-only hub preferences.',
    lastUpdated: 'December 17, 2026',
    summary:
      'Time of Universe (timeofuniverse.in) operates client-side without user accounts, ad trackers, or server-side behavioral profiling.',
    sections: [
      {
        heading: '1. Information Processed Locally',
        body: [
          'When you select a Home Observatory City, your browser saves only that city identifier (for example, "new-york") inside localStorage under the key tou_us_home_city. This preference remains strictly on your device and is never transmitted to any external database.',
          'Inputs entered into the Timezone Converter, Cosmic Age Calculator, Date Difference Calculator, or 24-Hour Earth Rotation Preview are evaluated entirely inside your browser memory and discarded when you close or refresh the tab.',
        ],
      },
      {
        heading: '2. Ambient Space Audio Synthesizer',
        body: [
          'The optional Space Audio toggle uses your browser Web Audio API to synthesize ambient corona and nebula tones locally. Time of Universe never accesses your microphone, never records audio, and never streams external media tracking pixels.',
        ],
      },
      {
        heading: '3. Third-Party Resources & Fonts',
        body: [
          'To render display and monospace typography, your browser fetches font stylesheets from Google Fonts (fonts.googleapis.com). Standard web server logs (such as IP address and browser user-agent) may be processed momentarily by hosting infrastructure solely for network delivery and security.',
        ],
      },
      {
        heading: '4. Your Rights (CCPA / GDPR)',
        body: [
          'Because we do not collect, sell, or store personal accounts or analytics profiles, you may clear all site preferences at any time by clearing browser site storage for timeofuniverse.in. For privacy inquiries, contact hello@timeofuniverse.in.',
        ],
      },
    ],
  },
  {
    id: 'terms-of-service',
    navLabel: 'Terms of Service',
    title: 'Terms of Service',
    seoTitle: 'Terms of Service – Time of Universe',
    seoDescription:
      'Review the Terms of Service governing use of Time of Universe world clocks, US timezone tools, eclipse maps, and cosmic calculators.',
    lastUpdated: 'December 17, 2026',
    summary:
      'By accessing Time of Universe (timeofuniverse.in), you agree to use its timekeeping, astronomical, and calendar utilities under the terms below.',
    sections: [
      {
        heading: '1. Permitted Educational & Informational Use',
        body: [
          'Time of Universe provides live world clocks, US Daylight Saving Time and Federal Holiday countdowns, solar eclipse path visualizations, and planetary age calculators free of charge for personal, educational, editorial, and general scheduling reference.',
        ],
      },
      {
        heading: '2. Non-Safety-Critical Timing',
        body: [
          'Displayed clocks depend on your device system clock synchronized with browser Intl timezone tables. Do not rely exclusively on this web application for aviation navigation, financial high-frequency trading, medical equipment calibration, or legal deadline compliance without an official atomic reference such as NIST time.gov.',
        ],
      },
      {
        heading: '3. Intellectual Property',
        body: [
          'All custom observatory visualizations, editorial cosmic explainers, interface copy, and compiled astronomical datasets are provided for viewing on timeofuniverse.in. Automated scraping or redistribution without attribution is prohibited.',
        ],
      },
      {
        heading: '4. Limitation of Liability',
        body: [
          'All tools and sky event forecasts are provided "as is" without warranties of uninterrupted uptime or zero-millisecond synchronization. Time of Universe is not liable for missed events, scheduling errors, or indirect damages arising from use of the service.',
        ],
      },
    ],
  },
  {
    id: 'disclaimer',
    navLabel: 'Astronomical Disclaimer',
    title: 'Astronomical & Timekeeping Disclaimer',
    seoTitle: 'Astronomical & Timekeeping Disclaimer – Time of Universe',
    seoDescription:
      'Methodology, IANA tzdb accuracy notes, eclipse safety requirements, and ephemeris tolerances for Time of Universe.',
    lastUpdated: 'December 17, 2026',
    summary:
      'Scientific transparency on how Time of Universe computes global timezones, solar rise/set arcs, Moon phases, US holidays, and eclipse trajectories.',
    sections: [
      {
        heading: '1. Timezone & Daylight Saving Accuracy',
        body: [
          'World Clock offsets and US EST/CST/MST/PST/AKST/HST transitions are resolved dynamically from your browser official IANA Time Zone Database (tzdb). US Daylight Saving rules follow the Energy Policy Act of 2005 (second Sunday in March to first Sunday in November).',
        ],
      },
      {
        heading: '2. Ephemeris & Sky Event Tolerances',
        body: [
          'Sunrise/sunset estimates, lunar illumination percentages, and the solar terminator curve use analytical solar-declination and synodic ephemeris equations accurate to within a few minutes for general skywatching. Exact eclipse contact timings vary slightly by elevation and local topography.',
        ],
      },
      {
        heading: '3. Solar Eclipse Eye Safety Warning',
        body: [
          'Never look directly at the Sun during any partial or annular solar eclipse without ISO 12312-2 certified solar viewing filters. Viewing without certified protection can cause permanent retinal damage. Only locations strictly inside the path of totality during total solar eclipses may briefly remove filters during totality.',
        ],
      },
    ],
  },
  {
    id: 'cookie-policy',
    navLabel: 'Cookie Policy',
    title: 'Cookie & Local Storage Policy',
    seoTitle: 'Cookie & Local Storage Policy – Time of Universe',
    seoDescription:
      'Details on browser localStorage usage and zero-cookie tracking architecture at Time of Universe.',
    lastUpdated: 'December 17, 2026',
    summary:
      'Time of Universe uses zero advertising cookies, zero third-party tracking beacons, and a single optional localStorage key for your Home City.',
    sections: [
      {
        heading: '1. Zero Tracking Cookies',
        body: [
          'We do not set advertising cookies, cross-site retargeting identifiers, or behavioral analytics cookies in your browser.',
        ],
      },
      {
        heading: '2. Strictly Functional Local Storage',
        body: [
          'One localStorage entry (tou_us_home_city) stores the ID of your chosen Home Observatory City (defaulting to "new-york") so your preferred clock hub persists across visits on the same device.',
        ],
      },
      {
        heading: '3. Managing Browser Storage',
        body: [
          'You can delete this entry anytime from your browser Developer Tools or Clear Site Data settings without affecting core access to any calculator or sky map.',
        ],
      },
    ],
  },
  {
    id: 'about-contact',
    navLabel: 'About & Contact',
    title: 'About Time of Universe & Editorial Contact',
    seoTitle: 'About & Contact – Time of Universe',
    seoDescription:
      'Learn about Time of Universe (timeofuniverse.in), our scientific mission, and how to contact our editorial team.',
    lastUpdated: 'December 17, 2026',
    summary:
      'Built for stargazers, global teams, and curious minds who want atomic-era precision paired with clear astronomical context.',
    sections: [
      {
        heading: '1. Our Observatory Mission',
        body: [
          'Time of Universe unites practical daily timekeeping—live global clocks, effortless US EST/PST meeting conversion, and US federal holiday countdowns—with deeper cosmic literacy, from Moon phases and solar terminators to upcoming solar eclipses.',
        ],
      },
      {
        heading: '2. Editorial & Verification Standards',
        body: [
          'Astronomical guides and event timelines are cross-checked against public NASA solar eclipse bulletins, NIST atomic timekeeping standards, and official US Office of Personnel Management (OPM) holiday observance rules.',
        ],
      },
      {
        heading: '3. Contact & Corrections',
        body: [
          'To report a regional timezone update, suggest an additional world city, or send legal/editorial inquiries, reach our team at hello@timeofuniverse.in.',
        ],
      },
    ],
  },
];
