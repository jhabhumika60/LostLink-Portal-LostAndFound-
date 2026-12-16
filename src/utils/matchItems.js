
function normalize(value) {
  return (value || "").toLowerCase().trim();
}

function matchScore(lostItem, foundItem) {
  let score = 0;

  // Category match: 40 points
  if (
    normalize(lostItem.category) &&
    normalize(lostItem.category) === normalize(foundItem.category)
  ) {
    score += 40;
  }

  // Item name match: up to 30 points
  const lostWords = normalize(lostItem.name)
    .split(/[\s-]+/)
    .filter(Boolean);

  const foundWords = normalize(foundItem.name)
    .split(/[\s-]+/)
    .filter(Boolean);

  const commonWords = lostWords.filter((word) =>
    foundWords.includes(word)
  );

  if (lostWords.length > 0) {
    score += Math.round(
      (commonWords.length / lostWords.length) * 30
    );
  }

  // Location match: 20 points
  if (
    normalize(lostItem.location) &&
    normalize(lostItem.location) === normalize(foundItem.location)
  ) {
    score += 20;
  }

  // Description match: up to 10 points
  const lostDescription = normalize(lostItem.description);
  const foundDescription = normalize(foundItem.description);

  const descriptionWords = lostDescription
    .split(/\W+/)
    .filter((word) => word.length > 3);

  const commonDescriptionWords = descriptionWords.filter((word) =>
    foundDescription.includes(word)
  );

  if (descriptionWords.length > 0) {
    score += Math.round(
      (commonDescriptionWords.length / descriptionWords.length) * 10
    );
  }

  return Math.min(score, 100);
}

export function findMatches(lostItem, items) {
  return items
    .filter(
      (item) =>
        item.status === "Found" &&
        item.id !== lostItem.id
    )
    .map((item) => ({
      item,
      score: matchScore(lostItem, item)
    }))
    .filter((match) => match.score >= 30)
    .sort((a, b) => b.score - a.score);
}
