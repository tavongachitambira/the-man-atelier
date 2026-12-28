// The port every e-mail goes through (ADR-0010: email through an adapter).

export interface EmailMessage {
  readonly to: string;
  readonly subject: string;
  /** The plain-text alternative is mandatory (notification-integration.md §2). */
  readonly text: string;
  readonly html: string;
}

export interface EmailTransport {
  send(message: EmailMessage): Promise<void>;
}
