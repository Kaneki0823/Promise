
/* ==========================================================
   A LETTER, A PROMISE
   Screen navigation, background music, and video controls
   ========================================================== */

"use strict";

/* ---------- 1. GET PAGE ELEMENTS ---------- */

const welcomeScreen = document.getElementById("welcome");
const tutorialScreen = document.getElementById("tutorial");
const letterScreen = document.getElementById("letter");

const brandLink = document.getElementById("brandLink");

const openButton = document.getElementById("openButton");
const backToWelcomeButton = document.getElementById("backToWelcome");
const toLetterButton = document.getElementById("toLetterButton");
const replayButton = document.getElementById("replayButton");

const musicButton = document.getElementById("musicButton");
const musicIcon = document.getElementById("musicIcon");
const musicLabel = document.getElementById("musicLabel");

const backgroundMusic = document.getElementById("backgroundMusic");
const tutorialVideo = document.getElementById("tutorialVideo");

/* ---------- 2. CONFIGURATION ---------- */

const TRANSITION_DURATION = 260;
const ENTRANCE_ANIMATION_DURATION = 700;

const screens = [
  welcomeScreen,
  tutorialScreen,
  letterScreen
];

let currentScreen = welcomeScreen;
let isTransitioning = false;
let musicHasBeenRequested = false;
let musicIsPlaying = false;
let transitionTimeout = null;
let entranceTimeout = null;

/* ---------- 3. SCREEN NAVIGATION ---------- */

/**
 * Switches to the requested screen.
 * The letter screen has its own scroll container,
 * so the document itself never needs to scroll.
 */
function showScreen(targetScreen) {
  if (!targetScreen || !screens.includes(targetScreen)) {
    return;
  }

  if (isTransitioning || targetScreen === currentScreen) {
    return;
  }

  isTransitioning = true;

  clearTimeout(transitionTimeout);
  clearTimeout(entranceTimeout);

  const previousScreen = currentScreen;

  /* Stop video playback whenever the tutorial is left. */
  if (previousScreen === tutorialScreen) {
    tutorialVideo.pause();
  }

  /* Remove the old screen's active state. */
  previousScreen.classList.remove("active", "is-entering");
  previousScreen.setAttribute("aria-hidden", "true");
  previousScreen.hidden = true;

  /*
   * Prepare the new screen before revealing it.
   * Reset letter scrolling so it always starts at the top.
   */
  targetScreen.hidden = false;
  targetScreen.scrollTop = 0;
  targetScreen.classList.remove("is-entering");

  /* Force the browser to register the initial state. */
  void targetScreen.offsetWidth;

  targetScreen.classList.add("active", "is-entering");
  targetScreen.setAttribute("aria-hidden", "false");

  currentScreen = targetScreen;

  transitionTimeout = window.setTimeout(() => {
    isTransitioning = false;
  }, TRANSITION_DURATION);

  entranceTimeout = window.setTimeout(() => {
    targetScreen.classList.remove("is-entering");
  }, ENTRANCE_ANIMATION_DURATION);
}

/* ---------- 4. MUSIC CONTROLS ---------- */

/**
 * Updates the music button's text, icon, and accessible state.
 */
function updateMusicButton() {
  musicButton.classList.toggle("is-playing", musicIsPlaying);
  musicButton.setAttribute("aria-pressed", String(musicIsPlaying));

  if (musicIsPlaying) {
    musicIcon.textContent = "♫";
    musicLabel.textContent = "Pause music";
    musicButton.setAttribute("aria-label", "Pause background music");
  } else {
    musicIcon.textContent = "♪";
    musicLabel.textContent = "Play music";
    musicButton.setAttribute("aria-label", "Play background music");
  }
}

/**
 * Attempts to play the background music.
 * Browsers may block playback if there has been no user interaction.
 */
async function playMusic() {
  musicHasBeenRequested = true;

  try {
    await backgroundMusic.play();

    musicIsPlaying = true;
    updateMusicButton();
  } catch (error) {
    musicIsPlaying = false;
    updateMusicButton();

    console.warn(
      "Background music could not start. Check the audio file and browser permissions.",
      error
    );
  }
}

/**
 * Pauses the background music without resetting its position.
 */
