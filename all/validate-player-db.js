const {
  PLAYER_DATABASE,
  PLAYER_IMAGE_MAP,
  NORMALIZED_IMAGE_MAP,
  NORMALIZED_PLAYER_DB,
} = require("./player-database");

const issues = [];

Object.entries(PLAYER_DATABASE).forEach(([name, stats]) => {
  if (!stats || typeof stats !== "object") {
    issues.push(`${name}: entry is not an object`);
    return;
  }

  ["bat", "bowl", "luck"].forEach((key) => {
    if (typeof stats[key] !== "number" || Number.isNaN(stats[key])) {
      issues.push(`${name}: ${key} is invalid`);
    } else if (stats[key] < 0 || stats[key] > 100) {
      issues.push(`${name}: ${key} out of range`);
    }
  });

  ["type", "role"].forEach((key) => {
    if (typeof stats[key] !== "string" || !stats[key].trim()) {
      issues.push(`${name}: ${key} missing`);
    }
  });
});

const missingImages = Object.keys(PLAYER_DATABASE).filter(
  (name) => !NORMALIZED_IMAGE_MAP[name.toLowerCase()],
);
const missingLookup = Object.keys(PLAYER_DATABASE).filter(
  (name) => !NORMALIZED_PLAYER_DB[name.toLowerCase()],
);

console.log("players:", Object.keys(PLAYER_DATABASE).length);
console.log("issues:", issues.length);
if (issues.length) {
  console.log(issues.slice(0, 20).join("\n"));
} else {
  console.log("No structural issues found.");
}
console.log("players without image mapping:", missingImages.length);
if (missingImages.length) {
  console.log(missingImages.slice(0, 20).join(", "));
}
console.log("lookup entries missing:", missingLookup.length);
