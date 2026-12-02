/**
 * Obsah oddělený od kódu (CLAUDE.md, sekce 2): JSON soubory po jazycích,
 * připravené pro pozdější Git-based CMS.
 *
 * - ui:    src/content/ui/<jazyk>.json          – texty rozhraní (navigace, tlačítka, patička)
 * - pages: src/content/pages/<jazyk>/<id>.json  – meta a texty podstránek
 * - home:  src/content/home/<jazyk>.json        – obsah homepage
 *
 * Chybějící podklady se v textu značí `[DOPLNIT: …]` a na webu se zvýrazní.
 */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const navLabels = z.object({
  home: z.string(),
  robotika: z.string(),
  'zakazkova-vyroba': z.string(),
  kurzy: z.string(),
  servis: z.string(),
  kontakt: z.string(),
  gdpr: z.string(),
});

const ui = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/ui' }),
  schema: z.object({
    languageName: z.string(),
    skipToContent: z.string(),
    homeLinkLabel: z.string(),
    mainNavLabel: z.string(),
    nav: navLabels,
    eshop: z.string(),
    newTab: z.string(),
    menuOpen: z.string(),
    menuClose: z.string(),
    languageSwitcherLabel: z.string(),
    footer: z.object({
      claim: z.string(),
      navHeading: z.string(),
      legalHeading: z.string(),
      socialHeading: z.string(),
      aiAssistants: z.string(),
      languageHeading: z.string(),
      operator: z.string(),
    }),
    notFound: z.object({
      title: z.string(),
      heading: z.string(),
      text: z.string(),
      homeLink: z.string(),
    }),
    placeholderNote: z.string(),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '*/*.json', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    heading: z.string(),
    intro: z.string(),
  }),
});

const link = z.object({
  label: z.string(),
  /** ID stránky z src/i18n/routes.ts nebo "eshop" (URL podle jazyka z src/config/site.ts) */
  target: z.string(),
});

const home = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/home' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    hero: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      headingAccent: z.string(),
      text: z.string(),
      primary: link,
      secondary: link,
      sceneLabel: z.string(),
      fallbackAlt: z.string(),
      scrollHint: z.string(),
    }),
    trust: z.object({
      heading: z.string(),
      items: z.array(
        z.object({
          value: z.number().optional(),
          prefix: z.string().optional(),
          suffix: z.string().optional(),
          text: z.string().optional(),
          label: z.string(),
          source: z.string(),
        }),
      ),
    }),
    production: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      text: z.string(),
      steps: z.array(
        z.object({
          title: z.string(),
          text: z.string(),
          imageNote: z.string(),
        }),
      ),
      cta: link,
    }),
    services: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      items: z.array(
        z.object({
          target: z.string(),
          title: z.string(),
          text: z.string(),
          icon: z.enum(['robot', 'gear', 'school', 'wrench', 'cart']),
          cta: z.string(),
        }),
      ),
    }),
    courses: z
      .object({
        eyebrow: z.string(),
        heading: z.string(),
        text: z.string(),
        items: z.array(
          z.object({
            title: z.string(),
            audience: z.string(),
            facts: z.array(z.string()),
            target: z.string(),
          }),
        ),
        cta: link,
      })
      .optional(),
    eshop: z
      .object({
        eyebrow: z.string(),
        heading: z.string(),
        text: z.string(),
        points: z.array(z.string()),
        cta: z.string(),
        reviewsLabel: z.string().optional(),
      })
      .optional(),
    about: z.object({
      eyebrow: z.string(),
      heading: z.string(),
      text: z.string(),
      points: z.array(z.string()),
      imageNote: z.string(),
      partnersHeading: z.string(),
    }),
    finalCta: z.object({
      heading: z.string(),
      text: z.string(),
      primary: link,
      secondary: link,
    }),
  }),
});

export const collections = { ui, pages, home };
