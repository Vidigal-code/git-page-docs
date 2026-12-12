import styles from "./config-issues.module.css";

interface ConfigIssuesProps {
  /** Line above the list, saying which configuration has the problems. */
  heading: string;
  issues: readonly string[];
}

/** The problems found in the configuration of a container; nothing when there are none. */
export function ConfigIssues({ heading, issues }: Readonly<ConfigIssuesProps>) {
  if (issues.length === 0) return null;
  return (
    <div className={styles.issues} role="alert">
      <p>{heading}</p>
      <ul>{issues.map((issue) => <li key={issue}>{issue}</li>)}</ul>
    </div>
  );
}
