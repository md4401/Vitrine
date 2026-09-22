import "server-only";
import { prospectCandidateSchema, type ProspectCandidate, type ProspectSearch } from "@/domain/prospecting";

type GoogleText = { text?: string };
type AddressComponent = { longText?: string; shortText?: string; types?: string[] };
type GooglePlace = {
  id?: string;
  displayName?: GoogleText;
  primaryTypeDisplayName?: GoogleText;
  types?: string[];
  formattedAddress?: string;
  addressComponents?: AddressComponent[];
  location?: { latitude?: number; longitude?: number };
  nationalPhoneNumber?: string;
  internationalPhoneNumber?: string;
  websiteUri?: string;
  googleMapsUri?: string;
  rating?: number;
  userRatingCount?: number;
  regularOpeningHours?: { weekdayDescriptions?: string[] };
};

function addressPart(place: GooglePlace, type: string, short = false) {
  const component = place.addressComponents?.find((item) => item.types?.includes(type));
  return (short ? component?.shortText : component?.longText) ?? "";
}

function parseHours(values: string[] | undefined) {
  return (values ?? []).map((description) => {
    const separator = description.indexOf(":");
    return separator > 0
      ? { day: description.slice(0, separator).trim(), value: description.slice(separator + 1).trim() }
      : { day: "Horário", value: description.trim() };
  }).filter((item) => item.value);
}

function toCandidate(place: GooglePlace, fallbackCity: string): ProspectCandidate | null {
  if (!place.id || !place.displayName?.text) return null;
  const city = addressPart(place, "administrative_area_level_2") || addressPart(place, "locality") || fallbackCity;
  return prospectCandidateSchema.parse({
    externalId: place.id,
    name: place.displayName.text,
    category: place.primaryTypeDisplayName?.text || place.types?.[0]?.replaceAll("_", " ") || "Comércio local",
    categories: place.types ?? [],
    address: place.formattedAddress ?? "",
    city,
    state: addressPart(place, "administrative_area_level_1", true),
    country: addressPart(place, "country") || "Brasil",
    latitude: place.location?.latitude ?? null,
    longitude: place.location?.longitude ?? null,
    phone: place.internationalPhoneNumber || place.nationalPhoneNumber || "",
    website: place.websiteUri ?? "",
    googleMapsUrl: place.googleMapsUri ?? "",
    googleRating: place.rating ?? null,
    googleReviewCount: place.userRatingCount ?? null,
    openingHours: parseHours(place.regularOpeningHours?.weekdayDescriptions),
    provider: "google_places",
  });
}

export function isGooglePlacesConfigured() {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY);
}

export async function searchGooglePlaces(input: ProspectSearch): Promise<ProspectCandidate[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) throw new Error("Google Places não configurado. Defina GOOGLE_PLACES_API_KEY no servidor.");

  const textQuery = [input.query, ...input.categories, `em ${input.city}`].filter(Boolean).join(" ");
  const response = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": apiKey,
      "X-Goog-FieldMask": [
        "places.id", "places.displayName", "places.primaryTypeDisplayName", "places.types",
        "places.formattedAddress", "places.addressComponents", "places.location",
        "places.nationalPhoneNumber", "places.internationalPhoneNumber", "places.websiteUri",
        "places.googleMapsUri", "places.rating", "places.userRatingCount", "places.regularOpeningHours",
      ].join(","),
    },
    body: JSON.stringify({ textQuery, pageSize: input.limit, languageCode: "pt-BR", regionCode: "BR" }),
    cache: "no-store",
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`A pesquisa no Google Places falhou (${response.status}). ${body.slice(0, 300)}`);
  }

  const payload = await response.json() as { places?: GooglePlace[] };
  return (payload.places ?? []).map((place) => toCandidate(place, input.city)).filter((candidate): candidate is ProspectCandidate => candidate !== null);
}

