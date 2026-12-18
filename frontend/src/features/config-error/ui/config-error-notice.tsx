import type { ConfigError, OutdatedFormatError } from "@/entities/docs";
import type { ConfigErrorLabels } from "../model/config-error-labels";
import styles from "./config-error-notice.module.css";

interface ConfigErrorNoticeProps {
  error: ConfigError;
  labels: ConfigErrorLabels;
}

/** What is said about each kind of error: what happened, its name and what the owner does about it. */
interface ErrorCopy {
  summary: string;
  reason: string;
  suggestion: string;
}

function copyOf(error: ConfigError, labels: ConfigErrorLabels): ErrorCopy {
  if (error.kind === "unusablePart") {
    return { summary: labels.partSummary, reason: labels.partReason, suggestion: labels.partSuggestion };
  }
  return { summary: labels.summary, reason: labels.reason, suggestion: labels.suggestion };
}

function OutdatedKeys({ error, labels }: Readonly<{ error: OutdatedFormatError; labels: ConfigErrorLabels }>) {
  return (
    <div className={styles.tableScroll}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{labels.outdatedKeyLabel}</th>
            <th scope="col">{labels.currentKeyLabel}</th>
          </tr>
        </thead>
        <tbody>
          {error.keys.map((entry) => (
            <tr key={entry.path}>
              <td><code>{entry.path}</code></td>
              <td>{entry.replacement ? <code>{entry.replacement}</code> : "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * Tells the reader that the documentation cannot be rendered, what in the
 * configuration caused it and how the documentation owner resolves it.
 */
export function ConfigErrorNotice({ error, labels }: Readonly<ConfigErrorNoticeProps>) {
  const copy = copyOf(error, labels);
  return (
    <section className={styles.notice} role="alert" aria-labelledby="config-error-title">
      <h1 id="config-error-title" className={styles.title}>{labels.title}</h1>
      <p className={styles.summary}>{copy.summary}</p>

      <h2 className={styles.heading}>{labels.detailsTitle}</h2>
      <p className={styles.reason}>{copy.reason}</p>
      <p className={styles.file}>
        {labels.fileLabel}: <code>{error.file}</code>
      </p>
      {error.kind === "unusablePart" ? (
        <p className={styles.file} data-testid="config-error-problem">
          {labels.partProblemLabel}: <code>{error.reason}</code>
        </p>
      ) : (
        <OutdatedKeys error={error} labels={labels} />
      )}

      <h2 className={styles.heading}>{labels.suggestionTitle}</h2>
      <p className={styles.suggestion}>{copy.suggestion}</p>
    </section>
  );
}
