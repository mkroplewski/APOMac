const waves = document.querySelector(".waves");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

// Three cubic Bézier segments trace each edge of the ribbon.
const first = [
  -20, 38,
  156, 80, 83, 498, 383, 344,
  548, 250, 809, 390, 1085, 328,
  1320, 282, 1253, 29, 1460, 128,
];
const last = [
  -20, 455,
  203, 490, 109, 23, 440, 290,
  636, 432, 825, 365, 1080, 222,
  1250, 126, 1280, 591, 1460, 364,
];

function curve(points) {
  return `M${points[0]} ${points[1]} C${points.slice(2).join(" ")}`;
}

// Offset adjacent strands in time so the wave rolls through the ribbon.
// Keep the endpoints outside the viewport throughout the loop.
function frame(points, strand, phase) {
  return curve(points.map((value, i) => {
    const point = Math.floor(i / 2);
    const angle = phase - point * 1.2 - strand * 1.7;
    const dx = point === 0 || point === 9 ? 0 : 35 * Math.cos(angle);
    const dy = 52 * Math.sin(angle) + 18 * Math.sin(2 * phase - point * 0.8);
    return Math.round(value + (i % 2 ? dy : dx));
  }));
}

const intervals = 56;
const steps = 36;
for (let i = 0; i <= intervals; i++) {
  const t = i / intervals;
  const points = first.map((value, j) => value + t * (last[j] - value));
  const path = document.createElementNS(waves.namespaceURI, "path");
  path.setAttribute("d", curve(points));
  path.setAttribute("opacity", 0.25 + 0.55 * Math.sin(t * Math.PI));

  // Let SVG interpolate the path between samples without a JS render loop.
  const animation = document.createElementNS(waves.namespaceURI, "animate");
  const frames = Array.from({ length: steps }, (_, j) =>
    frame(points, t, j / steps * 2 * Math.PI)
  );
  animation.setAttribute("attributeName", "d");
  animation.setAttribute("values", [...frames, frames[0]].join(";"));
  animation.setAttribute("dur", "9s");
  animation.setAttribute("repeatCount", "indefinite");
  path.append(animation);
  waves.append(path);
}

let visible = false;
function updatePlayback() {
  if (visible && !document.hidden && !reducedMotion.matches) {
    waves.unpauseAnimations();
  } else {
    waves.pauseAnimations();
  }
}

waves.pauseAnimations();
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updatePlayback();
}).observe(waves);
reducedMotion.addEventListener("change", updatePlayback);
document.addEventListener("visibilitychange", updatePlayback);
