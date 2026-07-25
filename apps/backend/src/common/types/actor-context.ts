/** Who performed an action and from where — threaded into audit log entries. */
export interface ActorContext {
  userId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
}
