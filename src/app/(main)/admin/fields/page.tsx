import { redirect } from "next/navigation";
import { AdminFieldManager } from "@/features/fields/components/admin-field-manager";
import { listAdminFields } from "@/features/fields/admin-queries";
import { requireAdmin } from "@/lib/session";

type AdminFieldsPageProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

function parsePage(value: string | string[] | undefined) {
  const rawValue = Array.isArray(value) ? value[0] : value;
  const parsed = Number(rawValue);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : 1;
}

export default async function AdminFieldsPage({ searchParams }: Readonly<AdminFieldsPageProps>) {
  try {
    await requireAdmin();
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHENTICATED") {
      redirect("/login?callbackUrl=/admin/fields");
    }
    redirect("/matches");
  }

  const params = await searchParams;
  const result = await listAdminFields(parsePage(params.page));

  return <AdminFieldManager initialData={result} />;
}
