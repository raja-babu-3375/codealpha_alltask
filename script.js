function createArtworkDataUri(title, c1, c2, c3) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 400" width="640" height="400">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="55%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
      </defs>
      <rect width="640" height="400" fill="url(#g)"/>
      <circle cx="460" cy="145" r="140" fill="#ffffff" opacity="0.1"/>
      <circle cx="190" cy="270" r="185" fill="#000000" opacity="0.18"/>
      <circle cx="320" cy="200" r="95" fill="none" stroke="#ffffff" stroke-width="2" opacity="0.28"/>
      <circle cx="320" cy="200" r="50" fill="none" stroke="#ffffff" stroke-width="1.5" opacity="0.22"/>
      <text x="34" y="356" fill="#ffffff" opacity="0.82" font-family="sans-serif" font-size="22" font-weight="700">${title}</text>
    </svg>
  `.trim();
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/**
 * Generates a real, self-contained 16-bit PCM WAV Blob URL with warm synthesized chords
 * and arpeggios so the HTML5 <audio> element plays real audio reliably offline.
 */
function synthesizeTrackWavUrl({ durationSec, tempoBpm, progression }) {
  const sampleRate = 22050;
  const totalSamples = Math.floor(sampleRate * durationSec);
  const buffer = new ArrayBuffer(44 + totalSamples * 2);
  const view = new DataView(buffer);

  function writeString(offset, str) {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  }

  // RIFF / WAVE header
  writeString(0, "RIFF");
  view.setUint32(4, 36 + totalSamples * 2, true);
  writeString(8, "WAVE");
  writeString(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeString(36, "data");
  view.setUint32(40, totalSamples * 2, true);

  const beatDuration = 60 / tempoBpm;
  const stepDuration = beatDuration / 2; // Eighth-note arpeggio steps

  for (let i = 0; i < totalSamples; i++) {
    const t = i / sampleRate;
    const stepIndex = Math.floor(t / stepDuration);
    const chord = progression[Math.floor(stepIndex / 4) % progression.length];
    const noteFreq = chord[stepIndex % chord.length];
    const bassFreq = chord[0] * 0.5;

    const localT = t % stepDuration;
    const attack = Math.min(1, localT / 0.035);
    const decay = Math.exp(-3.4 * localT);
    const env = attack * decay;

    // Warm harmonic blend for pad + plucked melody
    const melody =
      0.55 * Math.sin(2 * Math.PI * noteFreq * t) +
      0.16 * Math.sin(2 * Math.PI * noteFreq * 2 * t);
    const pad =
      0.24 * Math.sin(2 * Math.PI * chord[0] * t) +
      0.18 * Math.sin(2 * Math.PI * chord[1] * t) +
      0.18 * Math.sin(2 * Math.PI * bassFreq * t);

    // Master fade-in and fade-out
    const fadeIn = Math.min(1, t / 0.45);
    const fadeOut = Math.min(1, (durationSec - t) / 0.9);
    const sample = (melody * env + pad * 0.55) * 0.38 * fadeIn * fadeOut;

    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + i * 2, clamped * 0x7fff, true);
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  return URL.createObjectURL(blob);
}

const INITIAL_TRACKS = [
  {
    id: "midnight-lofi",
    title: "Midnight Lo-Fi",
    artist: "Pulse Synth Collective",
    durationSec: 20,
    tempoBpm: 84,
    progression: [
      [220.0, 261.63, 329.63, 392.0], // Am7
      [174.61, 220.0, 261.63, 329.63], // Fmaj7
      [196.0, 246.94, 293.66, 392.0], // G6
      [164.81, 196.0, 246.94, 329.63] // Em7
    ],
    art: createArtworkDataUri("Midnight Lo-Fi", "#161b33", "#474973", "#a69cac")
  },
  {
    id: "solar-drift",
    title: "Solar Drift",
    artist: "Kaito Waves",
    durationSec: 22,
    tempoBpm: 96,
    progression: [
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 440.0], // Am
      [174.61, 220.0, 261.63, 349.23], // F
      [196.0, 246.94, 293.66, 392.0] // G
    ],
    art: createArtworkDataUri("Solar Drift", "#3d1c2e", "#b84a39", "#f2a65a")
  },
  {
    id: "velvet-rain",
    title: "Velvet Rain",
    artist: "Nora & Echo",
    durationSec: 24,
    tempoBpm: 76,
    progression: [
      [196.0, 233.08, 293.66, 349.23], // Gm7
      [155.56, 196.0, 233.08, 293.66], // Ebmaj7
      [174.61, 220.0, 261.63, 349.23], // F
      [146.83, 174.61, 220.0, 293.66] // Dm7
    ],
    art: createArtworkDataUri("Velvet Rain", "#0f2027", "#203a43", "#2c5364")
  },
  {
    id: "neon-horizon",
    title: "Neon Horizon",
    artist: "Arlo Prism",
    durationSec: 18,
    tempoBpm: 108,
    progression: [
      [246.94, 293.66, 369.99, 440.0], // Bm7
      [196.0, 246.94, 293.66, 369.99], // Gmaj7
      [220.0, 277.18, 329.63, 440.0], // A
      [185.0, 220.0, 277.18, 369.99] // F#m7
    ],
    art: createArtworkDataUri("Neon Horizon", "#1f0d3b", "#6b1d78", "#2d9cdb")
  },
  {
    id: "glass-echoes",
    title: "Glass Echoes",
    artist: "Lumen Studio",
    durationSec: 21,
    tempoBpm: 88,
    progression: [
      [293.66, 349.23, 440.0, 523.25], // Dm7
      [233.08, 293.66, 349.23, 440.0], // Bbmaj7
      [261.63, 329.63, 392.0, 493.88], // Cmaj7
      [220.0, 261.63, 329.63, 392.0] // Am7
    ],
    art: createArtworkDataUri("Glass Echoes", "#0b2e26", "#16695a", "#4ecdc4")
  }
];

const state = {
  tracks: [],
  currentIndex: 0,
  isPlaying: false,
  isShuffle: false,
  isRepeat: false,
  isAutoplay: true,
  isSeeking: false,
  lastVolume: 0.8
};

const dom = {
  audio: document.getElementById("audioElement"),
  playerLayout: document.querySelector(".player-layout"),
  artworkFrame: document.getElementById("artworkFrame"),
  trackArt: document.getElementById("trackArt"),
  trackTitle: document.getElementById("trackTitle"),
  trackArtist: document.getElementById("trackArtist"),
  trackDurationBadge: document.getElementById("trackDurationBadge"),
  progressBar: document.getElementById("progressBar"),
  progressFill: document.getElementById("progressFill"),
  currentTimeEl: document.getElementById("currentTimeEl"),
  totalTimeEl: document.getElementById("totalTimeEl"),
  playPauseBtn: document.getElementById("playPauseBtn"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  shuffleBtn: document.getElementById("shuffleBtn"),
  repeatBtn: document.getElementById("repeatBtn"),
  muteBtn: document.getElementById("muteBtn"),
  volumeSlider: document.getElementById("volumeSlider"),
  volumeValue: document.getElementById("volumeValue"),
  autoplayToggle: document.getElementById("autoplayToggle"),
  playlistToggleBtn: document.getElementById("playlistToggleBtn"),
  playlistList: document.getElementById("playlistList"),
  playlistCount: document.getElementById("playlistCount"),
  localAudioInput: document.getElementById("localAudioInput")
};

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function buildInitialTracks() {
  state.tracks = INITIAL_TRACKS.map((track) => ({
    ...track,
    src: synthesizeTrackWavUrl(track)
  }));
}

function renderPlaylist() {
  dom.playlistList.innerHTML = "";
  const count = state.tracks.length;
  dom.playlistCount.textContent = `${count} ${count === 1 ? "track" : "tracks"}`;

  state.tracks.forEach((track, index) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `playlist-item${index === state.currentIndex ? " is-active" : ""}`;
    btn.innerHTML = `
      <img class="playlist-thumb" src="${track.art}" alt="" />
      <span class="playlist-meta">
        <span class="playlist-track-name">${track.title}</span>
        <span class="playlist-track-artist">${track.artist}</span>
      </span>
      <span class="playlist-track-dur">${formatTime(track.durationSec)}</span>
    `;
    btn.addEventListener("click", () => {
      loadTrack(index, true);
    });
    li.appendChild(btn);
    dom.playlistList.appendChild(li);
  });
}

function updatePlayUI(playing) {
  state.isPlaying = playing;
  dom.playPauseBtn.classList.toggle("is-playing", playing);
  dom.playPauseBtn.setAttribute("aria-label", playing ? "Pause" : "Play");
  dom.artworkFrame.classList.toggle("is-playing", playing);
}

function loadTrack(index, shouldPlay = false) {
  if (!state.tracks.length) return;
  const total = state.tracks.length;
  state.currentIndex = (index + total) % total;

  const track = state.tracks[state.currentIndex];
  dom.audio.src = track.src;
  dom.audio.load();

  dom.trackArt.src = track.art;
  dom.trackArt.alt = `${track.title} artwork`;
  dom.trackTitle.textContent = track.title;
  dom.trackArtist.textContent = track.artist;

  const durText = formatTime(track.durationSec);
  dom.totalTimeEl.textContent = durText;
  dom.trackDurationBadge.textContent = durText;
  dom.currentTimeEl.textContent = "0:00";
  dom.progressFill.style.width = "0%";
  dom.progressBar.setAttribute("aria-valuenow", "0");

  renderPlaylist();

  if (shouldPlay) {
    playAudio();
  } else {
    updatePlayUI(false);
  }
}

async function playAudio() {
  try {
    await dom.audio.play();
    updatePlayUI(true);
  } catch {
    updatePlayUI(false);
  }
}

function pauseAudio() {
  dom.audio.pause();
  updatePlayUI(false);
}

function togglePlayPause() {
  if (dom.audio.paused) {
    playAudio();
  } else {
    pauseAudio();
  }
}

function playNext(fromAutoplay = false) {
  if (fromAutoplay && state.isRepeat) {
    dom.audio.currentTime = 0;
    playAudio();
    return;
  }

  if (state.isShuffle && state.tracks.length > 1) {
    let nextIndex = state.currentIndex;
    while (nextIndex === state.currentIndex) {
      nextIndex = Math.floor(Math.random() * state.tracks.length);
    }
    loadTrack(nextIndex, state.isPlaying || fromAutoplay);
    return;
  }

  loadTrack(state.currentIndex + 1, state.isPlaying || fromAutoplay);
}

function playPrev() {
  if (dom.audio.currentTime > 3) {
    dom.audio.currentTime = 0;
    return;
  }
  loadTrack(state.currentIndex - 1, state.isPlaying);
}

function updateProgressUI() {
  if (state.isSeeking) return;
  const duration = dom.audio.duration || state.tracks[state.currentIndex]?.durationSec || 0;
  const current = dom.audio.currentTime || 0;
  const percent = duration > 0 ? Math.min(100, (current / duration) * 100) : 0;

  dom.progressFill.style.width = `${percent}%`;
  dom.progressBar.setAttribute("aria-valuenow", String(Math.round(percent)));
  dom.currentTimeEl.textContent = formatTime(current);
  if (Number.isFinite(dom.audio.duration) && dom.audio.duration > 0) {
    const durStr = formatTime(dom.audio.duration);
    dom.totalTimeEl.textContent = durStr;
    dom.trackDurationBadge.textContent = durStr;
  }
}

function seekToClientX(clientX) {
  const rect = dom.progressBar.getBoundingClientRect();
  const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const duration = dom.audio.duration || state.tracks[state.currentIndex]?.durationSec || 0;
  if (duration > 0) {
    dom.audio.currentTime = ratio * duration;
    dom.progressFill.style.width = `${ratio * 100}%`;
    dom.currentTimeEl.textContent = formatTime(dom.audio.currentTime);
  }
}

function setVolume(vol01) {
  const clamped = Math.max(0, Math.min(1, vol01));
  dom.audio.volume = clamped;
  dom.audio.muted = clamped === 0;
  if (clamped > 0) state.lastVolume = clamped;

  const pct = Math.round(clamped * 100);
  dom.volumeSlider.value = String(pct);
  dom.volumeValue.textContent = `${pct}%`;
  dom.muteBtn.classList.toggle("is-muted", clamped === 0);
}

function toggleMute() {
  if (dom.audio.muted || dom.audio.volume === 0) {
    setVolume(state.lastVolume || 0.8);
  } else {
    setVolume(0);
  }
}

function handleLocalFiles(files) {
  const added = Array.from(files).filter((f) => f.type.startsWith("audio/"));
  if (!added.length) return;

  const startIndex = state.tracks.length;
  added.forEach((file) => {
    const cleanTitle = file.name.replace(/\.[^.]+$/, "");
    const objectUrl = URL.createObjectURL(file);
    const trackObj = {
      id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      title: cleanTitle,
      artist: "Local Audio File",
      durationSec: 0,
      src: objectUrl,
      art: createArtworkDataUri(cleanTitle, "#1b2838", "#2d5a7b", "#54a0ff")
    };

    // Probe real metadata duration for playlist display
    const probe = new Audio(objectUrl);
    probe.addEventListener("loadedmetadata", () => {
      if (Number.isFinite(probe.duration)) {
        trackObj.durationSec = probe.duration;
        renderPlaylist();
      }
    });

    state.tracks.push(trackObj);
  });

  renderPlaylist();
  loadTrack(startIndex, true);
}

function bindEvents() {
  dom.playPauseBtn.addEventListener("click", togglePlayPause);
  dom.nextBtn.addEventListener("click", () => playNext(false));
  dom.prevBtn.addEventListener("click", playPrev);

  dom.shuffleBtn.addEventListener("click", () => {
    state.isShuffle = !state.isShuffle;
    dom.shuffleBtn.setAttribute("aria-pressed", String(state.isShuffle));
  });

  dom.repeatBtn.addEventListener("click", () => {
    state.isRepeat = !state.isRepeat;
    dom.repeatBtn.setAttribute("aria-pressed", String(state.isRepeat));
  });

  dom.autoplayToggle.addEventListener("change", (event) => {
    state.isAutoplay = event.target.checked;
  });

  dom.playlistToggleBtn.addEventListener("click", () => {
    const hidden = dom.playerLayout.classList.toggle("is-playlist-hidden");
    dom.playlistToggleBtn.setAttribute("aria-expanded", String(!hidden));
  });

  // Progress seeking (mouse & pointer)
  dom.progressBar.addEventListener("pointerdown", (event) => {
    state.isSeeking = true;
    dom.progressBar.setPointerCapture(event.pointerId);
    seekToClientX(event.clientX);
  });

  dom.progressBar.addEventListener("pointermove", (event) => {
    if (state.isSeeking) {
      seekToClientX(event.clientX);
    }
  });

  dom.progressBar.addEventListener("pointerup", () => {
    state.isSeeking = false;
  });

  dom.progressBar.addEventListener("pointercancel", () => {
    state.isSeeking = false;
  });

  dom.progressBar.addEventListener("keydown", (event) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      dom.audio.currentTime = Math.min(dom.audio.duration || 0, dom.audio.currentTime + 5);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      dom.audio.currentTime = Math.max(0, dom.audio.currentTime - 5);
    }
  });

  // Volume events
  dom.volumeSlider.addEventListener("input", (event) => {
    setVolume(Number(event.target.value) / 100);
  });
  dom.muteBtn.addEventListener("click", toggleMute);

  // Audio events
  dom.audio.addEventListener("loadedmetadata", () => {
    const idx = state.currentIndex;
    if (Number.isFinite(dom.audio.duration) && dom.audio.duration > 0) {
      state.tracks[idx].durationSec = dom.audio.duration;
      updateProgressUI();
      renderPlaylist();
    }
  });

  dom.audio.addEventListener("timeupdate", updateProgressUI);

  dom.audio.addEventListener("ended", () => {
    if (state.isRepeat || state.isAutoplay) {
      playNext(true);
    } else {
      updatePlayUI(false);
    }
  });

  dom.localAudioInput.addEventListener("change", (event) => {
    if (event.target.files?.length) {
      handleLocalFiles(event.target.files);
      event.target.value = "";
    }
  });

  // Global keyboard shortcuts
  document.addEventListener("keydown", (event) => {
    const tag = event.target?.tagName;
    if (tag === "INPUT" && event.target.type !== "range") return;

    if (event.code === "Space" && tag !== "BUTTON") {
      event.preventDefault();
      togglePlayPause();
    } else if (event.key.toLowerCase() === "m") {
      event.preventDefault();
      toggleMute();
    } else if (event.key === "ArrowRight" && event.target !== dom.progressBar) {
      event.preventDefault();
      dom.audio.currentTime = Math.min(dom.audio.duration || 0, dom.audio.currentTime + 5);
    } else if (event.key === "ArrowLeft" && event.target !== dom.progressBar) {
      event.preventDefault();
      dom.audio.currentTime = Math.max(0, dom.audio.currentTime - 5);
    }
  });
}

function init() {
  buildInitialTracks();
  setVolume(0.8);
  loadTrack(0, false);
  bindEvents();
}

init();
