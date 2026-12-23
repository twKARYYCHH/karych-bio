const tracks = [
  {
    title: "Мой дом",
    artist: "Лирида",
    src: "song1.m4a",
    cover: "cover1.jpg",
    lyrics: [
      { time: 0, text: "Включи трек, чтобы слушать" },
      { time: 12, text: "Тёплый свет в окне" },
      { time: 28, text: "Мой дом там, где ты" }
    ]
  },
  {
    title: "К.У.К.Л.А",
    artist: "КУКЛА",
    src: "song2.m4a",
    cover: "cover2.jpg",
    lyrics: [
      { time: 0, text: "Трек 2 — нажми play" }
    ]
  },
  {
    title: "ВСЕ БЫЛО ТАК ПРОСТО",
    artist: "АНТОХА МС",
    src: "song3.m4a",
    cover: "cover3.jpg",
    lyrics: [
      { time: 0, text: "Трек 3 — нажми play" }
    ]
  }
];

const audio = document.getElementById("audio");
const playBtn = document.getElementById("play-btn");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const progress = document.getElementById("progress");
const currentTimeEl = document.getElementById("current-time");
const durationEl = document.getElementById("duration");
const volumeSlider = document.getElementById("volume");
const volumeValue = document.getElementById("volume-value");
const coverEl = document.getElementById("cover");
const titleEl = document.getElementById("track-title");
const artistEl = document.getElementById("track-artist");
const lyricsEl = document.getElementById("lyrics");

let currentIndex = 0;

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function renderLyrics(lines, activeIndex = 0) {
  if (!lyricsEl) return;
  lyricsEl.innerHTML = lines
    .map((line, idx) => {
      const cls = idx === activeIndex ? "active" : "dim";
      return `<p class="${cls}">${line.text}</p>`;
    })
    .join("");
}

function loadTrack(index, autoplay = false) {
  currentIndex = (index + tracks.length) % tracks.length;
  const track = tracks[currentIndex];

  titleEl.textContent = track.title;
  artistEl.textContent = track.artist;
  coverEl.src = track.cover;
  audio.src = track.src;
  progress.value = 0;
  currentTimeEl.textContent = "0:00";
  renderLyrics(track.lyrics, 0);

  if (autoplay) {
    audio.play().catch((err) => console.error(err));
  }
}

playBtn?.addEventListener("click", () => {
  if (audio.paused) {
    audio.play().catch((err) => console.error(err));
  } else {
    audio.pause();
  }
});

audio.addEventListener("play", () => {
  playBtn.textContent = "⏸";
});

audio.addEventListener("pause", () => {
  playBtn.textContent = "▶";
});

prevBtn?.addEventListener("click", () => {
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
  } else {
    loadTrack(currentIndex - 1, !audio.paused);
  }
});

nextBtn?.addEventListener("click", () => {
  loadTrack(currentIndex + 1, !audio.paused);
});

audio.addEventListener("loadedmetadata", () => {
  durationEl.textContent = formatTime(audio.duration);
});

audio.addEventListener("timeupdate", () => {
  if (!Number.isFinite(audio.duration) || audio.duration === 0) return;
  const pct = (audio.currentTime / audio.duration) * 100;
  progress.value = pct;
  currentTimeEl.textContent = formatTime(audio.currentTime);

  const lines = tracks[currentIndex].lyrics;
  let activeIdx = 0;
  for (let i = 0; i < lines.length; i++) {
    if (audio.currentTime >= lines[i].time) activeIdx = i;
  }
  renderLyrics(lines, activeIdx);
});

progress?.addEventListener("input", () => {
  if (!Number.isFinite(audio.duration) || audio.duration === 0) return;
  audio.currentTime = (progress.value / 100) * audio.duration;
});

function applyVolume(val) {
  const clamped = Math.max(0, Math.min(100, Number(val)));
  audio.volume = clamped / 100;
  if (volumeValue) volumeValue.textContent = `${clamped}%`;
}

volumeSlider?.addEventListener("input", () => {
  applyVolume(volumeSlider.value);
});

applyVolume(volumeSlider ? volumeSlider.value : 80);
loadTrack(0, false);