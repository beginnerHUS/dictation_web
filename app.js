const starterSentences = [
  "The morning was cool and quiet.",
  "We walked along the shore.",
  "Small waves rolled onto the sand.",
  "I found a shell near the pier.",
];

const state = {
  sentences: [...starterSentences],
  current: 0,
  completed: new Set(),
  revealed: false,
  previewUrl: null,
};

const $ = (selector) => document.querySelector(selector);
const ui = {
  youtubeUrl: $("#youtube-url"),
  videoFile: $("#video-file"),
  fileName: $("#file-name"),
  videoPreview: $("#video-preview"),
  transcript: $("#transcript"),
  sourceError: $("#source-error"),
  lessonTitle: $("#lesson-title"),
  lessonMeta: $("#lesson-meta"),
  sentenceCount: $("#sentence-count"),
  progressCount: $("#progress-count"),
  progressFill: $("#progress-fill"),
  answer: $("#answer"),
  wordFeedback: $("#word-feedback"),
  revealedAnswer: $("#revealed-answer"),
  hintToggle: $("#hint-toggle"),
  hintText: $("#hint-text"),
  sentenceList: $("#sentence-list"),
  listCount: $("#list-count"),
  listFooter: $("#list-footer"),
  previous: $("#previous-sentence"),
  next: $("#next-sentence"),
  showAnswer: $("#show-answer"),
  checkAnswer: $("#check-answer"),
  replay: $("#replay-audio"),
  speechRate: $("#speech-rate"),
  speechLanguage: $("#speech-language"),
  audioCaption: $("#audio-caption"),
};

