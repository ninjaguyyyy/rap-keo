"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { Button } from "@/components/ui/button";
import type { AdminFieldListResult } from "../admin-types";
import { AdminFieldCard } from "./admin-field-card";
import { AdminFieldEditor } from "./admin-field-editor";

type AdminFieldManagerProps = {
  initialData: AdminFieldListResult;
};

export function AdminFieldManager({ initialData }: Readonly<AdminFieldManagerProps>) {
  const router = useRouter();
  const [successMessage, setSuccessMessage] = useState("");
  const previousPage = Math.max(1, initialData.page - 1);
  const nextPage = Math.min(initialData.totalPages, initialData.page + 1);

  const handleChanged = useCallback(() => {
    setSuccessMessage("Đã cập nhật danh sách sân.");
    router.refresh();
  }, [router]);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-5 px-4 py-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-ink-muted">Quản trị</p>
          <h1 className="text-2xl font-bold text-ink">Quản lý sân</h1>
          <p className="text-sm text-ink-muted">{initialData.totalCount} sân trong hệ thống</p>
        </div>
        <AdminFieldEditor onSuccess={handleChanged} />
      </header>

      {successMessage ? (
        <output className="block border-l-4 border-primary bg-surface-muted px-3 py-2 text-sm text-ink">
          {successMessage}
        </output>
      ) : null}

      <section className="bg-surface" data-testid="admin-field-list" aria-label="Danh sách sân">
        {initialData.fields.length > 0 ? (
          initialData.fields.map((field) => (
            <AdminFieldCard key={field.id} field={field} onChanged={handleChanged} />
          ))
        ) : (
          <div className="border-y border-line py-10 text-center text-sm text-ink-muted">
            Chưa có sân nào trong hệ thống.
          </div>
        )}
      </section>

      <nav className="flex items-center justify-between gap-3" aria-label="Phân trang sân">
        <Button
          variant="outline"
          disabled={initialData.page <= 1}
          data-testid="admin-fields-previous-page"
          render={<Link href={`/admin/fields?page=${previousPage}`} />}
        >
          Trang trước
        </Button>
        <span className="text-sm text-ink-muted" data-testid="admin-fields-page-indicator">
          Trang {initialData.page}/{initialData.totalPages}
        </span>
        <Button
          variant="outline"
          disabled={initialData.page >= initialData.totalPages}
          data-testid="admin-fields-next-page"
          render={<Link href={`/admin/fields?page=${nextPage}`} />}
        >
          Trang sau
        </Button>
      </nav>
    </main>
  );
}
