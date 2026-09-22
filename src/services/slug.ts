export function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72) || "preview";
}

export async function generateUniqueSlug(
  name: string,
  exists: (slug: string) => Promise<boolean>,
  suffixFactory: () => string = () => crypto.randomUUID().replace(/-/g, "").slice(0, 5),
) {
  const base = slugify(name);

  for (let attempt = 0; attempt < 8; attempt += 1) {
    const slug = `${base}-${suffixFactory().toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8)}`;
    if (!(await exists(slug))) return slug;
  }

  throw new Error("Não foi possível gerar um endereço público único.");
}
