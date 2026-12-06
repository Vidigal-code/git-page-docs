import type { ConfigError } from "@/entities/docs";
import type { ConfigErrorLabels } from "../model/config-error-labels";
import styles from "./config-error-notice.module.css";

interface ConfigErrorNoticeProps {
  error: ConfigError;
  labels: ConfigErrorLabels;
}

/**
 * Tells the reader that the documentation cannot be rendered, which
 * configuration keys caused it and how the documentation owner resolves it.
 */
export function ConfigErrorNotice({ error, labels }: Readonly<ConfigErrorNoticeProps>) {
  return (
    <section className={styles.notice} role="alert" aria-labelledby="config-error-title">
      <h1 id="config-error-title" className={styles.title}>{labels.title}</h1>
      <p className={styles.summary}>{labels.summary}</p>

      <h2 className={styles.heading}>{labels.detailsTitle}</h2>
      <p className={styles.reason}>{labels.reason}</p>
      <p className={styles.file}>
        {labels.fileLabel}: <code>{error.file}</code>
      </p>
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

      <h2 className={styles.heading}>{labels.suggestionTitle}</h2>
      <p className={styles.suggestion}>{labels.suggestion}</p>
    </section>
  );
}
