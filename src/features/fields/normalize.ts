const DIACRITIC_MARKS = /\p{M}+/gu;
const NON_ASCII_ALPHANUMERIC = /[^a-z0-9]+/g;

export function normalizeFieldName(input: string): string {
  return input
    .normalize("NFKD")
    .replace(DIACRITIC_MARKS, "")
    .replace(/[đĐ]/g, (character) => (character === "Đ" ? "D" : "d"))
    .toLocaleLowerCase("vi-VN")
    .replace(NON_ASCII_ALPHANUMERIC, " ")
    .trim();
}
