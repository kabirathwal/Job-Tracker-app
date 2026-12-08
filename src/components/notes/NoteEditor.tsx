"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "@/lib/zod";
import { Note } from "@/lib/types";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Button } from "@/components/ui/Button";

const schema = z.object({
  title: z.string().min(1, "Title is required"),
  content: z.string(),
});

type FormData = z.infer<typeof schema>;

interface NoteEditorProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { title: string; content: string }) => void;
  initialData?: Note;
}

export function NoteEditor({ open, onClose, onSubmit, initialData }: NoteEditorProps) {
  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { title: initialData?.title ?? "", content: initialData?.content ?? "" },
  });

  const handleClose = () => { reset(); onClose(); };

  const submit = (data: FormData) => {
    onSubmit(data);
    reset();
  };

  return (
    <Modal open={open} onClose={handleClose} title={initialData ? "Edit Note" : "New Note"} size="md">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <Input label="Title *" id="title" placeholder="Note title" error={errors.title?.message} {...register("title")} />
        <Textarea label="Content" id="content" placeholder="Write your note here..." rows={6} {...register("content")} />
        <div className="flex justify-end gap-2">
          <Button variant="secondary" type="button" onClick={handleClose}>Cancel</Button>
          <Button type="submit">{initialData ? "Save" : "Add Note"}</Button>
        </div>
      </form>
    </Modal>
  );
}
