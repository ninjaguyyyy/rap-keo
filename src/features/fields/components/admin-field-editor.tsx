"use client";

import { PencilIcon, PlusIcon } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { AdminFieldDto } from "../admin-types";
import { AdminFieldForm } from "./admin-field-form";

type AdminFieldEditorProps = {
  field?: AdminFieldDto;
  onSuccess: () => void;
};

export function AdminFieldEditor({ field, onSuccess }: Readonly<AdminFieldEditorProps>) {
  const [open, setOpen] = useState(false);
  const title = field ? "Sửa thông tin sân" : "Tạo sân mới";

  function handleSuccess() {
    setOpen(false);
    onSuccess();
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant={field ? "outline" : "default"}
            size={field ? "sm" : "default"}
            data-testid={field ? "admin-field-edit-trigger" : "admin-field-create-trigger"}
          />
        }
      >
        {field ? <PencilIcon aria-hidden="true" /> : <PlusIcon aria-hidden="true" />}
        {field ? "Sửa" : "Tạo sân"}
      </DialogTrigger>
      <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            Điền thông tin sân. Tên và ít nhất một loại sân là bắt buộc.
          </DialogDescription>
        </DialogHeader>
        <AdminFieldForm field={field} onSuccess={handleSuccess} />
      </DialogContent>
    </Dialog>
  );
}
