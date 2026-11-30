"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { JobApplication, ApplicationStatus } from "@/lib/types";
import { STATUS_ORDER } from "@/lib/constants";
import { todayISO } from "@/lib/utils";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  company: z.string().min(1, "Company is required"),
  role: z.string().min(1, "Role is required"),
  dateApplied: z.string().min(1, "Date is required"),
  status: z.enum(["Applied/Waiting", "Phone Screen", "Interview", "Offer", "Rejected", "Ghosted"]),
  salaryMin: z.string().optional(),
  salaryMax: z.string().optional(),
  jobUrl: z.string().url("Must be a valid URL")
    .refine((u) => /^https?:\/\//i.test(u), "URL must start with http:// or https://")
    .or(z.literal("")).optional(),
  contactName: z.string().optional(),
  contactEmail: z.string().email("Must be a valid email").or(z.literal("")).optional(),
});

type FormData = z.infer<typeof schema>;

interface ApplicationFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<JobApplication, "id" | "createdAt" | "updatedAt" | "notes">) => void;
  initialData?: JobApplication;
}

export function ApplicationForm({ open, onClose, onSubmit, initialData }: ApplicationFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: initialData
      ? {
          company: initialData.company,
          role: initialData.role,
          dateApplied: initialData.dateApplied,
          status: initialData.status,
          salaryMin: initialData.salaryMin?.toString() ?? "",
          salaryMax: initialData.salaryMax?.toString() ?? "",
          jobUrl: initialData.jobUrl ?? "",
          contactName: initialData.contactName ?? "",
          contactEmail: initialData.contactEmail ?? "",
        }
      : {
          dateApplied: todayISO(),
          status: "Applied/Waiting",
          salaryMin: "",
          salaryMax: "",
          jobUrl: "",
          contactName: "",
          contactEmail: "",
        },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const submit = (data: FormData) => {
    onSubmit({
      company: data.company,
      role: data.role,
      dateApplied: data.dateApplied,
      status: data.status as ApplicationStatus,
      salaryMin: data.salaryMin ? Number(data.salaryMin) : undefined,
      salaryMax: data.salaryMax ? Number(data.salaryMax) : undefined,
      jobUrl: data.jobUrl || undefined,
      contactName: data.contactName || undefined,
      contactEmail: data.contactEmail || undefined,
    });
    handleClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={initialData ? "Edit Application" : "Add Application"}
      size="lg"
    >
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Company *"
            id="company"
            placeholder="e.g. Stripe"
            error={errors.company?.message}
            {...register("company")}
          />
          <Input
            label="Role *"
            id="role"
            placeholder="e.g. Software Engineer"
            error={errors.role?.message}
            {...register("role")}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Date Applied *"
            id="dateApplied"
            type="date"
            error={errors.dateApplied?.message}
            {...register("dateApplied")}
          />
          <Select
            label="Status"
            id="status"
            options={STATUS_ORDER.map((s) => ({ value: s, label: s }))}
            {...register("status")}
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Min Salary ($)"
            id="salaryMin"
            type="number"
            placeholder="e.g. 80000"
            {...register("salaryMin")}
          />
          <Input
            label="Max Salary ($)"
            id="salaryMax"
            type="number"
            placeholder="e.g. 120000"
            {...register("salaryMax")}
          />
        </div>
        <Input
          label="Job URL"
          id="jobUrl"
          type="url"
          placeholder="https://..."
          error={errors.jobUrl?.message}
          {...register("jobUrl")}
        />
        <div className="grid grid-cols-2 gap-4">
          <Input
            label="Contact Name"
            id="contactName"
            placeholder="Recruiter name"
            {...register("contactName")}
          />
          <Input
            label="Contact Email"
            id="contactEmail"
            type="email"
            placeholder="recruiter@company.com"
            error={errors.contactEmail?.message}
            {...register("contactEmail")}
          />
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" type="button" onClick={handleClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {initialData ? "Save Changes" : "Add Application"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
