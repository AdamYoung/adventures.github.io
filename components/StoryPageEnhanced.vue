<template>
  <div class="story-page-enhanced">
    <div class="story-background" :style="backgroundStyles">
      <!-- Media content (image/video) -->
      <div v-if="currentSlide.image" class="story-media">
        <img :src="currentSlide.image" alt="Story illustration" />
      </div>
      
      <video 
        v-if="currentSlide.video"
        :src="currentSlide.video"
        class="story-media"
        autoplay
        muted
        playsinline
      />
      
      <!-- Enhanced narrated text with smooth highlighting -->
      <NarratedText
        :textContent="currentSlide.text"
        :wordTimings="currentSlide.words || []"
        :narrationAudioSrc="currentSlide.audio"
        :currentTime="audioCurrentTime"
        :wordClicksEnabled="narrationCompleted"
        :playNarration="shouldPlayNarration"
        backgroundStyle="glass"
        :hasBlur="true"
        @word-click="onWordClick"
        @narration-started="onNarrationStarted"
        @narration-ended="onNarrationEnded"
        @narration-error="onNarrationError"
        class="story-text-overlay"
      />
      
      <!-- Story controls -->
      <div class="story-controls">
        <button 
          v-if="canGoPrevious" 
          @click="previousSlide"
          class="nav-button nav-previous"
          aria-label="Previous page"
        >
          ← Previous
        </button>
        
        <button 
          v-if="canGoNext" 
          @click="nextSlide"
          class="nav-button nav-next"
          :class="{ 'pulse': narrationCompleted }"
          aria-label="Next page"
        >
          Next →
        </button>
        
        <button 
          @click="toggleNarration"
          class="control-button narration-toggle"
          :aria-label="narrationMuted ? 'Unmute narration' : 'Mute narration'"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path v-if="!narrationMuted" d="M12 6L8 10H4v4h4l4 4V6z M16 8.5a5 5 0 0 1 0 7"/>
            <path v-else d="M12 6L8 10H4v4h4l4 4V6z M18 12l3-3 M18 12l3 3"/>
          </svg>
        </button>
        
        <button 
          @click="replaySlide"
          class="control-button replay-button"
          :disabled="!narrationCompleted"
          aria-label="Replay current page"
        >
          <svg viewBox="0 0 24 24" fill="currentColor">
            <path d="M3 12a9 9 0 1 1 2.83 6.54M3 12V8m0 4h4"/>
          </svg>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import NarratedText from '~/components/NarratedText.vue'

const props = defineProps({
  slides: {
    type: Array,
    required: true
  },
  autoPlay: {
    type: Boolean,
    default: true
  }
})

const emit = defineEmits(['slideChanged', 'storyCompleted'])

// State
const currentSlideIndex = ref(0)
const audioCurrentTime = ref(0)
const narrationCompleted = ref(false)
const narrationMuted = ref(false)
const shouldPlayNarration = ref(true)

// Computed
const currentSlide = computed(() => props.slides[currentSlideIndex.value])
const canGoPrevious = computed(() => currentSlideIndex.value > 0)
const canGoNext = computed(() => currentSlideIndex.value < props.slides.length - 1)
const backgroundStyles = computed(() => ({
  backgroundImage: currentSlide.value?.image ? `url(${currentSlide.value.image})` : 'none'
}))

// Methods
const nextSlide = () => {
  if (canGoNext.value) {
    currentSlideIndex.value++
    resetSlideState()
    emit('slideChanged', currentSlideIndex.value)
  } else {
    emit('storyCompleted')
  }
}

const previousSlide = () => {
  if (canGoPrevious.value) {
    currentSlideIndex.value--
    resetSlideState()
    emit('slideChanged', currentSlideIndex.value)
  }
}

const resetSlideState = () => {
  audioCurrentTime.value = 0
  narrationCompleted.value = false
  shouldPlayNarration.value = !narrationMuted.value
}

const replaySlide = () => {
  resetSlideState()
}

const toggleNarration = () => {
  narrationMuted.value = !narrationMuted.value
  shouldPlayNarration.value = !narrationMuted.value
}

// Event handlers for NarratedText component
const onWordClick = (wordData) => {
  console.log('Word clicked:', wordData)
  // Could emit event for analytics or other features
}

const onNarrationStarted = () => {
  console.log('Narration started for slide:', currentSlideIndex.value)
  narrationCompleted.value = false
}

const onNarrationEnded = () => {
  console.log('Narration ended for slide:', currentSlideIndex.value)
  narrationCompleted.value = true
  
  // Auto-advance if enabled
  if (props.autoPlay) {
    setTimeout(() => {
      if (canGoNext.value) {
        nextSlide()
      } else {
        emit('storyCompleted')
      }
    }, 1500) // Small delay before auto-advance
  }
}

const onNarrationError = (error) => {
  console.error('Narration error:', error)
  narrationCompleted.value = true
}

// Watchers
watch(() => currentSlide.value, () => {
  resetSlideState()
}, { immediate: true })

// Lifecycle
onMounted(() => {
  // Initialize first slide
  resetSlideState()
})
</script>

<style scoped>
.story-page-enhanced {
  width: 100vw;
  height: 100vh;
  position: relative;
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

.story-media {
  width: 100%;
  height: 100%;
  object-fit: cover;
  position: absolute;
  top: 0;
  left: 0;
}

.story-text-overlay {
  position: absolute;
  bottom: 4rem; /* More space above controls */
  left: 4rem; /* Space for 2 buttons on left */
  right: 4rem; /* Space for 2 buttons on right */
  z-index: 10;
}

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

.nav-button.pulse {
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%, 100% { transform: translateY(0) scale(1); }
  50% { transform: translateY(-2px) scale(1.05); }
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

.control-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.control-button svg {
  width: 1.25rem;
  height: 1.25rem;
}

.narration-toggle {
  margin-right: 1rem;
}

@media (max-width: 768px) {
  .story-text-overlay {
    bottom: 3rem; /* Reduced spacing for mobile */
    left: 2.5rem; /* Space for smaller buttons */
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
}

@media (orientation: landscape) and (max-height: 500px) {
  .story-text-overlay {
    bottom: 2.5rem; /* Very compact for landscape */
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
