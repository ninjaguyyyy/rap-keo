import { z } from "zod";
import { FieldStatus, FieldType } from "@/generated/prisma/enums";
import { normalizeFieldName } from "./normalize";

export const adminFieldInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Nhập tên sân")
    .max(160, "Tên sân tối đa 160 ký tự")
    .refine((name) => normalizeFieldName(name).length > 0, "Nhập tên sân hợp lệ"),
  address: z.string().trim().max(240, "Địa chỉ tối đa 240 ký tự").optional(),
  phone: z.string().trim().max(30, "Số điện thoại tối đa 30 ký tự").optional(),
  fieldTypes: z.array(z.enum(FieldType)).min(1, "Chọn ít nhất một loại sân"),
});

export const adminFieldIdSchema = z.object({
  id: z.uuid("Sân không hợp lệ"),
});

export const adminFieldStatusSchema = z.object({
  id: z.uuid("Sân không hợp lệ"),
  status: z.enum(FieldStatus, "Trạng thái sân không hợp lệ"),
});

export type AdminFieldInput = z.infer<typeof adminFieldInputSchema>;

export type AdminFieldActionState = {
  ok?: true;
  fieldId?: string;
  error?: string;
  fieldErrors?: {
    id?: string;
    name?: string;
    address?: string;
    phone?: string;
    fieldTypes?: string;
    status?: string;
  };
};
