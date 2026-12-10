const WORDS = [
  { word: "BREEZE", clue: "A gentle, pleasant wind." },
  { word: "LANTERN", clue: "A portable lamp with a protective case." },
  { word: "VOYAGE", clue: "A long journey, especially by sea or space." },
  { word: "WHISPER", clue: "To speak very softly using one's breath." },
  { word: "MEADOW", clue: "An open field of grass and wildflowers." },
  { word: "COMPASS", clue: "An instrument that shows magnetic north." },
  { word: "ECLIPSE", clue: "When one celestial body blocks the light of another." },
  { word: "HARMONY", clue: "Agreement, balance, or pleasing combination of sounds." },
  { word: "HORIZON", clue: "The line where the earth and sky seem to meet." },
  { word: "PUZZLE", clue: "A game or problem that tests ingenuity." }
];

let currentIndex = 0;
let score = 0;
let streak = 0;
let tiles = []; // { id, char, used, locked }
let slots = []; // tileId or null
let roundFinished = false;

const elScore = document.getElementById("score");
const elStreak = document.getElementById("streak");
const elWordIndex = document.getElementById("word-index");
const elHintText = document.getElementById("hint-text");
const elAnswerSlots = document.getElementById("answer-slots");
const elFloatingLetters = document.getElementById("floating-letters");
const elFeedback = document.getElementById("feedback");

const btnClear = document.getElementById("btn-clear");
const btnShuffle = document.getElementById("btn-shuffle");
const btnHint = document.getElementById("btn-hint");
const btnCheck = document.getElementById("btn-check");
const btnNext = document.getElementById("btn-next");

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function setFeedback(message, type = "") {
  elFeedback.textContent = message;
  elFeedback.className = `feedback ${type}`.trim();
}

function updateStats() {
  elScore.textContent = String(score);
  elStreak.textContent = String(streak);
  elWordIndex.textContent = `${Math.min(currentIndex + 1, WORDS.length)}/${WORDS.length}`;
}

function loadWord(index) {
  roundFinished = false;
  const item = WORDS[index];
  elHintText.textContent = item.clue;
  setFeedback("");

  const chars = item.word.split("");
  let scrambled = shuffleArray(chars);
  if (scrambled.join("") === item.word && chars.length > 1) {
    scrambled = [...scrambled.slice(1), scrambled[0]];
  }

  tiles = scrambled.map((char, idx) => ({
    id: idx,
    char,
    used: false,
    locked: false
  }));
  slots = Array(chars.length).fill(null);

  btnCheck.disabled = false;
  btnClear.disabled = false;
  btnShuffle.disabled = false;
  btnHint.disabled = false;
  btnNext.classList.add("hidden");

  updateStats();
  render();
}

function renderSlots() {
  const targetWord = WORDS[currentIndex].word;
  elAnswerSlots.innerHTML = "";

  slots.forEach((tileId, pos) => {
    const slotEl = document.createElement("button");
    slotEl.type = "button";
    slotEl.className = "slot";
    slotEl.setAttribute("aria-label", `Slot ${pos + 1}`);

    const tile = tileId !== null ? tiles.find((t) => t.id === tileId) : null;
    if (tile) {
      slotEl.textContent = tile.char;
      slotEl.classList.add("filled");
      if (tile.locked) {
        slotEl.classList.add("locked");
      }
      if (roundFinished && tile.char === targetWord[pos]) {
        slotEl.classList.add("correct");
      }
    }

    slotEl.addEventListener("click", () => {
      if (roundFinished || tileId === null) return;
      const t = tiles.find((item) => item.id === tileId);
      if (!t || t.locked) return;
      t.used = false;
      slots[pos] = null;
      setFeedback("");
      render();
    });

    elAnswerSlots.appendChild(slotEl);
  });
}

function renderTiles() {
  elFloatingLetters.innerHTML = "";

  tiles.forEach((tile, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tile";
    btn.textContent = tile.char;
    btn.disabled = tile.used || roundFinished;
    btn.style.animationDelay = `${(idx * 0.28) % 2.4}s`;
    btn.setAttribute("aria-label", `Letter ${tile.char}`);

    btn.addEventListener("click", () => {
      if (tile.used || roundFinished) return;
      const emptyIdx = slots.findIndex((s) => s === null);
      if (emptyIdx === -1) return;
      tile.used = true;
      slots[emptyIdx] = tile.id;
      setFeedback("");
      render();
    });

    elFloatingLetters.appendChild(btn);
  });
}

function render() {
  renderSlots();
  renderTiles();
}

function clearSlots() {
  if (roundFinished) return;
  slots.forEach((tileId, idx) => {
    if (tileId === null) return;
    const tile = tiles.find((t) => t.id === tileId);
    if (tile && !tile.locked) {
      tile.used = false;
      slots[idx] = null;
    }
  });
  setFeedback("");
  render();
}

