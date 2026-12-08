"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "@/lib/zod";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

interface PlanFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; description?: string }) => void;
}

export function PlanForm({ open, onClose, onSubmit }: PlanFormProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: "", description: "" },
  });

  const handleClose = () => { reset(); onClose(); };

  const submit = (data: FormData) => {
    onSubmit({ title: data.title, description: data.description || undefined });
    reset();
  };

  return (
    <Modal open={open} onClose={handleClose} title="New Plan" size="sm">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Input label="Plan Title *" id="title" placeholder="e.g. 90-Day Job Search Plan" error={errors.title?.message} {...register("title")} />
        <Textarea label="Description" id="description" placeholder="What's the goal of this plan?" rows={3} {...register("description")} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" type="button" onClick={handleClose}>Cancel</Button>
          <Button type="submit">Create Plan</Button>
        </div>
      </form>
    </Modal>
  );
}
