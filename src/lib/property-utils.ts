export const ZIM_CITIES = [
  "Harare",
  "Bulawayo",
  "Mutare",
  "Gweru",
  "Victoria Falls",
  "Kwekwe",
  "Masvingo",
  "Chinhoyi",
  "Kadoma",
  "Marondera",
] as const;

export const PROPERTY_TYPES = [
  { value: "apartment", label: "Apartment" },
  { value: "house", label: "House" },
  { value: "townhouse", label: "Townhouse" },
  { value: "cottage", label: "Cottage" },
  { value: "room", label: "Room" },
  { value: "bedsitter", label: "Bedsitter" },
  { value: "hostel", label: "Hostel" },
] as const;

export const COMMON_AMENITIES = [
  "WiFi",
  "Borehole",
  "Solar",
  "Parking",
  "Security",
  "Furnished",
  "Pool",
  "Garden",
  "DSTV",
  "Generator",
  "Air conditioning",
  "Pet friendly",
];

export function formatUSD(n: number | null | undefined) {
  if (n == null) return "—";
  return `$${Number(n).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

export function publicImageUrl(path: string) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  const base = import.meta.env.VITE_SUPABASE_URL;
  return `${base}/storage/v1/object/public/property-images/${path}`;
}
