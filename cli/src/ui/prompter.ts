import { confirm, isCancel, multiselect, note, password, select, text } from "@clack/prompts";
import { CancelledError } from "../errors";

export interface Choice<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export type Validate = (value: string) => string | undefined;

export interface TextQuestion {
  message: string;
  /** What an empty answer means; it is shown where the answer is typed. */
  defaultValue?: string;
  validate?: Validate;
}

export interface SecretQuestion {
  message: string;
  validate?: Validate;
}

export interface ConfirmQuestion {
  message: string;
  initialValue?: boolean;
}

export interface SelectQuestion<T extends string> {
  message: string;
  choices: Choice<T>[];
  initialValue?: T;
}

export interface MultiSelectQuestion<T extends string> {
  message: string;
  choices: Choice<T>[];
  initialValues?: T[];
}

/** The questions a command asks the person at the terminal. A question left without an answer ends the command. */
export interface Prompter {
  text(question: TextQuestion): Promise<string>;
  /** The answer is hidden while it is typed. */
  secret(question: SecretQuestion): Promise<string>;
  confirm(question: ConfirmQuestion): Promise<boolean>;
  select<T extends string>(question: SelectQuestion<T>): Promise<T>;
  multiselect<T extends string>(question: MultiSelectQuestion<T>): Promise<T[]>;
  note(message: string, title?: string): void;
}

function answered<T>(answer: T | symbol): T {
  if (isCancel(answer)) throw new CancelledError();
  return answer;
}

/** The questions as @clack/prompts draws them. */
export class TerminalPrompter implements Prompter {
  async text({ message, defaultValue, validate }: TextQuestion): Promise<string> {
    const answer = await text({
      message,
      placeholder: defaultValue,
      defaultValue,
      validate: validate ? (value) => validate(value || defaultValue || "") : undefined,
    });
    return answered(answer);
  }

  async secret({ message, validate }: SecretQuestion): Promise<string> {
    const answer = await password({
      message,
      clearOnError: true,
      validate: validate ? (value) => validate(value ?? "") : undefined,
    });
    return answered(answer) ?? "";
  }

  async confirm({ message, initialValue = false }: ConfirmQuestion): Promise<boolean> {
    return answered(await confirm({ message, initialValue }));
  }

  async select<T extends string>({ message, choices, initialValue }: SelectQuestion<T>): Promise<T> {
    // The option type of the library is conditional on the value type, which a generic choice cannot satisfy.
    return answered(await select<T>({ message, options: choices as never, initialValue }));
  }

  async multiselect<T extends string>({ message, choices, initialValues }: MultiSelectQuestion<T>): Promise<T[]> {
    return answered(await multiselect<T>({ message, options: choices as never, initialValues, required: true }));
  }

  note(message: string, title?: string): void {
    note(message, title);
  }
}
