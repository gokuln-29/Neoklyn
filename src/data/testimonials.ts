export type Accent = "cyan" | "violet" | "blue";

export type TestimonialItem = {
  id: string;
  quote: string;
  /** Person or company shown as the source. */
  name: string;
  /** Role, company, location line. */
  subtitle: string;
  initials: string;
  accent: Accent;
  rating: number;
  /** Optional link to the client's live site. */
  href?: string;
};
