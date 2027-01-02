const blackwhite = [
  "#111111",
  "#ffffff"
];

// https://lospec.com/palette-list/dream-haze-8
const dreamhaze8 = [
  "#3c42c4",
  "#6e51c8",
  "#a065cd",
  "#3e79d2",
  "#d68fb8",
  "#dda2a3",
  "#eac4ae",
  "#f4dfbe"
];

// Add 50 whites to the dreamhaze8 palette
function addWhiteToPalette(palette, count) {
  for (let i = 0; i < count; i++) {
    palette.push("#ffffff");
  }
}