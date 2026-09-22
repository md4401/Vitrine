import { z } from "zod";
import { databaseDateTimeSchema } from "./datetime";

export const agentTypeSchema = z.enum(["lead_finder", "researcher", "website_builder", "sales", "qa", "deploy"]);
export const agentRunStatusSchema = z.enum(["queued", "running", "completed", "failed", "cancelled"]);

export const agentPayloadSchema = z.object({
  schemaVersion: z.literal(1),
  data: z.record(z.string(), z.unknown()),
});

export const agentContracts = {
  lead_finder: {
    input: z.object({ query: z.string().min(2), city: z.string().min(2), categories: z.array(z.string()).default([]), limit: z.number().int().min(1).max(100).default(20) }),
    output: z.object({
      businessIds: z.array(z.string().uuid()).default([]),
      rejectedCount: z.number().int().min(0).default(0),
      candidateCount: z.number().int().min(0).default(0),
      provider: z.enum(["google_places", "manual", "imported"]).default("manual"),
      externalIds: z.array(z.string().max(300)).max(100).default([]),
    }),
  },
  researcher: {
    input: z.object({ businessId: z.string().uuid(), fields: z.array(z.string()).min(1) }),
    output: z.object({ businessId: z.string().uuid(), researchedFields: z.array(z.string()), warnings: z.array(z.string()).default([]) }),
  },
  website_builder: {
    input: z.object({ businessId: z.string().uuid(), projectId: z.string().uuid().nullable().default(null), templateId: z.string().optional() }),
    output: z.object({ projectId: z.string().uuid(), slug: z.string().min(4) }),
  },
  sales: {
    input: z.object({ businessId: z.string().uuid(), projectId: z.string().uuid(), stage: z.enum(["review", "ready_for_contact"]) }),
    output: z.object({ businessId: z.string().uuid(), projectId: z.string().uuid(), stage: z.string() }),
  },
  qa: {
    input: z.object({ projectId: z.string().uuid(), checks: z.array(z.string()).min(1) }),
    output: z.object({ projectId: z.string().uuid(), passed: z.boolean(), issues: z.array(z.object({ code: z.string(), message: z.string() })) }),
  },
  deploy: {
    input: z.object({ projectId: z.string().uuid(), target: z.enum(["preview", "production"]) }),
    output: z.object({ projectId: z.string().uuid(), url: z.string().url() }),
  },
} satisfies Record<z.infer<typeof agentTypeSchema>, { input: z.ZodType; output: z.ZodType }>;

export const agentRunInputSchema = z.object({
  agentType: agentTypeSchema,
  businessId: z.string().uuid().nullable().default(null),
  projectId: z.string().uuid().nullable().default(null),
  status: agentRunStatusSchema.default("queued"),
  input: agentPayloadSchema,
  output: agentPayloadSchema.nullable().default(null),
  error: z.string().max(5000).nullable().default(null),
  startedAt: databaseDateTimeSchema.nullable().default(null),
  finishedAt: databaseDateTimeSchema.nullable().default(null),
}).superRefine((run, context) => {
  const contract = agentContracts[run.agentType];
  const inputResult = contract.input.safeParse(run.input.data);
  if (!inputResult.success) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ["input", "data"], message: `Input inválido para ${run.agentType}.` });
  }
  if (run.output) {
    const outputResult = contract.output.safeParse(run.output.data);
    if (!outputResult.success) {
      context.addIssue({ code: z.ZodIssueCode.custom, path: ["output", "data"], message: `Output inválido para ${run.agentType}.` });
    }
  }
});

export type AgentType = z.infer<typeof agentTypeSchema>;
export type AgentRunStatus = z.infer<typeof agentRunStatusSchema>;
export type AgentPayload = z.infer<typeof agentPayloadSchema>;
export type AgentRunInput = z.infer<typeof agentRunInputSchema>;
