import { describe, expect, it } from "vitest";
import { applicationSchema, toApplicationInput } from "@/lib/validation";
import { z } from "@/lib/zod";

const valid = {
  company: "Acme",
  role: "IT Support Specialist",
  dateApplied: "2026-12-01",
  status: "Applied/Waiting",
  salaryMin: "",
  salaryMax: "",
  jobUrl: "",
  contactName: "",
  contactEmail: "",
};

function errorsFor(overrides: Record<string, unknown>) {
  const result = applicationSchema.safeParse({ ...valid, ...overrides });
  // One entry per field with an error, in order (a field can fail more than one rule).
  return result.success ? [] : [...new Set(result.error.issues.map((issue) => issue.path.join(".")))];
}

describe("applicationSchema", () => {
  it("accepts a minimal valid application", () => {
    expect(errorsFor({})).toEqual([]);
  });

  it("requires company, role and date", () => {
    expect(errorsFor({ company: "   ", role: "", dateApplied: "" })).toEqual(["company", "role", "dateApplied"]);
  });

  it("rejects a status that isn't one of the board columns", () => {
    expect(errorsFor({ status: "Hired" })).toEqual(["status"]);
  });

  it.each(["https://jobs.example.com/123", "http://example.com"])("accepts the http(s) URL %s", (jobUrl) => {
    expect(errorsFor({ jobUrl })).toEqual([]);
  });

  it.each(["javascript:alert(1)", "JavaScript:alert(document.cookie)", "data:text/html,<script>alert(1)</script>", "ftp://example.com/file", "not a url"])(
    "rejects the job URL %s",
    (jobUrl) => {
      expect(errorsFor({ jobUrl })).toEqual(["jobUrl"]);
    }
  );

  it("validates the contact email only when one is given", () => {
    expect(errorsFor({ contactEmail: "recruiter@example.com" })).toEqual([]);
    expect(errorsFor({ contactEmail: "not-an-email" })).toEqual(["contactEmail"]);
  });

  it.each(["-5", "80k", "1e5", "80000.50", "$80000", "99999999999"])("rejects the salary %s", (salaryMin) => {
    expect(errorsFor({ salaryMin })).toEqual(["salaryMin"]);
  });

  it("rejects a max salary below the min", () => {
    expect(errorsFor({ salaryMin: "120000", salaryMax: "80000" })).toEqual(["salaryMax"]);
    expect(errorsFor({ salaryMin: "80000", salaryMax: "80000" })).toEqual([]);
  });
});

describe("toApplicationInput", () => {
  it("turns salary strings into numbers and empty fields into undefined", () => {
    const data = applicationSchema.parse({ ...valid, salaryMin: "80000", salaryMax: "120000" });
    expect(toApplicationInput(data)).toEqual({
      company: "Acme",
      role: "IT Support Specialist",
      dateApplied: "2026-12-01",
      status: "Applied/Waiting",
      salaryMin: 80000,
      salaryMax: 120000,
      jobUrl: undefined,
      contactName: undefined,
      contactEmail: undefined,
    });
  });
});

describe("Zod setup", () => {
  it("runs in jitless mode so it never probes for eval, which the CSP blocks", () => {
    expect(z.config().jitless).toBe(true);
  });
});
