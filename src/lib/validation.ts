import { z } from "./zod";
import { STATUS_ORDER } from "./constants";
import { ApplicationStatus, JobApplication } from "./types";

// Matches the integer column in the database; anything larger would fail the insert.
const MAX_SALARY = 2_147_483_647;

// Salary inputs arrive as strings from <input type="number">: empty, or a whole number of dollars.
const salary = z
  .string()
  .trim()
  .refine((s) => s === "" || /^\d+$/.test(s), { message: "Enter a whole number with no symbols", abort: true })
  .refine((s) => s === "" || Number(s) <= MAX_SALARY, "Salary is too large")
  .optional();

export const applicationSchema = z
  .object({
    company: z.string().trim().min(1, "Company is required"),
    role: z.string().trim().min(1, "Role is required"),
    dateApplied: z.string().min(1, "Date is required"),
    status: z.enum(STATUS_ORDER as [ApplicationStatus, ...ApplicationStatus[]]),
    salaryMin: salary,
    salaryMax: salary,
    jobUrl: z.string().url("Must be a valid URL")
      .refine((u) => /^https?:\/\//i.test(u), "URL must start with http:// or https://")
      .or(z.literal("")).optional(),
    contactName: z.string().optional(),
    contactEmail: z.string().email("Must be a valid email").or(z.literal("")).optional(),
  })
  .refine(
    (d) => !d.salaryMin || !d.salaryMax || Number(d.salaryMin) <= Number(d.salaryMax),
    { message: "Max salary must be at least the min salary", path: ["salaryMax"] }
  );

export type ApplicationFormData = z.infer<typeof applicationSchema>;

export type ApplicationInput = Omit<JobApplication, "id" | "createdAt" | "updatedAt" | "notes">;

/** Convert validated form values into the shape the applications hook saves. */
export function toApplicationInput(data: ApplicationFormData): ApplicationInput {
  return {
    company: data.company,
    role: data.role,
    dateApplied: data.dateApplied,
    status: data.status,
    salaryMin: data.salaryMin ? Number(data.salaryMin) : undefined,
    salaryMax: data.salaryMax ? Number(data.salaryMax) : undefined,
    jobUrl: data.jobUrl || undefined,
    contactName: data.contactName || undefined,
    contactEmail: data.contactEmail || undefined,
  };
}
