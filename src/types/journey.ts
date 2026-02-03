export interface RawEvent {
  channel: string | null;
  campaign: string | null;
  medium: string | null;
  content: string | null;
  session_id: string | null;
  created_at: string | null;
}

export interface Journey {
  session_id: string;
  events: RawEvent[];
}