function sentenceCase(text) {
  const trimmed = text.trim();
  if (!trimmed) return "";
  return /[.!?…][”’"')\]]*$/.test(trimmed) ? trimmed : `${trimmed}.`;
}

function splitSentences(text) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (!cleaned) return [];

  if ("Segmenter" in Intl) {
    return [...new Intl.Segmenter($("#speech-language").value.split("-")[0], { granularity: "sentence" }).segment(cleaned)]
      .map((part) => sentenceCase(part.segment))
      .filter(Boolean);
  }

  return cleaned
    .split(/(?<=[.!?…])\s+(?=["“‘([{\p{L}\p{N}])/u)
    .map(sentenceCase)
    .filter(Boolean);
}

function words(text) {
  return text.match(/[\p{L}\p{N}]+(?:['’][\p{L}\p{N}]+)*/gu) || [];
}

function normalizedWord(word) {
  return word.toLocaleLowerCase().replace(/[’]/g, "'");
}

function setSourceError(message = "") {
  ui.sourceError.textContent = message;
  ui.sourceError.classList.toggle("is-hidden", !message);
}

function showVideoPreview(markup) {
  ui.videoPreview.innerHTML = markup;
  ui.videoPreview.classList.toggle("is-hidden", !markup);
}

function getYouTubeId(value) {
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^www\./, "");
    if (host === "youtu.be") return url.pathname.split("/").filter(Boolean)[0] || null;
    if (host.endsWith("youtube.com")) {
      if (url.pathname === "/watch") return url.searchParams.get("v");
      const parts = url.pathname.split("/").filter(Boolean);
      if (["embed", "shorts", "live"].includes(parts[0])) return parts[1] || null;
    }
  } catch {
    return null;
  }
  return null;
}

function clearFeedback() {
  ui.answer.value = "";
  ui.wordFeedback.replaceChildren();
  ui.wordFeedback.classList.add("is-hidden");
  ui.revealedAnswer.classList.add("is-hidden");
  ui.revealedAnswer.replaceChildren();
  state.revealed = false;
}

function updateHint() {
  const enabled = ui.hintToggle.checked;
  ui.hintText.textContent = enabled
    ? `Gợi ý: ${words(state.sentences[state.current])[0]?.slice(0, 1) || ""}… (chữ cái đầu câu)`
    : "Gợi ý đang tắt.";
}

function renderSentenceList() {
  ui.sentenceList.replaceChildren();
  state.sentences.forEach((sentence, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "sentence-item";
    button.classList.toggle("is-current", index === state.current);
    button.classList.toggle("is-complete", state.completed.has(index));
    button.setAttribute("aria-current", index === state.current ? "step" : "false");

    const number = document.createElement("span");
    number.className = "item-index";
    number.textContent = state.completed.has(index) ? "✓" : String(index + 1).padStart(2, "0");
    const label = document.createElement("span");
    label.className = "item-text";
    label.textContent = sentence;
    button.append(number, label);
    button.addEventListener("click", () => goToSentence(index));
    item.append(button);
    ui.sentenceList.append(item);
  });

  const doneCount = state.completed.size;
  ui.listFooter.textContent = doneCount
    ? `Đã hoàn thành ${doneCount} / ${state.sentences.length} câu.`
    : "Bắt đầu luyện để theo dõi tiến độ.";
}

function render() {
  const total = state.sentences.length;
  const currentSentence = state.sentences[state.current] || "";
  ui.sentenceCount.textContent = `CÂU ${String(state.current + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  ui.progressCount.textContent = `${state.current + 1} / ${total} câu`;
  ui.progressFill.style.width = `${((state.current + 1) / total) * 100}%`;
  ui.listCount.textContent = String(total).padStart(2, "0");
  ui.previous.disabled = state.current === 0;
  ui.next.disabled = state.current === total - 1;
  ui.showAnswer.textContent = state.revealed ? "Ẩn đáp án" : "Hiện đáp án";
  updateHint();
  renderSentenceList();
  if (state.revealed) revealAnswer();
  if (currentSentence) ui.answer.setAttribute("aria-label", `Câu trả lời cho câu ${state.current + 1}`);
}

function goToSentence(index) {
  if (index < 0 || index >= state.sentences.length) return;
  state.current = index;
  clearFeedback();
  render();
}

function revealAnswer() {
  state.revealed = true;
  const label = document.createElement("strong");
  label.textContent = "Đáp án câu này";
  const answer = document.createElement("span");
  answer.textContent = state.sentences[state.current];
  ui.revealedAnswer.replaceChildren(label, answer);
  ui.revealedAnswer.classList.remove("is-hidden");
  ui.showAnswer.textContent = "Ẩn đáp án";
}

function alignWords(target, typed) {
  const rows = target.length + 1;
  const cols = typed.length + 1;
  const dp = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let i = 0; i < rows; i++) dp[i][0] = i;
  for (let j = 0; j < cols; j++) dp[0][j] = j;

  for (let i = 1; i < rows; i++) {
    for (let j = 1; j < cols; j++) {
      const cost = normalizedWord(target[i - 1]) === normalizedWord(typed[j - 1]) ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }

  const result = [];
  let i = target.length;
  let j = typed.length;
  while (i || j) {
    if (i && j && normalizedWord(target[i - 1]) === normalizedWord(typed[j - 1]) && dp[i][j] === dp[i - 1][j - 1]) {
      result.push({ text: typed[j - 1], correct: true }); i--; j--;
    } else if (i && j && dp[i][j] === dp[i - 1][j - 1] + 1) {
      result.push({ text: typed[j - 1], correct: false }); i--; j--;
    } else if (j && dp[i][j] === dp[i][j - 1] + 1) {
      result.push({ text: typed[j - 1], correct: false }); j--;
    } else {
      result.push({ text: `${target[i - 1]} (thiếu)`, correct: false, missing: true }); i--;
    }
  }
  return result.reverse();
}

function checkAnswer() {
  const target = words(state.sentences[state.current]);
  const typed = words(ui.answer.value);
  const aligned = alignWords(target, typed);
  ui.wordFeedback.replaceChildren();
  aligned.forEach((word) => {
    const token = document.createElement("span");
    token.className = `word-token ${word.correct ? "correct" : "wrong"}`;
    token.textContent = word.text;
    ui.wordFeedback.append(token);
  });
  ui.wordFeedback.classList.remove("is-hidden");
  const complete = target.length === typed.length && target.every((word, index) => normalizedWord(word) === normalizedWord(typed[index]));
  if (complete) state.completed.add(state.current);
  else state.completed.delete(state.current);
  renderSentenceList();
}

function createLesson() {
  setSourceError();
  const sentences = splitSentences(ui.transcript.value);
  if (!sentences.length) {
    setSourceError("Hãy dán bản chép lời có ít nhất một câu để tạo bài luyện.");
    ui.transcript.focus();
    return;
  }
  state.sentences = sentences;
  state.current = 0;
  state.completed.clear();
  clearFeedback();
  const sourceName = ui.videoFile.files[0]?.name || (ui.youtubeUrl.value.trim() ? "Video YouTube" : "Bản chép lời đã dán");
  ui.lessonTitle.textContent = sourceName.replace(/\.[^.]+$/, "") || "Bài luyện mới";
  ui.lessonMeta.textContent = `${sourceName} · ${sentences.length} câu · Tách từ bản chép lời`;
  render();
  document.querySelector("#practice").scrollIntoView({ behavior: "smooth", block: "start" });
}

function replaySentence() {
  if (!("speechSynthesis" in window)) {
    ui.audioCaption.textContent = "Trình duyệt chưa hỗ trợ phát giọng đọc.";
    return;
  }
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(state.sentences[state.current]);
  utterance.lang = ui.speechLanguage.value;
  utterance.rate = Number(ui.speechRate.value);
  utterance.onstart = () => { ui.audioCaption.textContent = "Đang đọc câu bằng giọng trình duyệt…"; };
  utterance.onend = () => { ui.audioCaption.textContent = "Có thể phát lại câu bất cứ lúc nào."; };
  utterance.onerror = () => { ui.audioCaption.textContent = "Không phát được giọng đọc trên thiết bị này."; };
  window.speechSynthesis.speak(utterance);
}

function renderWaveform() {
  const wave = document.querySelector(".waveform");
  wave.replaceChildren();
  for (let i = 0; i < 46; i++) {
    const bar = document.createElement("span");
    const height = 10 + ((i * 17 + i * i * 3) % 29);
    bar.style.height = `${height}px`;
    if (i < 18) bar.classList.add("is-played");
    wave.append(bar);
  }
}

document.querySelectorAll(".source-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".source-tab").forEach((item) => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".source-panel").forEach((panel) => {
      const active = panel.dataset.panel === tab.dataset.tab;
      panel.classList.toggle("is-hidden", !active);
      panel.setAttribute("aria-hidden", String(!active));
    });
  });
});

$("#preview-youtube").addEventListener("click", () => {
  setSourceError();
  const id = getYouTubeId(ui.youtubeUrl.value.trim());
  if (!id) {
    setSourceError("Link YouTube chưa đúng. Hãy dùng dạng youtube.com/watch hoặc youtu.be.");
    ui.youtubeUrl.focus();
    return;
  }
  if (window.location.protocol === "file:") {
    const note = document.createElement("div");
    note.className = "youtube-local-note";
    const message = document.createElement("p");
    message.textContent = "Bạn đang mở index.html trực tiếp từ máy tính. Cách này không gửi địa chỉ trang cho YouTube nên trình phát nhúng báo lỗi 153. Hãy mở ứng dụng qua localhost hoặc GitHub Pages.";
    const link = document.createElement("a");
    link.href = `https://www.youtube.com/watch?v=${encodeURIComponent(id)}`;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Mở video trên YouTube ↗";
    note.append(message, link);
    ui.videoPreview.replaceChildren(note);
    ui.videoPreview.classList.remove("is-hidden");
    return;
  }
  showVideoPreview(`<iframe src="https://www.youtube.com/embed/${encodeURIComponent(id)}" title="Video YouTube xem trước" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`);
});

ui.videoFile.addEventListener("change", () => {
  const file = ui.videoFile.files?.[0];
  if (!file) return;
  if (state.previewUrl) URL.revokeObjectURL(state.previewUrl);
  state.previewUrl = URL.createObjectURL(file);
  ui.fileName.textContent = file.name;
  const video = document.createElement("video");
  video.controls = true;
  video.preload = "metadata";
  video.src = state.previewUrl;
  showVideoPreview("");
  ui.videoPreview.replaceChildren(video);
  ui.videoPreview.classList.remove("is-hidden");
});

$("#create-lesson").addEventListener("click", createLesson);
ui.hintToggle.addEventListener("change", updateHint);
ui.previous.addEventListener("click", () => goToSentence(state.current - 1));
ui.next.addEventListener("click", () => goToSentence(state.current + 1));
ui.checkAnswer.addEventListener("click", checkAnswer);
ui.showAnswer.addEventListener("click", () => {
  if (state.revealed) {
    state.revealed = false;
    ui.revealedAnswer.classList.add("is-hidden");
    ui.showAnswer.textContent = "Hiện đáp án";
  } else {
    revealAnswer();
  }
});
ui.replay.addEventListener("click", replaySentence);
ui.answer.addEventListener("keydown", (event) => {
  if (event.key === "Enter") checkAnswer();
  if (event.altKey && event.key === "ArrowRight") goToSentence(state.current + 1);
  if (event.altKey && event.key === "ArrowLeft") goToSentence(state.current - 1);
});

renderWaveform();
render();