function pauseMusic() {
  backgroundMusic.pause();

  musicIsPlaying = false;
  updateMusicButton();
}

/**
 * Toggles the background music on or off.
 */
async function toggleMusic() {
  if (backgroundMusic.paused) {
    await playMusic();
  } else {
    pauseMusic();
  }
}

/* ---------- 5. WELCOME BUTTON ---------- */

async function handleOpenButton() {
  /*
   * Start music directly from the visitor's click.
   * This gives playback the best chance of being allowed
   * by the browser's autoplay rules.
   */
  if (!musicHasBeenRequested) {
    void playMusic();
  }

  showScreen(tutorialScreen);
}

/* ---------- 6. TUTORIAL BUTTONS ---------- */

function handleBackToWelcome() {
  tutorialVideo.pause();
  showScreen(welcomeScreen);
}

function handleContinueToLetter() {
  tutorialVideo.pause();
  showScreen(letterScreen);
}

/* ---------- 7. REPLAY BUTTON ---------- */

function handleReplay() {
  tutorialVideo.pause();

  try {
    tutorialVideo.currentTime = 0;
  } catch (error) {
    console.warn("The video position could not be reset.", error);
  }

  letterScreen.scrollTop = 0;
  tutorialScreen.scrollTop = 0;
  welcomeScreen.scrollTop = 0;

  showScreen(welcomeScreen);
}

/* ---------- 8. BRAND LINK ---------- */

function handleBrandClick(event) {
  event.preventDefault();

  if (currentScreen === welcomeScreen) {
    welcomeScreen.scrollTop = 0;
    return;
  }

  handleReplay();
}

/* ---------- 9. MEDIA EVENT LISTENERS ---------- */

/* Keep the button state accurate if playback changes elsewhere. */
backgroundMusic.addEventListener("play", () => {
  musicIsPlaying = true;
  updateMusicButton();
});

backgroundMusic.addEventListener("pause", () => {
  musicIsPlaying = false;
  updateMusicButton();
});

backgroundMusic.addEventListener("ended", () => {
  musicIsPlaying = false;
  updateMusicButton();
});

/* Report missing files clearly in the browser console. */
backgroundMusic.addEventListener("error", () => {
  musicIsPlaying = false;
  updateMusicButton();

  console.error(
    "Could not load background-music.mp3. Check the file name and location."
  );
});

tutorialVideo.addEventListener("error", () => {
  console.error(
    "Could not load tutorial.mp4. Check the file name and video format."
  );
});

/* ---------- 10. BUTTON EVENT LISTENERS ---------- */

openButton.addEventListener("click", handleOpenButton);

backToWelcomeButton.addEventListener("click", handleBackToWelcome);

toLetterButton.addEventListener("click", handleContinueToLetter);

replayButton.addEventListener("click", handleReplay);

musicButton.addEventListener("click", toggleMusic);

brandLink.addEventListener("click", handleBrandClick);

/* ---------- 11. PAGE VISIBILITY ---------- */

/*
 * Pause the video when the browser tab is hidden.
 * Background music is left alone so the visitor can choose
 * whether it continues playing.
 */
document.addEventListener("visibilitychange", () => {
  if (document.hidden && currentScreen === tutorialScreen) {
    tutorialVideo.pause();
  }
});

/* ---------- 12. INITIALIZE ---------- */

function initializeWebsite() {
  screens.forEach((screen) => {
    const shouldBeVisible = screen === welcomeScreen;

    screen.hidden = !shouldBeVisible;
    screen.classList.toggle("active", shouldBeVisible);
    screen.classList.remove("is-entering");
    screen.setAttribute("aria-hidden", String(!shouldBeVisible));
    screen.scrollTop = 0;
  });

  currentScreen = welcomeScreen;
  isTransitioning = false;

  backgroundMusic.pause();
  musicIsPlaying = false;
  musicHasBeenRequested = false;

  try {
    backgroundMusic.currentTime = 0;
  } catch (error) {
    /* Some browsers do not expose the position before metadata loads. */
  }

  tutorialVideo.pause();

  updateMusicButton();
}

/* Start with a clean welcome screen. */
initializeWebsite();
