import { z } from "zod";

export const workerUrlSchema = z
  .string()
  .trim()
  .url("Inserisci un URL valido.")
  .refine((value) => value.startsWith("https://"), {
    message: "L'URL deve iniziare con https://"
  });

const urlField = z
  .string()
  .trim()
  .url("Inserisci un URL valido")
  .max(2048, "URL troppo lungo");

// Image is optional: an empty value falls back to a generated letter icon.
const optionalImageUrlField = z
  .string()
  .trim()
  .max(2048, "URL troppo lungo")
  .refine((value) => value === "" || /^https?:\/\//.test(value), {
    message: "Inserisci un URL valido"
  });

const textField = (max: number, label: string) =>
  z
    .string()
    .trim()
    .min(1, `${label} obbligatorio`)
    .max(max, `${label} troppo lungo`);

export const rowInputSchema = z.object({
  title: textField(60, "Titolo riga"),
  primaryTitle: textField(60, "Titolo link principale"),
  primaryUrl: urlField,
  primaryImageUrl: optionalImageUrlField
});

export const sublinkInputSchema = z.object({
  rowId: z.string().min(1),
  title: textField(60, "Titolo sottolink"),
  url: urlField,
  imageUrl: optionalImageUrlField
});
