/**
 * Registry descriptions open with what the item is; the details that follow
 * are for its own page. This is the opening, for lists and share covers.
 */
export function firstSentence(text = ""): string {
  return text.split(/(?<=\.)\s/)[0] ?? text;
}
