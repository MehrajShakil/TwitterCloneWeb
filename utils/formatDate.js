// "Dec 29, 2026, 7:12 PM" - used by tweets and comments.
export function formatDate(iso) {
  return new Date(iso).toLocaleString("en-US", { dateStyle: "medium", timeStyle: "short" });
}
