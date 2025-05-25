<template>
  <div class="test-page">
    <div class="test-header">
      <h1>NarratedText Component Test</h1>
      <p>Testing enhanced word highlighting with improved timing data</p>
    </div>

    <div class="test-section">
      <h2>Test 1: Basic Highlighting</h2>
      <NarratedText
        :textContent="testText1"
        :wordTimings="testTimings1"
        :narrationAudioSrc="'/page1.mp3'"
        :playNarration="false"
        :wordClicksEnabled="true"
        backgroundStyle="solid"
        backgroundColor="rgba(0, 0, 0, 0.8)"
        @word-click="onWordClick"
        @narration-started="onNarrationStarted"
        @narration-ended="onNarrationEnded"
      />
    </div>

    <div class="test-section">
      <h2>Test 2: Glass Style with Blur</h2>
      <NarratedText
        :textContent="testText2"
        :wordTimings="testTimings2"
        :narrationAudioSrc="'/page2.mp3'"
        :playNarration="false"
        :wordClicksEnabled="true"
        backgroundStyle="glass"
        :hasBlur="true"
        @word-click="onWordClick"
      />
    </div>

    <div class="test-section">
      <h2>Test 3: Outline Style with Shadow</h2>
      <NarratedText
        :textContent="testText3"
        :wordTimings="testTimings3"
        :narrationAudioSrc="'/page3.mp3'"
        :playNarration="false"
        :wordClicksEnabled="true"
        backgroundStyle="outline"
        :hasShadow="true"
        @word-click="onWordClick"
      />
    </div>

    <div class="controls">
      <button @click="simulatePlayback">Simulate Playback</button>
      <button @click="stopSimulation">Stop Simulation</button>
      <button @click="resetTests">Reset All</button>
    </div>

    <div class="debug-info">
      <h3>Debug Information</h3>
      <p>Last clicked word: {{ lastClickedWord }}</p>
      <p>Simulation time: {{ simulationTime.toFixed(2) }}s</p>
      <p>Current test: {{ currentTest }}</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onBeforeUnmount } from 'vue'
import NarratedText from '~/components/NarratedText.vue'

// Test data with enhanced timing information
const testText1 = ref("The quick brown fox jumps over the lazy dog.")
const testTimings1 = ref([
  { word: "The", start: 0.0, end: 0.3, duration: 0.3, confidence: 0.95, isShort: true, highlightStart: -0.02, highlightEnd: 0.35 },
  { word: "quick", start: 0.4, end: 0.7, duration: 0.3, confidence: 0.92, isShort: true, highlightStart: 0.38, highlightEnd: 0.75 },
  { word: "brown", start: 0.8, end: 1.2, duration: 0.4, confidence: 0.88, isMedium: true, highlightStart: 0.75, highlightEnd: 1.3 },
  { word: "fox", start: 1.3, end: 1.6, duration: 0.3, confidence: 0.94, isShort: true, highlightStart: 1.28, highlightEnd: 1.65 },
  { word: "jumps", start: 1.7, end: 2.1, duration: 0.4, confidence: 0.90, isMedium: true, highlightStart: 1.65, highlightEnd: 2.2 },
  { word: "over", start: 2.2, end: 2.6, duration: 0.4, confidence: 0.93, isMedium: true, highlightStart: 2.15, highlightEnd: 2.7 },
  { word: "the", start: 2.7, end: 2.9, duration: 0.2, confidence: 0.89, isShort: true, highlightStart: 2.68, highlightEnd: 2.95 },
  { word: "lazy", start: 3.0, end: 3.5, duration: 0.5, confidence: 0.91, isMedium: true, highlightStart: 2.95, highlightEnd: 3.6 },
  { word: "dog", start: 3.6, end: 4.0, duration: 0.4, confidence: 0.96, isMedium: true, highlightStart: 3.55, highlightEnd: 4.1 }
])

const testText2 = ref("A short test with different word lengths.")
const testTimings2 = ref([
  { word: "A", start: 0.0, end: 0.15, duration: 0.15, confidence: 0.85, isShort: true, highlightStart: -0.02, highlightEnd: 0.2 },
  { word: "short", start: 0.2, end: 0.6, duration: 0.4, confidence: 0.92, isMedium: true, highlightStart: 0.15, highlightEnd: 0.7 },
  { word: "test", start: 0.7, end: 1.0, duration: 0.3, confidence: 0.94, isShort: true, highlightStart: 0.68, highlightEnd: 1.05 },
  { word: "with", start: 1.1, end: 1.4, duration: 0.3, confidence: 0.88, isShort: true, highlightStart: 1.08, highlightEnd: 1.45 },
  { word: "different", start: 1.5, end: 2.3, duration: 0.8, confidence: 0.90, isLong: true, highlightStart: 1.45, highlightEnd: 2.4 },
  { word: "word", start: 2.4, end: 2.8, duration: 0.4, confidence: 0.93, isMedium: true, highlightStart: 2.35, highlightEnd: 2.9 },
  { word: "lengths", start: 2.9, end: 3.5, duration: 0.6, confidence: 0.87, isMedium: true, highlightStart: 2.85, highlightEnd: 3.6 }
])

