import destinations from "../../discovery/catalog.json";

export type PlaceRecord = (typeof destinations)[number];
export const catalog = destinations;
export const featured = catalog.filter((place) => place.featured);
export const money = (n: number) => "₹" + n.toLocaleString("en-IN");
