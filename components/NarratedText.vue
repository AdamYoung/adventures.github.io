<template>
  <div 
    class="narrated-text-container"
    :class="[
      `background-${backgroundStyle}`,
      { 'has-blur': hasBlur, 'compact': true }
    ]"
    :style="computedBackgroundStyles"
  >
    <!-- Fade overlay for text truncation -->
    <div class="fade-overlay fade-top"></div>
    <div class="fade-overlay fade-bottom"></div>
    
    <div class="text-content" :class="textStyleClasses">
      <div class="text-scroll-container">
        <p class="text-paragraph">
          <span
            v-for="(wordObj, index) in wordsWithTimings"
            :key="index"
            :class="{ 
              'highlighted-word': isWordHighlighted(index), 
              'clickable-word': wordClicksEnabled,
              'has-shadow': hasShadow,
              'has-duplicate': hasDuplicate,
              'short-word': wordObj.isShort,
              'medium-word': wordObj.isMedium,
              'long-word': wordObj.isLong,
              'high-confidence': wordObj.confidence > 0.8,
              'low-confidence': wordObj.confidence < 0.5
            }"
            @click="handleWordClick(wordObj, index)"
            :style="{ 
              '--start-time': wordObj.start + 's', 
              '--end-time': wordObj.end + 's',
              '--duration': wordObj.duration + 's',
              '--confidence': wordObj.confidence
            }"
            :data-text="hasDuplicate ? wordObj.text : null"
            :data-word-type="wordObj.isShort ? 'short' : wordObj.isMedium ? 'medium' : 'long'"
          >
            {{ wordObj.text + (index < wordsWithTimings.length - 1 ? ' ' : '') }}
          </span>
        </p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onBeforeUnmount, toRefs } from 'vue';
import { Howl } from 'howler';

