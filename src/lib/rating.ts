export const isValidRating = (rating: number) =>
  rating >= 0 && rating <= 10 && Number.isInteger(rating * 10);

export const formatRating = (rating: number) =>
  rating.toLocaleString("fr-FR", {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
  });

export const favoriteThreshold = 8;
