/** Shared avatar-label helper for scheduling views. */

/** Take the first character of each space-separated name part. */
export function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("");
}
