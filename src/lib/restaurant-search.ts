// A contiguous trigram lets PostgreSQL use the index for substring matching.
export function canSearchRestaurant(name: string) {
  return name.length <= 120 && /[\p{L}\p{N}]{3}/u.test(name);
}
