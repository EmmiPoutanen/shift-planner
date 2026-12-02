/** Browser-safe HTTP schemas and types shared by the demo client and route. */
import { z } from "zod";
import { snapshotSchema } from "../domain/model";

const revision = z.number().int().nonnegative();
const absenceInput = z
  .object({
    employeeId: z.string().min(1),
    date: z.iso.date(),
    start: z.number().int().min(0).max(1439),
    end: z.number().int().min(1).max(1440),
    fullDay: z.boolean(),
  })
  .refine(
    (a) => a.start < a.end && (!a.fullDay || (a.start === 0 && a.end === 1440)),
  );

/** Accepted POST commands; previews and writes carry the caller's snapshot revision. */
export const commandSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("bootstrap") }),
  z.object({ type: z.literal("preview"), revision, absence: absenceInput }),
  z.object({ type: z.literal("absence"), revision, absence: absenceInput }),
  z.object({ type: z.literal("removeAbsence"), revision, id: z.string() }),
  z.object({
    type: z.literal("assign"),
    revision,
    id: z.string(),
    employeeId: z.string(),
  }),
  z.object({
    type: z.enum(["cancel", "reschedule"]),
    revision,
    id: z.string(),
  }),
  z.object({ type: z.literal("reset"), revision }),
]);

/** Session snapshot and concurrency metadata; expiresAt is Unix time in milliseconds. */
export const sessionDataSchema = z.object({
  snapshot: snapshotSchema,
  revision,
  expiresAt: z.number().int().positive(),
});
export const bootstrapResponseSchema = sessionDataSchema.extend({
  fresh: z.boolean(),
});

export const previewResponseSchema = z.object({
  impact: z.array(
    z.object({ id: z.string(), reason: z.enum(["absence", "travel"]) }),
  ),
});

export const errorResponseSchema = z.object({ error: z.string() });

export type DemoCommand = z.infer<typeof commandSchema>;
export type SessionData = z.infer<typeof sessionDataSchema>;
export type BootstrapResponse = z.infer<typeof bootstrapResponseSchema>;
export type PreviewResponse = z.infer<typeof previewResponseSchema>;
export type BootstrapCommand = Extract<DemoCommand, { type: "bootstrap" }>;
export type PreviewCommand = Extract<DemoCommand, { type: "preview" }>;
export type MutationCommand = Exclude<
  DemoCommand,
  BootstrapCommand | PreviewCommand
>;

// Distribute Omit over the union so each action keeps its required fields.
type WithoutRevision<T> = T extends unknown ? Omit<T, "revision"> : never;

/** UI command payload; Workspace attaches the current revision before sending. */
export type SchedulingAction = WithoutRevision<MutationCommand>;

/** Submit a mutation and show its success message through the workspace. */
export type ActionHandler = (
  action: SchedulingAction,
  successMessage: string,
) => Promise<void>;
