import { LuGithub } from "react-icons/lu";
import styles from "./RepositoryLink.module.css";

export function RepositoryLink() {
  return (
    <a
      className={styles.link}
      href="https://github.com/ceciliomichael/markform"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Markform on GitHub (opens in a new tab)"
      title="GitHub repository"
    >
      <LuGithub aria-hidden="true" />
    </a>
  );
}
