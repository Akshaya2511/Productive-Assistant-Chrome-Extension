console.log("📊 dashboard.js loaded");

document.addEventListener("DOMContentLoaded", () => {
  loadDashboard();
});

// ===============================
// MAIN DASHBOARD LOADER
// ===============================
function loadDashboard() {
  const today = getTodayKey();

  chrome.storage.local.get(["dailyStats","eduSearches"], res => {
    const stats = res.dailyStats?.[today] || {
      educational: 0,
      distracting: 0,
      shorts: 0
    };

    // -------------------------------
    // Update numbers
    // -------------------------------
    document.getElementById("eduCount").innerText = stats.educational;
    document.getElementById("distCount").innerText = stats.distracting;
    document.getElementById("shortsCount").innerText = stats.shorts;

    // -------------------------------
    // Focus score
    // -------------------------------
    const score = calculateFocusScore(stats);
    document.getElementById("focusScore").innerText = score;
    document.getElementById("focusMessage").innerText =
      getFocusMessage(score);

    // -------------------------------
    // Pie chart
    // -------------------------------
    renderPieChart(stats);

    // -------------------------------
    // Recommendations
    // -------------------------------
    renderAIRecommendations(res.eduSearches || []);
  });
}

// ===============================
// HELPERS
// ===============================
function getTodayKey() {
  return new Date().toISOString().split("T")[0];
}

function calculateFocusScore(stats) {
  let score = 100;

  const distractionsPenalty = (stats.distracting || 0) * 5;
  const shortsPenalty = (stats.shorts || 0) * 10;

  score -= distractionsPenalty;
  score -= shortsPenalty;

  // Recovery boost
  const edu = stats.educational || 0;
  if (score <= 0) {
    score += edu * 6; // recovery mode
  } else {
    score += edu * 3;
  }

  return Math.max(0, Math.min(100, score));
}


function getFocusMessage(score) {
  if (score >= 80) return "Excellent focus today. Keep it up!";
  if (score >= 60) return "Good focus. Try reducing distractions.";
  if (score >= 40) return "Focus needs improvement. Plan better tomorrow.";
  return "High distractions today. Consider stricter study habits.";
}

// ===============================
// RECOMMENDATIONS
// ===============================

function isEducationalQuery(query) {
  const educationalKeywords = [
    "learn",
    "tutorial",
    "course",
    "roadmap",
    "basics",
    "for beginners",
    "how to",
    "guide",
    "training",
    "programming",
    "coding",
    "development",
    "machine learning",
    "data science",
    "python",
    "java",
    "javascript",
    "ai",
    "ml",
    "dl",
    "sql",
    "cpp"
  ];

  const q = query.toLowerCase();

  return educationalKeywords.some(keyword => q.includes(keyword));
}


function normalizeTopic(query) {
  return query
    .toLowerCase()
    .replace(/learn|tutorial|course|basics|for beginners|near me|best|top/g, "")
    .trim();
}


function generateAIRecommendations(eduSearches) {
  if (!eduSearches.length) return [];

  const topics = eduSearches
  .filter(s => isEducationalQuery(s.query)) // 👈 KEY FIX
  .map(s => normalizeTopic(s.query))
  .filter(Boolean);


  const uniqueTopics = [...new Set(topics)].slice(0, 3);

  const recommendations = [];

    return uniqueTopics.map(topic => ({
    topic,
    items: [
      {
        title: `Complete ${topic} tutorial (YouTube)`,
        link: `https://www.youtube.com/results?search_query=${encodeURIComponent(
          topic + " full course"
        )}`
      },
      {
        title: `Practice ${topic} concepts`,
        link: `https://www.geeksforgeeks.org/${encodeURIComponent(topic)}/`
      },
      {
        title: `${topic} roadmap and resources`,
        link: `https://roadmap.sh/search?q=${encodeURIComponent(topic)}`
      }
    ]
  }));
}


function renderAIRecommendations(eduSearches) {
  const list = document.getElementById("recommendationsList");
  list.innerHTML = "";

  const recs = generateAIRecommendations(eduSearches);

  if (!recs.length) {
    list.innerHTML = "<li>No study data yet. Start learning!</li>";
    return;
  }

    recs.forEach(group => {
    const box = document.createElement("div");
    box.className = "recommendation-box";
    
    const title = document.createElement("h3");
    title.textContent = group.topic.toUpperCase();
    box.appendChild(title);

    const ul = document.createElement("ul");

    group.items.forEach(item => {
      const li = document.createElement("li");
      const a = document.createElement("a");

      a.href = item.link;
      a.textContent = item.title;
      a.target = "_blank";

      li.appendChild(a);
      ul.appendChild(li);
    });

    box.appendChild(ul);
    list.appendChild(box);
  });
}




// ===============================
// PIE CHART
// ===============================
let activityChart;

function renderPieChart(stats) {
  const canvas = document.getElementById("activityChart");
  if (!canvas) {
    console.error("❌ activityChart canvas not found");
    return;
  }

  if (activityChart) {
    activityChart.destroy();
  }

  activityChart = new Chart(canvas, {
    type: "pie",
    data: {
      labels: ["Educational", "Distractions", "Shorts"],
      datasets: [{
        data: [
          stats.educational,
          stats.distracting,
          stats.shorts
        ],
        backgroundColor: ["#4CAF50", "#F44336", "#FF9800"]
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: "bottom" }
      }
    }
  });
}

// ===============================
// LIVE DASHBOARD UPDATES
// ===============================
chrome.storage.onChanged.addListener((changes, area) => {
  if (area !== "local") return;

  if (changes.dailyStats) {
    console.log("🔄 dailyStats changed, updating dashboard");
    loadDashboard();
  }
});
