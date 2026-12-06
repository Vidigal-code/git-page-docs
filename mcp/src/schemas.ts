import { z } from "zod";
import { ALL_PROVIDER_IDS, type AiProviderId } from "@gitpagedocs/tools";

const MAX_MODEL_LENGTH = 200;
const MAX_PATH_LENGTH = 1024;
const MAX_QUERY_LENGTH = 500;
const MAX_EXTENSION_LENGTH = 32;
const MAX_PROMPT_LENGTH = 200_000;
const MAX_FILE_CONTENT_LENGTH = 2_000_000;

/** A provider id of the catalog; anything else is rejected before a tool runs. */
export const providerSchema = z.enum(ALL_PROVIDER_IDS as [AiProviderId, ...AiProviderId[]]);

/** A model id as providers name them (`gpt-4o`, `llama3:8b`, `org/model@rev`). */
export const modelSchema = z
  .string()
  .min(1)
  .max(MAX_MODEL_LENGTH)
  .regex(/^[\w.:/@-]+$/, "Model names may only contain letters, digits and . : / @ _ -");

export const pathSchema = z.string().max(MAX_PATH_LENGTH);
export const querySchema = z.string().max(MAX_QUERY_LENGTH);
export const extensionSchema = z.string().max(MAX_EXTENSION_LENGTH);
export const promptSchema = z.string().max(MAX_PROMPT_LENGTH);
export const fileContentSchema = z.string().max(MAX_FILE_CONTENT_LENGTH);
