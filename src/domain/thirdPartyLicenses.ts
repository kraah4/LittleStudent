/**
 * Komponenty třetích stran, které jsou součástí sestavené aplikace (ne nástroje pro vývoj).
 * Jejich licence (MIT, ISC, OFL) vyžadují zachovat upozornění na autora a licenci;
 * všechny jsou slučitelné s GPL v3, pod kterou je aplikace.
 * Při přidání závislosti do „dependencies“ je potřeba doplnit i tento seznam.
 */
export interface ThirdPartyComponent {
  readonly name: string
  readonly copyright: string
  readonly license: string
  readonly licenseUrl: string
  readonly projectUrl: string
}

const MIT = 'https://opensource.org/license/mit'
const OFL = 'https://openfontlicense.org'

export const THIRD_PARTY_COMPONENTS: readonly ThirdPartyComponent[] = [
  { name: 'React, React DOM', copyright: 'Meta Platforms, Inc. and affiliates', license: 'MIT', licenseUrl: MIT, projectUrl: 'https://react.dev' },
  { name: 'Motion', copyright: 'Motion B.V.', license: 'MIT', licenseUrl: MIT, projectUrl: 'https://motion.dev' },
  {
    name: 'canvas-confetti',
    copyright: 'Kiril Vatev',
    license: 'ISC',
    licenseUrl: 'https://opensource.org/license/isc-license-txt',
    projectUrl: 'https://github.com/catdad/canvas-confetti',
  },
  { name: 'Tailwind CSS', copyright: 'Tailwind Labs, Inc.', license: 'MIT', licenseUrl: MIT, projectUrl: 'https://tailwindcss.com' },
  {
    name: 'Workbox',
    copyright: 'Google LLC',
    license: 'MIT',
    licenseUrl: MIT,
    projectUrl: 'https://developer.chrome.com/docs/workbox',
  },
  {
    name: 'Nunito font',
    copyright: 'The Nunito Project Authors',
    license: 'SIL OFL 1.1',
    licenseUrl: OFL,
    projectUrl: 'https://github.com/googlefonts/nunito',
  },
  {
    name: 'Playwrite CZ font',
    copyright: 'The Playwrite Project Authors',
    license: 'SIL OFL 1.1',
    licenseUrl: OFL,
    projectUrl: 'https://github.com/TypeTogether/Playwrite',
  },
]
