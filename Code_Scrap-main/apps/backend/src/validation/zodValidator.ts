import { z, ZodIssue } from 'zod';

export interface ZodFailureDetail {
  path: (string | number)[];
  code: string;
  expected?: string;
  received?: string;
}

export function parseWithZod<T>(schema: z.ZodType<T>, data: unknown) {
  const result = schema.safeParse(data);

  if (result.success) {
    return {
      ok: true,
      data: result.data,
      issues: [],
    };
  }

  return {
    ok: false,
    data: null,
    issues: result.error.issues.map((issue: ZodIssue) => {
      const issueWithValue = issue as z.ZodIssue & {
        expected?: unknown;
        received?: unknown;
      };

      return {
        path: issue.path,
        code: issue.code,
        expected: issueWithValue.expected !== undefined ? String(issueWithValue.expected) : undefined,
        received: issueWithValue.received !== undefined ? String(issueWithValue.received) : undefined,
      };
    }),
  };
}
