console.log("🔥 Productive Assistant content script running");

// ===============================
// 1. SHORTS DETECTION (observer only)
// ===============================
function isYouTubeShorts() {
  return location.pathname.startsWith("/shorts/");
}

function notifyIfShorts() {
  if (isYouTubeShorts()) {
    chrome.runtime.sendMessage({ type: "YOUTUBE_SHORTS_DETECTED" });
  }
}

// Initial check
notifyIfShorts();

// SPA watch for Shorts
let lastPath = location.pathname;
setInterval(() => {
  if (location.pathname !== lastPath) {
    lastPath = location.pathname;
    notifyIfShorts();
  }
}, 500);

// ===============================
// 2. DISTRACTION KEYWORDS
// ===============================
const DISTRACTION_KEYWORDS = [
  "movie",
  "trailer",
  "song",
  "music",
  "cricket",
  "football",
  "match",
  "highlights",
  "comedy",
  "funny",
  "episode",
  "full movie",
  "full match",
  "reel"
];

// ===============================
// 3. HIDE DISTRACTING VIDEOS (feeds)
// ===============================
function hideDistractingVideos() {
  const videoCards = document.querySelectorAll(
    "ytd-video-renderer, ytd-rich-item-renderer"
  );

  videoCards.forEach(card => {
    const titleEl = card.querySelector("#video-title");
    if (!titleEl) return;

    const title = titleEl.textContent.toLowerCase();
    const isDistracting = DISTRACTION_KEYWORDS.some(k =>
      title.includes(k)
    );

    if (isDistracting) {
      card.style.display = "none";
    }
  });
}

// Run continuously for SPA
setInterval(hideDistractingVideos, 1500);

// ===============================
// 4. BLOCK WATCH PAGE (STRICT MODE)
// ===============================
function isWatchPage() {
  return location.pathname === "/watch";
}

function detectDistractingWatchPage() {
  if (!isWatchPage()) return;

  const titleEl = document.querySelector(
    "ytd-watch-metadata h1 yt-formatted-string"
  );

  if (!titleEl) return;

  const title = titleEl.textContent.toLowerCase();
  const isDistracting = DISTRACTION_KEYWORDS.some(k =>
    title.includes(k)
  );

  if (isDistracting) {
    chrome.runtime.sendMessage({
      type: "DISTRACTING_VIDEO_DETECTED",
      title
    });
  }
}

// Retry-safe SPA detection
let lastUrl = location.href;
setInterval(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    detectDistractingWatchPage();
  }
}, 1000);