function reshuffleTiles() {
  if (roundFinished) return;
  const available = tiles.filter((t) => !t.used);
  if (available.length <= 1) return;

  const currentOrder = tiles.map((t) => t.id);
  let nextTiles = shuffleArray(tiles);
  if (nextTiles.map((t) => t.id).join(",") === currentOrder.join(",")) {
    nextTiles = [...nextTiles.slice(1), nextTiles[0]];
  }
  tiles = nextTiles;
  setFeedback("Letters reshuffled.", "info");
  render();
}

function revealOneLetter() {
  if (roundFinished) return;
  const targetWord = WORDS[currentIndex].word;

  const emptyPositions = [];
  for (let i = 0; i < targetWord.length; i++) {
    if (slots[i] === null) emptyPositions.push(i);
  }
  if (emptyPositions.length === 0) {
    setFeedback("All slots are already filled. Clear a letter first if needed.", "info");
    return;
  }

  const targetPos = emptyPositions[0];
  const neededChar = targetWord[targetPos];

  // Find an unused tile with neededChar; if none unused, pull one from another unlocked slot
  let candidate = tiles.find((t) => !t.used && t.char === neededChar);
  if (!candidate) {
    const otherSlotIdx = slots.findIndex((tileId, idx) => {
      if (tileId === null || idx === targetPos) return false;
      const t = tiles.find((item) => item.id === tileId);
      return t && !t.locked && t.char === neededChar;
    });
    if (otherSlotIdx !== -1) {
      const movedId = slots[otherSlotIdx];
      slots[otherSlotIdx] = null;
      candidate = tiles.find((t) => t.id === movedId);
    }
  }

  if (!candidate) return;

  candidate.used = true;
  candidate.locked = true;
  slots[targetPos] = candidate.id;
  score = Math.max(0, score - 2);
  updateStats();
  setFeedback(`Revealed "${neededChar}" at position ${targetPos + 1} (-2 pts).`, "info");
  render();
}

function checkWord() {
  if (roundFinished) return;
  if (slots.some((s) => s === null)) {
    setFeedback("Fill all letter slots before checking.", "error");
    return;
  }

  const guess = slots
    .map((id) => tiles.find((t) => t.id === id)?.char || "")
    .join("");
  const target = WORDS[currentIndex].word;

  if (guess === target) {
    roundFinished = true;
    streak += 1;
    score += 10 + streak * 2;
    updateStats();
    render();
    setFeedback(`Correct! The word is ${target}.`, "success");
    btnCheck.disabled = true;
    btnClear.disabled = true;
    btnShuffle.disabled = true;
    btnHint.disabled = true;

    if (currentIndex < WORDS.length - 1) {
      btnNext.textContent = "Next Word";
      btnNext.classList.remove("hidden");
    } else {
      setFeedback(`Game complete! Final score: ${score}.`, "success");
      btnNext.textContent = "Play Again";
      btnNext.classList.remove("hidden");
    }
  } else {
    streak = 0;
    updateStats();
    const slotEls = elAnswerSlots.querySelectorAll(".slot");
    slotEls.forEach((el) => {
      el.classList.add("wrong");
      setTimeout(() => el.classList.remove("wrong"), 450);
    });
    setFeedback("Not quite right. Tap a letter to move it back or try reshuffling.", "error");
  }
}

function handleNext() {
  if (currentIndex < WORDS.length - 1) {
    currentIndex += 1;
    loadWord(currentIndex);
  } else {
    currentIndex = 0;
    score = 0;
    streak = 0;
    loadWord(0);
  }
}

btnClear.addEventListener("click", clearSlots);
btnShuffle.addEventListener("click", reshuffleTiles);
btnHint.addEventListener("click", revealOneLetter);
btnCheck.addEventListener("click", checkWord);
btnNext.addEventListener("click", handleNext);

document.addEventListener("keydown", (e) => {
  if (roundFinished) {
    if (e.key === "Enter" && !btnNext.classList.contains("hidden")) {
      handleNext();
    }
    return;
  }

  const key = e.key.toUpperCase();
  if (/^[A-Z]$/.test(key)) {
    const matchingTile = tiles.find((t) => !t.used && t.char === key);
    const emptyIdx = slots.findIndex((s) => s === null);
    if (matchingTile && emptyIdx !== -1) {
      matchingTile.used = true;
      slots[emptyIdx] = matchingTile.id;
      setFeedback("");
      render();
    }
  } else if (e.key === "Backspace") {
    for (let i = slots.length - 1; i >= 0; i--) {
      const tileId = slots[i];
      if (tileId !== null) {
        const t = tiles.find((item) => item.id === tileId);
        if (t && !t.locked) {
          t.used = false;
          slots[i] = null;
          setFeedback("");
          render();
          break;
        }
      }
    }
  } else if (e.key === "Enter") {
    checkWord();
  }
});

loadWord(0);
