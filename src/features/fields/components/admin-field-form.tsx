"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { FieldType } from "@/generated/prisma/enums";
import { fieldTypeLabels } from "@/features/matches/labels";
import { createAdminField, updateAdminField } from "../admin-actions";
import type { AdminFieldActionState } from "../admin-schemas";
import type { AdminFieldDto } from "../admin-types";

const initialState: AdminFieldActionState = {};
const FIELD_TYPE_OPTIONS = Object.entries(fieldTypeLabels) as [FieldType, string][];

type AdminFieldFormProps = {
  field?: AdminFieldDto;
  onSuccess: () => void;
};

export function AdminFieldForm({ field, onSuccess }: Readonly<AdminFieldFormProps>) {
  const [state, formAction, pending] = useActionState(
    field ? updateAdminField : createAdminField,
    initialState,
  );
  const [name, setName] = useState(field?.name ?? "");
  const [address, setAddress] = useState(field?.address ?? "");
  const [phone, setPhone] = useState(field?.phone ?? "");
  const [fieldTypes, setFieldTypes] = useState<FieldType[]>(field?.fieldTypes ?? ["F7"]);
  const handledSuccessRef = useRef(false);

  useEffect(() => {
    if (state.ok && !handledSuccessRef.current) {
      handledSuccessRef.current = true;
      onSuccess();
    }
  }, [onSuccess, state.ok]);

  function addFieldType(value: FieldType | null) {
    if (value) {
      setFieldTypes((current) => current.includes(value) ? current : [...current, value]);
    }
  }

  let submitLabel = "Tạo sân";
  if (field) submitLabel = "Lưu thay đổi";
  if (pending) submitLabel = "Đang lưu...";

  return (
    <form action={formAction} className="flex flex-col gap-4" data-testid="admin-field-form">
      {field ? <input type="hidden" name="id" value={field.id} /> : null}
      {fieldTypes.map((fieldType) => (
        <input key={fieldType} type="hidden" name="fieldTypes" value={fieldType} />
      ))}

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="admin-field-name">Tên sân</Label>
        <Input
          id="admin-field-name"
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          data-testid="admin-field-name-input"
          aria-invalid={Boolean(state.fieldErrors?.name)}
          maxLength={160}
          placeholder="Ví dụ: Sân Hòa Xuân"
        />
        {state.fieldErrors?.name ? (
          <p className="text-sm text-destructive">{state.fieldErrors.name}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="admin-field-address">Địa chỉ</Label>
        <Input
          id="admin-field-address"
          name="address"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          data-testid="admin-field-address-input"
          aria-invalid={Boolean(state.fieldErrors?.address)}
          maxLength={240}
          placeholder="Ví dụ: 123 Hòa Xuân"
        />
        {state.fieldErrors?.address ? (
          <p className="text-sm text-destructive">{state.fieldErrors.address}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="admin-field-phone">Số điện thoại</Label>
        <Input
          id="admin-field-phone"
          name="phone"
          type="tel"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          data-testid="admin-field-phone-input"
          aria-invalid={Boolean(state.fieldErrors?.phone)}
          maxLength={30}
          placeholder="Ví dụ: 0901234567"
        />
        {state.fieldErrors?.phone ? (
          <p className="text-sm text-destructive">{state.fieldErrors.phone}</p>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="admin-field-types">Loại sân</Label>
        <Select<FieldType | null>
          value={null}
          onValueChange={addFieldType}
          items={FIELD_TYPE_OPTIONS.map(([value, label]) => ({ value, label }))}
        >
          <SelectTrigger
            id="admin-field-types"
            data-testid="admin-field-types-select"
            className="w-full"
            aria-invalid={Boolean(state.fieldErrors?.fieldTypes)}
          >
            <SelectValue placeholder="Chọn loại sân" />
          </SelectTrigger>
          <SelectContent>
            {FIELD_TYPE_OPTIONS.map(([value, label]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex min-h-8 flex-wrap gap-2" data-testid="admin-field-selected-types">
          {fieldTypes.map((fieldType) => (
            <Button
              key={fieldType}
              type="button"
              variant="secondary"
              size="sm"
              data-testid="admin-field-type-remove"
              onClick={() => setFieldTypes((current) => current.filter((item) => item !== fieldType))}
            >
              {fieldTypeLabels[fieldType]}
              <XIcon aria-hidden="true" />
            </Button>
          ))}
        </div>
        {state.fieldErrors?.fieldTypes ? (
          <p className="text-sm text-destructive">{state.fieldErrors.fieldTypes}</p>
        ) : null}
      </div>

      {state.error ? <p className="text-sm text-destructive">{state.error}</p> : null}

      <Button type="submit" disabled={pending} data-testid="admin-field-submit">
        {submitLabel}
      </Button>
    </form>
  );
}
