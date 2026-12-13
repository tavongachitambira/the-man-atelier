// All user-facing strings live here so a locale layer can replace this file later
// (docs/05-architecture/frontend-architecture.md §12). English only; no business details (Q-001, Q-003).
export const messages = {
  site: {
    title: 'Appointment platform',
    description: 'Development build of the appointment request platform. Not the public website.',
  },
  a11y: {
    skipToContent: 'Skip to content',
  },
  home: {
    heading: 'Development build',
    body: 'This is the technical foundation. The public website, services and appointment requests arrive in later steps.',
    bookLink: 'Appointment requests (not available yet)',
  },
  book: {
    heading: 'Appointment requests',
    body: 'Requests are not available yet.',
    homeLink: 'Back to the start page',
  },
  admin: {
    heading: 'Owner console',
    body: 'Not available yet. Sign-in arrives with the owner inbox.',
  },
  notFound: {
    heading: 'Page not found',
    body: 'Check the address, or go back to the start page.',
    homeLink: 'Go to the start page',
  },
  error: {
    heading: 'Something went wrong',
    body: 'The page could not be shown. Try again; if it keeps happening, quote the reference below when you report it.',
    retry: 'Try again',
    reference: 'Reference',
  },
} as const;
