// The API finds mentions with the same rule (MentionParser.cs): @ and 3 to 15 letters,
// numbers or _. The character before @ can't be part of a word, so an email isn't a mention.
const MENTION = /(?<![a-zA-Z0-9_@.])(@[a-zA-Z0-9_]{3,15})(?![a-zA-Z0-9_])/;

// "hi @ana!" -> ["hi ", "@ana", "!"] - every second part is a mention.
export const splitMentions = (text) => text.split(MENTION);

// The mention being typed at the caret: "hi @an|" -> { start: 3, query: "an" }, else null.
export function findMentionAt(text, caret) {
  const match = /(?<![a-zA-Z0-9_@.])@([a-zA-Z0-9_]{1,15})$/.exec(text.slice(0, caret));
  return match && { start: match.index, query: match[1] };
}
