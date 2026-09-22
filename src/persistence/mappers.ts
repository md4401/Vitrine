import { businessRecordSchema, type BusinessInput, type BusinessRecord } from "@/domain/business";
import { siteProjectRecordSchema, type SiteProjectInput, type SiteProjectRecord } from "@/domain/project";

type Row = Record<string, unknown>;

export function toBusinessRow(input: BusinessInput) {
  return {
    google_place_id: input.googlePlaceId || null,
    name: input.name,
    category: input.category,
    categories: input.categories,
    address: input.address || null,
    city: input.city,
    state: input.state || null,
    country: input.country,
    latitude: input.latitude,
    longitude: input.longitude,
    phone: input.phone || null,
    whatsapp: input.whatsapp || null,
    email: input.email || null,
    instagram: input.instagram || null,
    facebook: input.facebook || null,
    website: input.website || null,
    google_maps_url: input.googleMapsUrl || null,
    google_rating: input.googleRating,
    google_review_count: input.googleReviewCount,
    logo: input.logo || null,
    hero_image: input.heroImage || null,
    photos: input.photos,
    services: input.services,
    opening_hours: input.openingHours,
    description: input.description || null,
    short_description: input.shortDescription || null,
    website_status: input.websiteStatus,
    lead_score: input.leadScore,
    lead_status: input.leadStatus,
    source: input.source,
    last_researched_at: input.lastResearchedAt,
    field_metadata: input.fieldMetadata,
  };
}

export function fromBusinessRow(row: Row): BusinessRecord {
  return businessRecordSchema.parse({
    id: row.id,
    googlePlaceId: row.google_place_id ?? "",
    name: row.name,
    category: row.category,
    categories: row.categories ?? [],
    address: row.address ?? "",
    city: row.city,
    state: row.state ?? "",
    country: row.country ?? "Brasil",
    latitude: row.latitude === null ? null : Number(row.latitude),
    longitude: row.longitude === null ? null : Number(row.longitude),
    phone: row.phone ?? "",
    whatsapp: row.whatsapp ?? "",
    email: row.email ?? "",
    instagram: row.instagram ?? "",
    facebook: row.facebook ?? "",
    website: row.website ?? "",
    googleMapsUrl: row.google_maps_url ?? "",
    googleRating: row.google_rating === null ? null : Number(row.google_rating),
    googleReviewCount: row.google_review_count === null ? null : Number(row.google_review_count),
    logo: row.logo ?? "",
    heroImage: row.hero_image ?? "",
    photos: row.photos ?? [],
    services: row.services ?? [],
    openingHours: row.opening_hours ?? [],
    description: row.description ?? "",
    shortDescription: row.short_description ?? "",
    websiteStatus: row.website_status ?? "unknown",
    leadScore: row.lead_score ?? 0,
    leadStatus: row.lead_status ?? "new",
    source: row.source ?? "unknown",
    lastResearchedAt: row.last_researched_at ?? null,
    fieldMetadata: row.field_metadata ?? {},
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}

export function toProjectRow(input: SiteProjectInput) {
  return {
    business_id: input.businessId,
    name: input.name,
    slug: input.slug,
    status: input.status,
    template_id: input.templateId,
    style: input.style,
    primary_color: input.primaryColor,
    content: input.content,
    content_metadata: input.contentMetadata,
    published_url: input.publishedUrl || null,
  };
}

export function fromProjectRow(row: Row): SiteProjectRecord {
  return siteProjectRecordSchema.parse({
    id: row.id,
    businessId: row.business_id,
    name: row.name,
    slug: row.slug,
    status: row.status,
    templateId: row.template_id,
    style: row.style,
    primaryColor: row.primary_color,
    content: row.content,
    contentMetadata: row.content_metadata ?? {},
    publishedUrl: row.published_url ?? "",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  });
}