const testText3 = ref("Testing confidence levels and pronunciation variations.")
const testTimings3 = ref([
  { word: "Testing", start: 0.0, end: 0.6, duration: 0.6, confidence: 0.95, isMedium: true, highlightStart: -0.05, highlightEnd: 0.7 },
  { word: "confidence", start: 0.7, end: 1.5, duration: 0.8, confidence: 0.82, isLong: true, highlightStart: 0.65, highlightEnd: 1.6 },
  { word: "levels", start: 1.6, end: 2.1, duration: 0.5, confidence: 0.91, isMedium: true, highlightStart: 1.55, highlightEnd: 2.2 },
  { word: "and", start: 2.2, end: 2.4, duration: 0.2, confidence: 0.45, isShort: true, highlightStart: 2.18, highlightEnd: 2.45 },
  { word: "pronunciation", start: 2.5, end: 3.8, duration: 1.3, confidence: 0.76, isLong: true, highlightStart: 2.45, highlightEnd: 3.9 },
  { word: "variations", start: 3.9, end: 4.8, duration: 0.9, confidence: 0.88, isLong: true, highlightStart: 3.85, highlightEnd: 4.9 }
])

// State
const lastClickedWord = ref('')
const simulationTime = ref(0)
const currentTest = ref('None')
const simulationInterval = ref(null)

// Event handlers
const onWordClick = (wordData) => {
  lastClickedWord.value = `"${wordData.text}" (${wordData.start}s - ${wordData.end}s)`
  console.log('Word clicked:', wordData)
}

const onNarrationStarted = () => {
  console.log('Narration started')
  currentTest.value = 'Narration Playing'
}

const onNarrationEnded = () => {
  console.log('Narration ended')
  currentTest.value = 'Narration Completed'
}

// Simulation functions
const simulatePlayback = () => {
  if (simulationInterval.value) return
  
  currentTest.value = 'Simulation Running'
  simulationTime.value = 0
  
  simulationInterval.value = setInterval(() => {
    simulationTime.value += 0.1
    
    // Stop simulation after 6 seconds
    if (simulationTime.value >= 6) {
      stopSimulation()
    }
  }, 100)
}

const stopSimulation = () => {
  if (simulationInterval.value) {
    clearInterval(simulationInterval.value)
    simulationInterval.value = null
    currentTest.value = 'Simulation Stopped'
  }
}

const resetTests = () => {
  stopSimulation()
  lastClickedWord.value = ''
  simulationTime.value = 0
  currentTest.value = 'Reset'
}

// Cleanup
onBeforeUnmount(() => {
  stopSimulation()
})
</script>

<style scoped>
.test-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 2rem;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
}

.test-header {
  text-align: center;
  color: white;
  margin-bottom: 3rem;
}

.test-header h1 {
  font-size: 2.5rem;
  margin-bottom: 0.5rem;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.3);
}

.test-header p {
  font-size: 1.1rem;
  opacity: 0.9;
}

.test-section {
  margin-bottom: 3rem;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 2rem;
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.test-section h2 {
  color: white;
  margin-bottom: 1.5rem;
  font-size: 1.5rem;
  text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.3);
}

.controls {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin: 2rem 0;
  flex-wrap: wrap;
}

.controls button {
  padding: 0.75rem 1.5rem;
  background: rgba(255, 255, 255, 0.2);
  color: white;
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 500;
  transition: all 0.3s ease;
  backdrop-filter: blur(10px);
}

.controls button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
}

.controls button:active {
  transform: translateY(0);
}

.debug-info {
  background: rgba(0, 0, 0, 0.3);
  color: white;
  padding: 1.5rem;
  border-radius: 8px;
  margin-top: 2rem;
  font-family: 'Courier New', monospace;
}

.debug-info h3 {
  margin-top: 0;
  margin-bottom: 1rem;
  font-size: 1.2rem;
}

.debug-info p {
  margin: 0.5rem 0;
  font-size: 0.9rem;
}

@media (max-width: 768px) {
  .test-page {
    padding: 1rem;
  }
  
  .test-header h1 {
    font-size: 2rem;
  }
  
  .test-section {
    padding: 1.5rem;
  }
  
  .controls {
    flex-direction: column;
    align-items: center;
  }
  
  .controls button {
    width: 100%;
    max-width: 300px;
  }
}
</style>
