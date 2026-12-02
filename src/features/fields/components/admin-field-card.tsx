"use client";

import { TrashIcon } from "lucide-react";
import { useActionState, useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { FieldStatus } from "@/generated/prisma/enums";
import { fieldTypeLabels } from "@/features/matches/labels";
import { deleteAdminField, setAdminFieldStatus } from "../admin-actions";
import type { AdminFieldActionState } from "../admin-schemas";
import type { AdminFieldDto } from "../admin-types";
import { AdminFieldEditor } from "./admin-field-editor";

const initialState: AdminFieldActionState = {};
const STATUS_LABELS = {
  PENDING: "Chờ duyệt",
  VERIFIED: "Đã xác minh",
  HIDDEN: "Đã ẩn",
} satisfies Record<FieldStatus, string>;
const STATUS_OPTIONS = Object.entries(STATUS_LABELS) as [FieldStatus, string][];

type AdminFieldCardProps = {
  field: AdminFieldDto;
  onChanged: () => void;
};

export function AdminFieldCard({ field, onChanged }: Readonly<AdminFieldCardProps>) {
  const [status, setStatus] = useState<FieldStatus>(field.status);
  const [statusState, statusAction, statusPending] = useActionState(
    setAdminFieldStatus,
    initialState,
  );
  const [deleteOpen, setDeleteOpen] = useState(false);
  const handleDelete = useCallback(
    async (previousState: AdminFieldActionState, formData: FormData) => {
      const result = await deleteAdminField(previousState, formData);
      if (result.ok) {
        setDeleteOpen(false);
        onChanged();
      }
      return result;
    },
    [onChanged],
  );
  const [deleteState, deleteAction, deletePending] = useActionState(
    handleDelete,
    initialState,
  );

  useEffect(() => {
    if (statusState.ok) onChanged();
  }, [onChanged, statusState.ok]);

  return (
    <article className="flex flex-col gap-4 border-b border-line py-5 last:border-b-0" data-testid="admin-field-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="wrap-break-word text-base font-bold text-ink">{field.name}</h2>
          <p className="wrap-break-word text-sm text-ink-muted">{field.address || "Chưa có địa chỉ"}</p>
          <p className="text-sm text-ink-muted">{field.phone || "Chưa có số điện thoại"}</p>
        </div>
        <Badge variant={field.status === "HIDDEN" ? "outline" : "secondary"}>
          {STATUS_LABELS[field.status]}
        </Badge>
      </div>

      <div className="flex flex-wrap gap-2">
        {field.fieldTypes.map((fieldType) => (
          <Badge key={fieldType} variant="outline">{fieldTypeLabels[fieldType]}</Badge>
        ))}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <form action={statusAction} className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-end">
          <input type="hidden" name="id" value={field.id} />
          <input type="hidden" name="status" value={status} />
          <div className="min-w-0 flex-1">
            <Select<FieldStatus>
              value={status}
              onValueChange={(value) => value && setStatus(value)}
              items={STATUS_OPTIONS.map(([value, label]) => ({ value, label }))}
            >
              <SelectTrigger data-testid="admin-field-status-select" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUS_OPTIONS.map(([value, label]) => (
                  <SelectItem key={value} value={value}>{label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button type="submit" variant="secondary" disabled={statusPending} data-testid="admin-field-status-submit">
            {statusPending ? "Đang cập nhật..." : "Cập nhật trạng thái"}
          </Button>
        </form>
        <div className="flex gap-2">
          <AdminFieldEditor field={field} onSuccess={onChanged} />
          <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
            <DialogTrigger
              render={
                <Button
                  variant="destructive"
                  size="icon"
                  aria-label={`Xóa ${field.name}`}
                  data-testid="admin-field-delete-trigger"
                />
              }
            >
              <TrashIcon aria-hidden="true" />
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Xóa sân?</DialogTitle>
                <DialogDescription>
                  Chỉ xóa được sân chưa được trận đấu nào sử dụng. Thao tác này không thể hoàn tác.
                </DialogDescription>
              </DialogHeader>
              <form action={deleteAction} className="flex flex-col gap-4">
                <input type="hidden" name="id" value={field.id} />
                {deleteState.error ? (
                  <p className="text-sm text-destructive" data-testid="admin-field-delete-error">
                    {deleteState.error}
                  </p>
                ) : null}
                <Button type="submit" variant="destructive" disabled={deletePending} data-testid="admin-field-delete-confirm">
                  {deletePending ? "Đang xóa..." : "Xác nhận xóa"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      {statusState.error ? <p className="text-sm text-destructive">{statusState.error}</p> : null}
    </article>
  );
}
