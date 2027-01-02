// Shows a text with its @mentions highlighted.
import { splitMentions } from "@/utils/mentions";
import styles from "./Mention.module.css";

export default function MentionText({ text }) {
  return splitMentions(text).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className={styles.mention}>
        {part}
      </span>
    ) : (
      part
    ),
  );
}
