function isEducationalQuery(query) {
  const keywords = [
    "learn",
    "tutorial",
    "course",
    "roadmap",
    "basics",
    "how to",
    "guide",
    "training",
    "programming",
    "coding",
    "python",
    "java",
    "javascript",
    "machine learning",
    "data science",
    "ai",
    "ml"
  ];

  const q = query.toLowerCase();
  return keywords.some(k => q.includes(k));
}


// ===============================
// HELPER: run only if enabled
// ===============================
function runIfEnabled(fn) {
  chrome.storage.sync.get(["enabled"], res => {
    if (res.enabled === true) {
      fn();
    }
  });
}
function getTodayKey() {
  return new Date().toISOString().split("T")[0];
}

function incrementStat(type) {
  const today = new Date().toISOString().split("T")[0];

  chrome.storage.local.get("dailyStats", res => {
    const dailyStats = res.dailyStats || {};
    dailyStats[today] = dailyStats[today] || {
      educational: 0,
      distracting: 0,
      shorts: 0
    };

    dailyStats[today][type]++;

    chrome.storage.local.set({ dailyStats });
  });
}


chrome.webNavigation.onCompleted.addListener(
  details => {
    try {
      const url = new URL(details.url);
      if (url.hostname === "www.google.com" && url.pathname === "/search") {
        const query = url.searchParams.get("q");
        if (!query) return;

        // Save all searches
        chrome.storage.local.get(["searches", "eduSearches"], res => {
          const searches = res.searches || [];
          const eduSearches = res.eduSearches || [];

          searches.push({
            query,
            time: Date.now()
          });

          // Educational intent check
          if (isEducationalQuery(query)) {
            eduSearches.push({
              query,
              time: Date.now()
            });

            incrementStat("educational"); // ✅ THIS WAS MISSING
          }

          chrome.storage.local.set({
            searches,
            eduSearches
          });
        });
      }
    } catch (e) {
      console.error("Search tracking error:", e);
    }
  },
  { url: [{ hostContains: "google.com" }] }
);


chrome.webNavigation.onBeforeNavigate.addListener(
  details => {
    if (!details.url) return;

    const category = getDistractionCategory(details.url);
    if (category) {
      incrementStat("distracting");
    }
  },
  {
    url: [{ schemes: ["https"] }]
  }
);

chrome.runtime.onMessage.addListener((msg, sender) => {
  if (msg.type === "YOUTUBE_SHORTS_DETECTED") {
    incrementStat("shorts");
  }
});


function saveEducationalSearch(query) {
  chrome.storage.local.get(["eduSearches"], res => {
    const searches = res.eduSearches || [];

    searches.push({
      query,
      time: Date.now()
    });

    // Keep last 20 searches only
    chrome.storage.local.set({
      eduSearches: searches.slice(-20)
    });
  });
}


chrome.webNavigation.onCompleted.addListener(
  details => {
    if (!details.url) return;

    const url = new URL(details.url);
    if (url.hostname === "www.google.com" && url.pathname === "/search") {
      const query = url.searchParams.get("q");
      if (query) {
        incrementStat("educational");
        saveEducationalSearch(query);
      }
    }
  },
  { url: [{ hostContains: "google.com" }] }
);



// ===============================
// DISTRACTION RULE ENGINE
// ===============================
const DISTRACTING_SITES = {
  social_media: [
    "https://www.instagram.com/",
    "https://www.facebook.com/",
    "https://twitter.com/",
    "https://x.com/",
    "https://web.snapchat.com/",
    "https://www.tiktok.com/",
    "https://www.reddit.com/",
    "https://www.pinterest.com/"
  ],
  video_entertainment: [
    "https://www.netflix.com/",
    "https://www.primevideo.com/",
    "https://www.hotstar.com/",
    "https://www.hulu.com/",
    "https://www.twitch.tv/",
    "https://www.dailymotion.com/"
  ],
  gaming: [
    "https://store.steampowered.com/",
    "https://www.epicgames.com/",
    "https://www.roblox.com/",
    "https://www.miniclip.com/",
    "https://poki.com/"
  ],
  messaging: [
    "https://web.whatsapp.com/",
    "https://web.telegram.org/",
    "https://www.messenger.com/",
    "https://discord.com/"
  ],
  shopping: [
    "https://www.amazon.com/",
    "https://www.flipkart.com/",
    "https://www.myntra.com/",
    "https://www.ebay.com/"
  ],
  other: [
    "https://www.quora.com/"
  ]
};

// ===============================
// CATEGORY DETECTION
// ===============================
function getDistractionCategory(url) {
  for (const sites of Object.values(DISTRACTING_SITES)) {
    if (sites.some(site => url.startsWith(site))) {
      return true;
    }
  }
  return false;
}

// ===============================
// MESSAGE HANDLER (Shorts / Watch)
// ===============================
chrome.runtime.onMessage.addListener((msg, sender) => {
  runIfEnabled(() => {

    if (msg.type === "YOUTUBE_SHORTS_DETECTED" && sender.tab?.id) {
      chrome.tabs.update(sender.tab.id, {
        url: chrome.runtime.getURL("motivation.html")+"?redirect=youtube"
      });
      return;
    }

    if (msg.type === "DISTRACTING_VIDEO_DETECTED" && sender.tab?.id) {
      chrome.tabs.update(sender.tab.id, {
        url: chrome.runtime.getURL("motivation.html")+"?redirect=youtube-watch"
      });
    }

  });
});

// ===============================
// NAVIGATION BLOCKER
// ===============================
chrome.webNavigation.onBeforeNavigate.addListener(
  details => {
    runIfEnabled(() => {

      // Block YouTube Shorts
      if (details.url.startsWith("https://www.youtube.com/shorts/")) {
        chrome.tabs.update(details.tabId, {
          url: chrome.runtime.getURL("motivation.html")
        });
        return;
      }

      // Block other distracting sites
      if (getDistractionCategory(details.url)) {
        chrome.tabs.update(details.tabId, {
          url: chrome.runtime.getURL("motivation.html")
        });
      }

    });
  },
  { url: [{ schemes: ["https"] }] }
);
