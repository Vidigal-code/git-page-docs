import type {
  ConfirmQuestion,
  MultiSelectQuestion,
  Prompter,
  SecretQuestion,
  SelectQuestion,
  TextQuestion,
  Validate,
} from "../../src/ui/prompter";

type Answer = string | boolean | string[];

/** Several answers to the same question, given one after the other. */
class AnswersInTurn {
  constructor(readonly answers: Answer[]) {}
}

/** Answers a question asked more than once: first with the first answer, then with the next. The last one repeats. */
export function inTurn(...answers: Answer[]): AnswersInTurn {
  return new AnswersInTurn(answers);
}

/** What is answered to each question, by the start of its text. */
export type Script = Record<string, Answer | AnswersInTurn>;

/**
 * Answers the questions of a command from a script, as a person would at the
 * terminal. A question the script has no answer for fails the test: a command
 * must not ask what the test did not expect.
 */
export class ScriptedPrompter implements Prompter {
  /** The questions asked, in order. */
  readonly asked: string[] = [];
  /** The choice each list was shown with, by its question. */
  readonly offered: Record<string, string | undefined> = {};
  /** The notes shown, in order. */
  readonly notes: string[] = [];
  /** What a validation said about an answer, in order. */
  readonly rejected: string[] = [];
  private readonly answers = new Map<string, Answer[]>();

  constructor(script: Script = {}) {
    for (const [question, answer] of Object.entries(script)) {
      this.answers.set(question, answer instanceof AnswersInTurn ? [...answer.answers] : [answer]);
    }
  }

  async text({ message, defaultValue, validate }: TextQuestion): Promise<string> {
    return this.answerText(message, validate, (typed) => typed || defaultValue || "");
  }

  async secret({ message, validate }: SecretQuestion): Promise<string> {
    return this.answerText(message, validate, (typed) => typed);
  }

  async confirm({ message }: ConfirmQuestion): Promise<boolean> {
    return this.next(message) as boolean;
  }

  async select<T extends string>({ message, choices, initialValue }: SelectQuestion<T>): Promise<T> {
    this.offered[message] = initialValue;
    const answer = this.next(message) as T;
    if (!choices.some((choice) => choice.value === answer)) throw new Error(`"${answer}" is not a choice of "${message}".`);
    return answer;
  }

  async multiselect<T extends string>({ message }: MultiSelectQuestion<T>): Promise<T[]> {
    return this.next(message) as T[];
  }

  note(message: string, title?: string): void {
    this.notes.push(title ? `${title}: ${message}` : message);
  }

  /** Answers until the validation of the question accepts one, as the terminal asks again after a refusal. */
  private answerText(message: string, validate: Validate | undefined, read: (typed: string) => string): string {
    for (;;) {
      const answer = read(this.next(message) as string);
      const problem = validate?.(answer);
      if (!problem) return answer;
      this.rejected.push(problem);
    }
  }

  private next(message: string): Answer {
    this.asked.push(message);
    const question = [...this.answers.keys()].find((start) => message.startsWith(start));
    const remaining = question === undefined ? undefined : this.answers.get(question);
    if (!remaining || remaining.length === 0) throw new Error(`Unexpected question: "${message}".`);
    return remaining.length > 1 ? (remaining.shift() as Answer) : remaining[0];
  }
}
