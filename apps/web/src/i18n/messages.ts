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
  nav: {
    label: 'Main',
    home: 'Start page',
    services: 'Services',
    times: 'Available times',
  },
  units: {
    hour: 'hr',
    minute: 'min',
  },
  home: {
    heading: 'Development build',
    body: 'This is a development build, not the public website. You can browse the service list and check available times; appointment requests cannot be sent yet.',
    servicesLink: 'Services',
    timesLink: 'Available times',
  },
  services: {
    heading: 'Services',
    empty: 'No services are listed yet. Please check again later.',
    price: 'Price',
    duration: 'Time',
    priceFactors: 'What can change the price',
    priceFrom: (amount: string) => `From ${amount}`,
    priceRange: (min: string, max: string) => `${min} to ${max}`,
    priceConsultation: 'Price on consultation',
    checkTimes: 'See available times',
    checkTimesFor: (name: string) => `See available times for ${name}`,
  },
  book: {
    heading: 'Available times',
    intro:
      'Choose one to three services to see the times that could be requested. Appointment requests cannot be sent yet.',
    servicesLegend: 'Services (choose one to three)',
    problemHeading: 'There is a problem',
    noServices: 'No services are listed yet, so there is nothing to choose.',
    fromLabel: 'Show times from (optional)',
    submit: 'Show available times',
    errors: {
      none: 'Choose at least one service.',
      tooMany: 'Choose no more than three services.',
      badService: 'One of the services in the address is not valid. Choose from the list instead.',
      badDate: 'That date is not valid. Pick a date, or leave it empty.',
      unknown: 'One of those services is not available. Choose again from the list.',
      notConfigured: 'Times cannot be shown right now. Please try again later.',
    },
    results: {
      heading: 'Available to request',
      chosen: (names: string, total: string) => `For ${names}. Allow about ${total} in total.`,
      note: 'These are times when a request could be made. A request is not a booking: nothing is confirmed until the stylist approves it. You cannot send a request yet.',
      zone: (zoneName: string) => `All times are in ${zoneName}.`,
      range: (from: string, to: string) =>
        from === to ? `Showing ${from}.` : `Showing ${from} to ${to}.`,
      empty: 'No times are available in this period. Try later dates.',
      pagesLabel: 'More dates',
      previous: 'Earlier dates',
      next: 'Later dates',
    },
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
  manage: {
    heading: 'Your appointment request',
    intro: 'Open your request to see its status and the times you asked for.',
    open: 'Show my request',
    opening: 'Opening…',
    reference: 'Reference',
    status: 'Status',
    statuses: {
      REQUESTED: 'Waiting for a reply',
      COUNTER_OFFERED: 'The stylist has suggested another time',
      APPROVED: 'Confirmed',
      REJECTED: 'Not accepted',
      EXPIRED: 'Closed without a reply',
      CANCELLED: 'Cancelled',
      RESCHEDULED: 'Moved to another time',
      COMPLETED: 'Completed',
      NO_SHOW: 'Missed',
    },
    sent: 'Sent',
    replyBy: 'The stylist replies by',
    times: 'Times you asked for',
    preferred: 'First choice',
    alternate: (position: number) => `Alternative ${position}`,
    services: 'Services',
    estimate: 'Estimated price',
    zone: (zoneName: string) => `All times are in ${zoneName}.`,
  },
  actionErrors: {
    rateLimited: (minutes: number) =>
      `Too many attempts. Wait about ${minutes} ${minutes === 1 ? 'minute' : 'minutes'} and try again.`,
    validation: 'Check the highlighted fields.',
    slotUnavailable: 'A time you chose is no longer available. Choose another time.',
    requestLimit:
      'A request is already waiting for a reply. Open the link in your email to see it, or wait for the answer.',
    servicesUnavailable: 'One of the services is no longer offered. Choose your services again.',
    alreadySent: 'This request was already sent. Reload the page to make a new one.',
    unavailable: 'Booking is not open yet. Try again later.',
    linkNotFound:
      'This link does not work. It may have expired: use the newest email you received.',
  },
} as const;
