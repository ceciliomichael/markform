import { LuGithub } from "react-icons/lu";
import { Tooltip } from "@/components/ui/components/tooltip/Tooltip";
import styles from "./RepositoryLink.module.css";

export function RepositoryLink() {
  return (
    <Tooltip content="GitHub repository" side="bottom">
      <a
        className={styles.link}
        href="https://github.com/ceciliomichael/markform"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Markform on GitHub (opens in a new tab)"
      >
        <LuGithub aria-hidden="true" />
      </a>
    </Tooltip>
  );
}
