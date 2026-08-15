const COMBINING_MARKS = new RegExp("[\\u0300-\\u036f]", "g");

/** Build a URL-safe slug, including basic diacritic stripping. */
export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/đ/g, "d")
    .normalize("NFD")
    .replace(COMBINING_MARKS, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

/** "10 GB high speed data" -> 10, so the admin doesn't retype the number. */
export const parseGb = (dataAmount: string) => {
  const match = dataAmount.match(/(\d+(?:[.,]\d+)?)\s*GB/i);
  return match ? Number(match[1].replace(",", ".")) : 0;
};

export const splitList = (value: string) =>
  value
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
