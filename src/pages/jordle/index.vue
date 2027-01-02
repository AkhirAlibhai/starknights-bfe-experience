<route lang="json">
{
  "meta": {
    "layout": "unlocked",
    "blur": false
  }
}
</route>

<script setup lang="ts">
// biome-ignore-all lint/style/useVueMultiWordComponentNames: This file name is the public /jordle route.
import { computed, onMounted, onUnmounted, ref } from "vue";
import wordListRaw from "@/data/wordnik-words.txt?raw";

defineOptions({ name: "JordlePage" });

const validWords = new Set(wordListRaw.trim().split(/\s+/));
const answers = [...validWords];
const keyboardRows = ["QWERTYUIOP", "ASDFGHJKL", "ZXCVBNM"];
const wordLength = 5;
const maxGuesses = 6;
const millisecondsPerDay = 86_400_000;
const epochDay = Math.floor(Date.UTC(2025, 0, 1) / millisecondsPerDay);
type TileState = "absent" | "present" | "correct";

const now = new Date();
const today = now.toISOString().slice(0, 10);
const todayDay = Math.floor(
  Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) /
  millisecondsPerDay,
);
const answer = answers[(todayDay - epochDay) % answers.length];
const displayedAnswer = `j${answer.slice(1)}`;
const targetLetters = [...displayedAnswer];
validWords.add(displayedAnswer);
const storageKey = `jordle:${today}`;

function loadSavedGuesses(): string[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    if (!Array.isArray(saved)) return [];

    return saved.filter(
      (guess): guess is string =>
        typeof guess === "string" &&
        guess.length === wordLength &&
        validWords.has(guess),
    );
  } catch {
    return [];
  }
}

function saveGuesses(savedGuesses: string[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(savedGuesses));
  } catch {
    // The current round can continue if storage is unavailable.
  }
}

const guesses = ref<string[]>(loadSavedGuesses().slice(0, maxGuesses));
const currentGuess = ref("");
const notice = ref("");
const won = computed(() => guesses.value.includes(displayedAnswer));
const finished = computed(
  () => won.value || guesses.value.length >= maxGuesses,
);

function evaluateGuess(guess: string) {
  const result: TileState[] = Array(wordLength).fill("absent");
  const remaining: Record<string, number> = {};

  for (let index = 0; index < wordLength; index += 1) {
    const targetLetter = targetLetters[index];
    if (guess[index] === targetLetter) result[index] = "correct";
    else remaining[targetLetter] = (remaining[targetLetter] ?? 0) + 1;
  }

  // The original first letter counts once as a yellow match anywhere in the guess.
  remaining[answer[0]] = (remaining[answer[0]] ?? 0) + 1;

  for (let index = 0; index < wordLength; index += 1) {
    if (result[index] === "correct") continue;
    const letter = guess[index];
    if (remaining[letter]) {
      result[index] = "present";
      remaining[letter] -= 1;
    }
  }
  return result;
}

const boardRows = computed(() =>
  Array.from({ length: maxGuesses }, (_, rowIndex) => {
    const guess = guesses.value[rowIndex];
    const results = guess ? evaluateGuess(guess) : [];
    return Array.from({ length: wordLength }, (_, columnIndex) => {
      const letter =
        guess?.[columnIndex] ??
        (rowIndex === guesses.value.length
          ? (currentGuess.value[columnIndex] ?? "")
          : "");

      return {
        letter,
        state: results[columnIndex] ?? "",
        filled: !guess && Boolean(letter),
      };
    });
  }),
);

const keyStates = computed<Record<string, TileState>>(() => {
  const rank: Record<TileState, number> = { absent: 1, present: 2, correct: 3 };
  const states: Record<string, TileState> = {};

  for (const guess of guesses.value) {
    const results = evaluateGuess(guess);
    for (let index = 0; index < wordLength; index += 1) {
      const letter = guess[index];
      const state = results[index];
      const previous = states[letter];
      if (!previous || rank[state] > rank[previous]) states[letter] = state;
    }
  }

  return states;
});

function addLetter(letter: string) {
  if (finished.value || currentGuess.value.length >= wordLength) return;
  currentGuess.value += letter.toLowerCase();
  notice.value = "";
}

function removeLetter() {
  if (finished.value) return;
  currentGuess.value = currentGuess.value.slice(0, -1);
  notice.value = "";
}

function submitGuess() {
  if (finished.value) return;
  if (currentGuess.value.length !== wordLength) {
    notice.value = "Enter five letters";
    return;
  }
  if (!validWords.has(currentGuess.value)) {
    notice.value = "That word isn’t in my list";
    return;
  }
  guesses.value.push(currentGuess.value);
  saveGuesses(guesses.value);
  currentGuess.value = "";
  notice.value = "";
}

function handleKeydown(event: KeyboardEvent) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  if (event.target instanceof HTMLElement) {
    if (
      event.target.closest("input, textarea, select, [contenteditable='true']")
    ) {
      return;
    }
    if (event.key === "Enter" && event.target.closest("button")) return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    submitGuess();
  } else if (event.key === "Backspace") {
    event.preventDefault();
    removeLetter();
  } else if (/^[a-z]$/i.test(event.key)) {
    addLetter(event.key);
  }
}

onMounted(() => window.addEventListener("keydown", handleKeydown));
onUnmounted(() => window.removeEventListener("keydown", handleKeydown));
</script>

<template>
  <main class="jordle-page">
    <h1 class="jordle-title">Jordle</h1>

    <section class="jordle-board" aria-label="Guess grid">
      <div v-for="(row, rowIndex) in boardRows" :key="rowIndex" class="jordle-row">
        <div v-for="(tile, columnIndex) in row" :key="columnIndex" class="jordle-tile"
          :class="[tile.state, { filled: tile.filled }]">
          {{ tile.letter }}
        </div>
      </div>
    </section>

    <div class="jordle-message" aria-live="polite">
      <span>
        <template v-if="notice">{{ notice }}</template>
        <template v-else-if="won">You got it! ✨</template>
        <template v-else-if="finished">The word was {{ displayedAnswer.toUpperCase() }}.</template>
      </span>
    </div>

    <section class="jordle-keyboard" aria-label="Keyboard">
      <div v-for="(row, rowIndex) in keyboardRows" :key="row" class="jordle-key-row">
        <button v-if="rowIndex === 2" class="jordle-key action-key" type="button" :disabled="finished"
          @click="submitGuess">
          Enter
        </button>
        <button v-for="letter in row" :key="letter" class="jordle-key" :class="keyStates[letter.toLowerCase()]"
          type="button" :disabled="finished" @click="addLetter(letter)">
          {{ letter }}
        </button>
        <button v-if="rowIndex === 2" class="jordle-key action-key" type="button" :disabled="finished"
          aria-label="Backspace" @click="removeLetter">
          ⌫
        </button>
      </div>
    </section>

  </main>
</template>
<style scoped src="./jordle.css">

</style>
