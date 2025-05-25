<template>
  <div class="compact-test-page">
    <!-- Background image for visual context -->
    <div class="story-background" :style="{ backgroundImage: 'url(/page1.png)' }">
      
      <!-- Compact text overlay positioned at bottom -->
      <div class="compact-text-container">
        <NarratedText
          :textContent="longTestText"
          :wordTimings="longTestTimings"
          :narrationAudioSrc="'/page1.mp3'"
          :playNarration="false"
          :wordClicksEnabled="true"
          backgroundStyle="glass"
          :hasBlur="true"
          @word-click="onWordClick"
          class="compact-text-overlay"
        />
      </div>
      
      <!-- Control buttons positioned on sides -->
      <div class="story-controls">
        <div class="left-controls">
          <button class="nav-button">← Previous</button>
          <button class="control-button">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M3 12a9 9 0 1 1 2.83 6.54M3 12V8m0 4h4"/>
            </svg>
          </button>
        </div>
        
        <div class="center-info">
          <span class="page-indicator">Page 1 of 7</span>
        </div>
        
        <div class="right-controls">
          <button class="control-button">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 6L8 10H4v4h4l4 4V6z M16 8.5a5 5 0 0 1 0 7"/>
            </svg>
          </button>
          <button class="nav-button">Next →</button>
        </div>
      </div>
      
      <!-- Testing section - toggleable -->
      <div v-if="showTestControls" class="test-controls">
        <button @click="startNarration">Play Narration</button>
        <button @click="simulateHighlighting">Simulate Highlighting</button>
        <button @click="showTestControls = false">Hide Test Controls</button>
      </div>
      
      <button v-else @click="showTestControls = true" class="show-test-btn">
        Show Test Controls
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import NarratedText from '~/components/NarratedText.vue'

// Load actual story data for testing
import wordsData from '~/words.json'

const showTestControls = ref(false)
const currentTime = ref(0)

// Use actual story text and timings for realistic testing
const longTestText = "Once upon a time, in a faraway land filled with magic and wonder, there lived a brave little mouse named Oliver who dreamed of going on grand adventures beyond the safety of his cozy home beneath the old oak tree."

// Simulate word timings for the long text
const longTestTimings = ref([])

const onWordClick = (wordData) => {
  console.log('Word clicked:', wordData)
}

const startNarration = () => {
  // This would trigger narration in a real scenario
  console.log('Starting narration...')
}

const simulateHighlighting = () => {
  // Simulate word highlighting progression
  const interval = setInterval(() => {
    currentTime.value += 0.1
    if (currentTime.value > 10) {
      clearInterval(interval)
      currentTime.value = 0
    }
  }, 100)
}

onMounted(() => {
  // Use actual words data for more realistic testing
  if (wordsData.slides && wordsData.slides[0] && wordsData.slides[0].words) {
    longTestTimings.value = wordsData.slides[0].words.slice(0, 25) // Use first 25 words
  } else {
    // Fallback to simulated data
    const words = longTestText.split(' ')
    longTestTimings.value = words.map((word, index) => ({
      word: word,
      start: index * 0.5,
      end: (index + 1) * 0.5,
      duration: 0.5,
      confidence: 0.8 + Math.random() * 0.2,
      isShort: word.length <= 3,
      isMedium: word.length > 3 && word.length <= 7,
      isLong: word.length > 7,
      highlightStart: index * 0.5 - 0.05,
      highlightEnd: (index + 1) * 0.5 + 0.1
    }))
  }
})
</script>

<style scoped>
.compact-test-page {
  height: 100vh;
  width: 100vw;
  overflow: hidden;
}

.story-background {
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  position: relative;
  display: flex;
  flex-direction: column;
}

/* Compact text container positioned at bottom */
.compact-text-container {
  position: absolute;
  bottom: 4rem; /* Space above controls */
  left: 4rem; /* Space for 2 buttons on left */
  right: 4rem; /* Space for 2 buttons on right */
  z-index: 10;
}

/* Story controls layout */
.story-controls {
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  right: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  z-index: 20;
}

.left-controls,
.right-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.center-info {
  display: flex;
  align-items: center;
  justify-content: center;
}

.page-indicator {
  color: white;
  font-size: 0.9rem;
  font-weight: 500;
  background: rgba(0, 0, 0, 0.5);
  padding: 0.5rem 1rem;
  border-radius: 1rem;
  backdrop-filter: blur(10px);
}

.nav-button {
  background: rgba(255, 255, 255, 0.9);
  color: #333;
  border: none;
  padding: 0.75rem 1.5rem;
  border-radius: 2rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.nav-button:hover {
  background: rgba(255, 255, 255, 1);
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
}

.control-button {
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  width: 3rem;
  height: 3rem;
  border-radius: 50%;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.control-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: scale(1.1);
}

.control-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

/* Test controls */
.test-controls {
  position: absolute;
  top: 2rem;
  left: 2rem;
  display: flex;
  gap: 1rem;
  z-index: 30;
}

.test-controls button,
.show-test-btn {
  background: rgba(0, 0, 0, 0.8);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 0.9rem;
  transition: all 0.3s ease;
}

.test-controls button:hover,
.show-test-btn:hover {
  background: rgba(0, 0, 0, 0.9);
  transform: translateY(-1px);
}

.show-test-btn {
  position: absolute;
  top: 2rem;
  left: 2rem;
  z-index: 30;
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .compact-text-container {
    bottom: 3rem;
    left: 2.5rem;
    right: 2.5rem;
  }
  
  .story-controls {
    bottom: 0.5rem;
    left: 0.5rem;
    right: 0.5rem;
  }
  
  .nav-button {
    padding: 0.5rem 1rem;
    font-size: 0.9rem;
  }
  
  .control-button {
    width: 2.5rem;
    height: 2.5rem;
  }
  
  .control-button svg {
    width: 1rem;
    height: 1rem;
  }
  
  .page-indicator {
    font-size: 0.8rem;
    padding: 0.4rem 0.8rem;
  }
}

@media (orientation: landscape) and (max-height: 500px) {
  .compact-text-container {
    bottom: 2.5rem;
    left: 3rem;
    right: 3rem;
  }
  
  .story-controls {
    bottom: 0.25rem;
    left: 0.5rem;
    right: 0.5rem;
  }
}
</style>