const props = defineProps({
  /**
   * The full text content of the page.
   */
  textContent: {
    type: String,
    required: true,
  },
  /**
   * Path to the main narration audio file.
   * This component uses this file internally for word clicks.
   * The main playback is managed by the parent.
   */
  narrationAudioSrc: {
    type: String,
    required: false, // Made optional, handle null case
    default: null,
  },
  /**
   * Array of objects representing word timings.
   * Example: [{ word: "The", start: 0.5, end: 0.8 }, { word: "quick", start: 0.9, end: 1.3 }, ...]
   * Ensure words here match words in textContent (case-insensitive, handle punctuation).
   * A simple space split is used for matching text to timings. For robustness,
   * you might need a more sophisticated word tokenization.
   */
  wordTimings: {
    type: Array,
    default: () => [], // Array of { word: string, start: number, end: number }
  },
  /**
   * The current playback time (in seconds) of the main narration audio from the parent.
   */
  currentTime: {
    type: Number,
    default: 0,
  },
  /**
   * Boolean flag to enable/disable individual word clicks.
   * Set this to true when the main narration finishes or is stopped.
   */
  wordClicksEnabled: {
    type: Boolean,
    default: false,
  },
  /**
   * Boolean flag to control auto-playback of narration.
   */
  playNarration: {
    type: Boolean,
    default: true, // Auto-play by default when component mounts and src is available
  },
  /**
   * Background styling theme: 'solid', 'glass', or 'outline'
   */
  backgroundStyle: {
    type: String,
    default: 'solid',
    validator: (value) => ['solid', 'glass', 'outline'].includes(value)
  },
  /**
   * Background color (only used with 'solid' style)
   */
  backgroundColor: {
    type: String,
    default: 'rgba(0, 0, 0, 0.8)'
  },
  /**
   * Whether to apply blur effect (used with 'glass' style)
   */
  hasBlur: {
    type: Boolean,
    default: false
  },
  /**
   * Whether to apply text shadow effects (used with 'outline' style)
   */
  hasShadow: {
    type: Boolean,
    default: false
  },
  /**
   * Whether to apply duplicate text effects (used with 'outline' style)
   */
  hasDuplicate: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['word-click', 'narration-started', 'narration-ended', 'narration-error']);

const { textContent, narrationAudioSrc, wordTimings, currentTime, wordClicksEnabled, playNarration, backgroundStyle, backgroundColor, hasBlur, hasShadow, hasDuplicate } = toRefs(props);

let wordClickSound = null;
const isWordClickPlaying = ref(false);
let wordClickTimeout = null;

let mainNarrationSound = null;
const isMainNarrationPlaying = ref(false);
const mainNarrationError = ref(null);
const internalCurrentTime = ref(0);
let animationFrameId = null;

const updateCurrentTime = () => {
  if (mainNarrationSound && isMainNarrationPlaying.value) {
    internalCurrentTime.value = mainNarrationSound.seek();
    animationFrameId = requestAnimationFrame(updateCurrentTime);
  } else {
    cancelAnimationFrame(animationFrameId);
  }
};

const wordsWithTimings = computed(() => {
  // Split text into words while preserving punctuation and spacing
  const textWords = textContent.value
    .split(/(\s+|[.,!?;:()"'])/)
    .filter(segment => segment.trim() !== '' && !/^\s+$/.test(segment));

  return textWords.map((text, index) => {
    const timing = wordTimings.value && wordTimings.value[index];
    
    if (timing) {
      return {
        text: text,
        start: timing.start,
        end: timing.end,
        duration: timing.duration || (timing.end - timing.start),
        confidence: timing.confidence || 1.0,
        isShort: timing.isShort || (timing.duration || (timing.end - timing.start)) < 0.3,
        isMedium: timing.isMedium || ((timing.duration || (timing.end - timing.start)) >= 0.3 && (timing.duration || (timing.end - timing.start)) < 0.8),
        isLong: timing.isLong || (timing.duration || (timing.end - timing.start)) >= 0.8,
        // Use pre-calculated highlight timings if available, otherwise calculate with better sensitivity
        highlightStart: timing.highlightStart || (timing.start - (timing.isShort ? 0.02 : 0.05)),
        highlightEnd: timing.highlightEnd || (timing.end + (timing.isShort ? 0.05 : 0.1)),
        phones: timing.phones || [],
        alignedWord: timing.alignedWord || timing.word
      };
    }
    
    return {
      text: text,
      start: -1,
      end: -1,
      duration: 0,
      confidence: 0,
      isShort: false,
      isMedium: false,
      isLong: false,
      highlightStart: -1,
      highlightEnd: -1,
      phones: [],
      alignedWord: text
    };
  });
});

const computedBackgroundStyles = computed(() => {
  const styles = {};
  
  switch (backgroundStyle.value) {
    case 'solid':
      styles.backgroundColor = backgroundColor.value;
      break;
    case 'glass':
      styles.backgroundColor = 'rgba(255, 255, 255, 0.1)';
      styles.backdropFilter = hasBlur.value ? 'blur(10px)' : 'none';
      styles.border = '1px solid rgba(255, 255, 255, 0.2)';
      break;
    case 'outline':
      styles.backgroundColor = 'transparent';
      break;
    default:
      styles.backgroundColor = backgroundColor.value;
  }
  
  return styles;
});

const textStyleClasses = computed(() => {
  return {
    [`style-${backgroundStyle.value}`]: true,
    'has-shadow': hasShadow.value,
    'has-duplicate': hasDuplicate.value
  };
});

const isWordHighlighted = (wordIndex) => {
  if (!isMainNarrationPlaying.value && !wordClicksEnabled.value) return false;
  const word = wordsWithTimings.value[wordIndex];
  if (!word || word.start === -1 || word.end === -1) return false;
  
  // Use internalCurrentTime for highlighting during main narration
  const relevantTime = (isMainNarrationPlaying.value && !wordClicksEnabled.value) ? internalCurrentTime.value : currentTime.value;
  
  // Use enhanced timing data for better highlighting accuracy
  const startTime = word.highlightStart !== -1 ? word.highlightStart : word.start;
  const endTime = word.highlightEnd !== -1 ? word.highlightEnd : word.end;
  
  return relevantTime >= startTime && relevantTime < endTime;
};


const setupMainNarration = () => {
  if (mainNarrationSound) {
    mainNarrationSound.stop();
    mainNarrationSound.unload();
    mainNarrationSound = null;
  }
  cancelAnimationFrame(animationFrameId); // Ensure previous animation frame is cancelled

  if (narrationAudioSrc.value) {
    mainNarrationSound = new Howl({
      src: [narrationAudioSrc.value],
      html5: true,
      onload: () => {
        if (playNarration.value) {
          playMainNarration();
        }
      },
      onplay: () => {
        isMainNarrationPlaying.value = true;
        mainNarrationError.value = null;
        updateCurrentTime(); // Start updating time
        emit('narration-started');
      },
      onend: () => {
        isMainNarrationPlaying.value = false;
        internalCurrentTime.value = mainNarrationSound.duration() || 0; // Set to duration on end
        cancelAnimationFrame(animationFrameId);
        emit('narration-ended');
      },
      onstop: () => {
        isMainNarrationPlaying.value = false;
        cancelAnimationFrame(animationFrameId);
        // Do not emit 'narration-ended' on stop, only on natural end or if explicitly told to.
      },
      onloaderror: (id, err) => {
        console.error('Main narration load error:', narrationAudioSrc.value, err);
        mainNarrationError.value = 'Failed to load narration.';
        isMainNarrationPlaying.value = false;
        cancelAnimationFrame(animationFrameId);
        emit('narration-error', mainNarrationError.value);
      },
      onplayerror: (id, err) => {
        console.error('Main narration play error:', narrationAudioSrc.value, err);
        mainNarrationError.value = 'Failed to play narration.';
        isMainNarrationPlaying.value = false;
        cancelAnimationFrame(animationFrameId);
        emit('narration-error', mainNarrationError.value);
      }
    });
  } else {
    if (playNarration.value) {
        emit('narration-ended');
    }
  }
};

const playMainNarration = () => {
  if (mainNarrationSound && !isMainNarrationPlaying.value) {
    mainNarrationSound.play();
  }
};

const stopMainNarration = () => {
  if (mainNarrationSound && isMainNarrationPlaying.value) {
    mainNarrationSound.stop();
    // Manually emit ended if stopping narration is meant to trigger next steps (like video)
    // This depends on desired behavior. For now, only natural end or explicit playNarration=false triggers ended.
  }
};

const setupWordClickAudio = () => {
  if (wordClickSound) {
    wordClickSound.unload();
    wordClickSound = null;
  }
  if (narrationAudioSrc.value) {
    wordClickSound = new Howl({
      src: [narrationAudioSrc.value],
      html5: true,
    });
  }
};

watch(narrationAudioSrc, (newSrc, oldSrc) => {
  if (newSrc !== oldSrc) {
    setupMainNarration();
    setupWordClickAudio();
  }
}, { immediate: true });

watch(playNarration, (shouldPlay, oldShouldPlay) => {
  if (shouldPlay === oldShouldPlay) return;

  if (shouldPlay && mainNarrationSound && !isMainNarrationPlaying.value) {
    // Ensure it's loaded before trying to play.
    // If it's not loaded, the onload callback will handle play.
    if (mainNarrationSound.state() === 'loaded') {
      playMainNarration();
    }
    // If 'loading', onload will handle play. Do nothing here for now.
    // If 'unloaded', setupMainNarration should have been called if src is valid and it will attempt to load.
  } else if (!shouldPlay && mainNarrationSound && isMainNarrationPlaying.value) {
    stopMainNarration();
    // The parent (StoryPage) is responsible for deciding what happens next 
    // when it explicitly sets playNarration to false (e.g., by setting narrationCompleted = true).
  }
});

const handleWordClick = (wordObj, index) => {
  if (!wordClicksEnabled.value || !wordClickSound || isWordClickPlaying.value || !narrationAudioSrc.value) return;

  const { text, start, end } = wordObj;
  if (start === -1 || end === -1 || start === undefined || end === undefined) {
    console.warn('Word timing not available for:', text);
    return;
  }

  const duration = (end - start) * 1000; // Duration in milliseconds
  if (duration <= 0) {
    console.warn('Invalid duration for word click:', text, start, end);
    return;
  }

  // Stop any currently playing word click and clear its timeout
  if (isWordClickPlaying.value && wordClickSound) {
    wordClickSound.stop(); // Stop the Howler sound if it was playing a sprite
  }
  if (wordClickTimeout) {
    clearTimeout(wordClickTimeout);
  }

  // Define a sprite for the specific word
  const spriteName = `word_${index}`;
  wordClickSound.sprite({
    [spriteName]: [start * 1000, duration] // Howler uses milliseconds for sprites
  });

  wordClickSound.play(spriteName);
  isWordClickPlaying.value = true;
  emit('word-click', { text, start, end, index });

  wordClickTimeout = setTimeout(() => {
    isWordClickPlaying.value = false;
    // No need to call wordClickSound.stop() here if it plays once and stops
  }, duration);
};

onBeforeUnmount(() => {
  if (wordClickSound) {
    wordClickSound.stop();
    wordClickSound.unload();
  }
  if (wordClickTimeout) {
    clearTimeout(wordClickTimeout);
  }
  if (mainNarrationSound) {
    mainNarrationSound.stop();
    mainNarrationSound.unload();
  }
  cancelAnimationFrame(animationFrameId);
});

defineExpose({
  play: playMainNarration,
  stop: stopMainNarration,
  isPlaying: isMainNarrationPlaying,
  getCurrentTime: () => internalCurrentTime.value
});

</script>

<style scoped>
/* Container base styles - Compact bottom layout */
.narrated-text-container {
  position: relative;
  overflow: hidden;
  transition: all 0.3s ease;
  user-select: none;
  
  /* Compact styling - nearly full width with space for buttons */
  width: calc(100% - 2rem); /* Leave space for 2 buttons on each side */
  max-width: none;
  margin: 0 auto;
  
  /* Compact padding for dense layout */
  padding: 0.6rem 1rem;
  border-radius: 0.75rem;
}

/* Compact layout adjustments */
.narrated-text-container.compact {
  /* Fixed height for exactly 2 rows + fade space */
  height: calc(2 * 1.4em + 0.7em); /* 2 lines × line-height + 0.5 line fade space */
  min-height: calc(2 * 1.4em + 0.7em);
  max-height: calc(2 * 1.4em + 0.7em);
}

/* Fade overlays for smooth text truncation */
.fade-overlay {
  position: absolute;
  left: 0;
  right: 0;
  z-index: 3;
  pointer-events: none;
}

.fade-top {
  top: 0;
  height: 0.35em; /* 0.25 line height */
  background: linear-gradient(
    to bottom,
    var(--fade-color, rgba(0, 0, 0, 0.8)) 0%,
    transparent 100%
  );
}

.fade-bottom {
  bottom: 0;
  height: 0.35em; /* 0.25 line height */
  background: linear-gradient(
    to top,
    var(--fade-color, rgba(0, 0, 0, 0.8)) 0%,
    transparent 100%
  );
}

/* Background style variations */
.background-solid {
  /* Background color is set via computed styles */
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
  --fade-color: var(--bg-color, rgba(0, 0, 0, 0.8));
}

.background-glass {
  /* Glass morphism effect */
  background: rgba(255, 255, 255, 0.1);
  box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
  border: 1px solid rgba(255, 255, 255, 0.18);
  --fade-color: rgba(255, 255, 255, 0.1);
}

.background-glass.has-blur {
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.background-outline {
  background: transparent;
  border: 2px solid rgba(255, 255, 255, 0.3);
  --fade-color: transparent;
}

/* Text content base styles */
.text-content {
  position: relative;
  z-index: 2;
  height: 100%;
  overflow: hidden;
}

.text-scroll-container {
  height: 100%;
  overflow: hidden;
  display: flex;
  align-items: center;
}

.text-paragraph {
  margin: 0;
  width: 100%;
  
  /* Compact text sizing for 2-row layout */
  font-size: clamp(0.9rem, 2.2vmin, 1.4rem);
  line-height: 1.4;
  font-weight: 500;
  color: white;
  
  /* Text wrapping and overflow handling */
  word-wrap: break-word;
  overflow-wrap: break-word;
  hyphens: auto;
  
  /* Limit to exactly 2 lines */
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2; /* Standard property for compatibility */
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Style-specific text treatments */
.text-content.style-solid .text-paragraph {
  text-shadow: 1px 1px 3px rgba(0, 0, 0, 0.8);
}

.text-content.style-glass .text-paragraph {
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  color: rgba(255, 255, 255, 0.95);
}

.text-content.style-outline .text-paragraph {
  color: white;
  text-shadow: none;
}

/* Shadow effects for outline style */
.text-content.has-shadow .text-paragraph {
  text-shadow: 
    2px 2px 0 #000,
    -2px -2px 0 #000,
    2px -2px 0 #000,
    -2px 2px 0 #000,
    0 2px 0 #000,
    2px 0 0 #000,
    0 -2px 0 #000,
    -2px 0 0 #000,
    2px 2px 4px rgba(0, 0, 0, 0.8);
}

/* Duplicate text effects for outline style */
.text-content.has-duplicate .text-paragraph span[data-text]::before {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  z-index: -1;
  color: rgba(0, 0, 0, 0.8);
  transform: translate(2px, 2px);
}

.text-content.has-duplicate .text-paragraph span[data-text]::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  z-index: -2;
  color: rgba(0, 0, 0, 0.6);
  transform: translate(4px, 4px);
  filter: blur(1px);
}

/* Enhanced word interaction styles with improved highlighting */
.text-paragraph span {
  position: relative;
  display: inline;
  transition: background-color 0.15s ease, color 0.15s ease, box-shadow 0.15s ease;
  border-radius: 3px;
  padding: 1px 2px;
  margin: 0 1px;
}

/* Base highlighting style - smooth and non-jarring */
.highlighted-word {
  background-color: rgba(255, 235, 59, 0.8);
  color: #1a1a1a;
  font-weight: 600;
  text-shadow: none;
  box-shadow: 0 0 8px rgba(255, 235, 59, 0.4);
}

/* Enhanced highlighting for different word lengths */
.highlighted-word.short-word {
  background-color: rgba(255, 193, 7, 0.9);
  box-shadow: 0 0 6px rgba(255, 193, 7, 0.6);
  animation: smooth-pulse-short 0.3s ease;
}

.highlighted-word.medium-word {
  background-color: rgba(255, 235, 59, 0.8);
  box-shadow: 0 0 8px rgba(255, 235, 59, 0.5);
  animation: smooth-pulse-medium 0.4s ease;
}

.highlighted-word.long-word {
  background-color: rgba(255, 243, 178, 0.9);
  box-shadow: 0 0 10px rgba(255, 235, 59, 0.6);
  animation: smooth-pulse-long 0.5s ease;
}

/* Confidence-based highlighting adjustments */
.highlighted-word.high-confidence {
  border: 1px solid rgba(255, 193, 7, 0.3);
}

.highlighted-word.low-confidence {
  background-color: rgba(255, 235, 59, 0.6);
  opacity: 0.8;
}

/* Smooth pulse animations for different word types - reduced for compact layout */
@keyframes smooth-pulse-short {
  0% {
    background-color: rgba(255, 193, 7, 0.3);
    transform: scale(1);
  }
  50% {
    background-color: rgba(255, 193, 7, 0.9);
    transform: scale(1.01); /* Smaller scale for compact layout */
  }
  100% {
    background-color: rgba(255, 193, 7, 0.9);
    transform: scale(1);
  }
}

@keyframes smooth-pulse-medium {
  0% {
    background-color: rgba(255, 235, 59, 0.3);
    transform: scale(1);
  }
  50% {
    background-color: rgba(255, 235, 59, 0.8);
    transform: scale(1.02); /* Smaller scale for compact layout */
  }
  100% {
    background-color: rgba(255, 235, 59, 0.8);
    transform: scale(1);
  }
}

@keyframes smooth-pulse-long {
  0% {
    background-color: rgba(255, 243, 178, 0.3);
    transform: scale(1);
  }
  50% {
    background-color: rgba(255, 243, 178, 0.9);
    transform: scale(1.03); /* Smaller scale for compact layout */
  }
  100% {
    background-color: rgba(255, 243, 178, 0.9);
    transform: scale(1);
  }
}

.clickable-word {
  cursor: pointer;
  padding: 1px 2px;
}

.clickable-word:hover {
  background-color: rgba(255, 255, 255, 0.2);
  transform: translateY(-1px);
  text-shadow: 0 0 8px rgba(255, 255, 255, 0.8);
}

.clickable-word:active {
  transform: translateY(0);
  background-color: rgba(255, 255, 0, 0.3);
}

/* Responsive adjustments for compact layout */
@media (max-width: 768px) {
  .narrated-text-container {
    width: calc(100% - 1rem); /* Less space needed for smaller buttons */
    padding: 0.5rem 0.8rem;
  }
  
  .narrated-text-container.compact {
    height: calc(2 * 1.3em + 0.65em); /* Slightly smaller for mobile */
    min-height: calc(2 * 1.3em + 0.65em);
    max-height: calc(2 * 1.3em + 0.65em);
  }
  
  .text-paragraph {
    font-size: clamp(0.8rem, 2.5vmin, 1.2rem);
    line-height: 1.3;
  }
}

@media (orientation: landscape) and (max-height: 500px) {
  .narrated-text-container {
    padding: 0.4rem 0.6rem;
  }
  
  .narrated-text-container.compact {
    height: calc(2 * 1.2em + 0.6em); /* Even more compact for landscape */
    min-height: calc(2 * 1.2em + 0.6em);
    max-height: calc(2 * 1.2em + 0.6em);
  }
  
  .text-paragraph {
    font-size: clamp(0.75rem, 2vmin, 1rem);
    line-height: 1.2;
  }
}

/* High contrast mode support */
@media (prefers-contrast: high) {
  .background-glass {
    background: rgba(0, 0, 0, 0.8);
    border: 2px solid white;
  }
  
  .background-outline {
    border-width: 3px;
    border-color: white;
  }
  
  .text-content.style-glass .text-paragraph,
  .text-content.style-outline .text-paragraph {
    text-shadow: 2px 2px 0 #000, -2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000;
  }
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  .narrated-text-container,
  .text-paragraph span,
  .clickable-word {
    transition: none;
  }
  
  .highlighted-word.short-word,
  .highlighted-word.medium-word,
  .highlighted-word.long-word {
    animation: none;
    transform: none;
  }
  
  .clickable-word:hover {
    transform: none;
  }
}
</style>