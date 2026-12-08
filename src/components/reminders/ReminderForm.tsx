"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "@/lib/zod";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { todayISO } from "@/lib/utils";
import { Reminder } from "@/lib/types";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  dueDate: z.string().min(1, "Due date is required"),
});

type FormData = z.infer<typeof schema>;

interface ReminderFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Reminder, "id" | "createdAt" | "status" | "applicationId">) => void;
  initialData?: Partial<Reminder>;
}

export function ReminderForm({ open, onClose, onSubmit, initialData }: ReminderFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: initialData?.title ?? "",
      dueDate: initialData?.dueDate ?? todayISO(),
    },
  });

  const handleClose = () => {
    reset();
    onClose();
  };

  const submit = (data: FormData) => {
    onSubmit(data);
    reset();
  };

  return (
    <Modal open={open} onClose={handleClose} title="Add Reminder" size="sm">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Input
          label="Reminder *"
          id="title"
          placeholder="e.g. Follow up with recruiter"
          error={errors.title?.message}
          {...register("title")}
        />
        <Input
          label="Due Date *"
          id="dueDate"
          type="date"
          error={errors.dueDate?.message}
          {...register("dueDate")}
        />
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="secondary" type="button" onClick={handleClose}>Cancel</Button>
          <Button type="submit">Add Reminder</Button>
        </div>
      </form>
    </Modal>
  );
}
