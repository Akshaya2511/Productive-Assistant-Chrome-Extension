document.addEventListener('DOMContentLoaded', () => {
  const quotes = [
    "The future depends on what you do today. - Mahatma Gandhi",
    "Don't watch the clock; do what it does. Keep going. - Sam Levenson",
    "Productivity is being able to do things that you were never able to do before. - Franz Kafka",
    "Start where you are. Use what you have. Do what you can. - Arthur Ashe",
    "The secret of getting ahead is getting started. - Mark Twain",
    "Your time is limited, don't waste it living someone else's life. - Steve Jobs",
    "Focus on being productive instead of busy. - Tim Ferriss",
    "The way to get started is to quit talking and begin doing. - Walt Disney",
    "It's not about having time, it's about making time. - Unknown",
    "The best way to predict the future is to create it. - Abraham Lincoln"
  ];

  const quoteEl = document.getElementById('quote');
  quoteEl.textContent = quotes[Math.floor(Math.random() * quotes.length)];

  const params = new URLSearchParams(window.location.search);
  const redirectType = params.get('redirect');

  const btn = document.getElementById('redirectBtn');

  btn.addEventListener('click', () => {
    if (redirectType === 'youtube') {
      window.location.href = 'https://www.youtube.com/';
    } else {
      window.location.href = 'https://www.google.com/';
    }
  });
});