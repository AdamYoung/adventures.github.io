<template>
  <div class="slideshow">
    <!-- Add background music -->
    <audio
      v-if="musicSrc"
      ref="backgroundMusic"
      :src="musicSrc"
      loop
      preload="auto"
      @loadeddata="onBackgroundMusicLoaded"
    ></audio>
    
    <!-- Only show overlay if we actually need user interaction -->
    <div 
      v-if="needsUserInteraction && !hasAutoplayCapability" 
      class="interaction-overlay"
      @click="startPresentation"
    >
      <button class="start-button" aria-label="Start presentation">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path 
            d="M8 5v14l11-7z"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
        <span>Start<br>Story</span>
      </button>
    </div>
    
    <transition name="fade" mode="out-in">
      <!-- Current Slide -->
      <div 
        v-if="currentSlide"
        key="current"
        class="slide current"
      >
        <div
          class="slide-media"
          :style="{ backgroundImage: `url(${currentSlide.image || ''})` }"
        />
        <video
          v-if="currentSlide.video"
          ref="currentVideo"
          class="slide-media"
          :class="{ 'video-ready': videoReady }"
          :src="currentSlide.video"
          preload="auto"
          muted
          playsinline
          :loop="false"
          @loadeddata="onVideoLoaded"
          @ended="onVideoEnded"
        />
        <audio
          v-if="currentSlide.audio"
          ref="currentAudio"
          :src="currentSlide.audio"
          preload="auto"
          @loadeddata="onAudioLoaded"
          @ended="onAudioEnded"
          @timeupdate="onAudioTimeUpdate"
        ></audio>
        <div 
          class="slide-text-container"
          :class="{ 'fade-out': !textVisible }"
        >
          <div class="slide-text-scroll" ref="textScrollContainer">
            <div class="fade-overlay fade-top" :class="{ 'fade-visible': canScrollUp }"></div>
            <div class="slide-text-content" ref="textContent">
              <template v-for="(wordData, index) in currentSlideWords" :key="`${currentIndex}-${index}`">
                <span
                  :ref="el => setWordRef(el, index)"
                  :class="{ 
                    'highlight': index === currentWordIndex,
                    'word-spoken': index < currentWordIndex,
                    'word-clickable': !autoPlay && !speechMuted
                  }"
                  class="word"
                  :data-word-index="index"
                  @click="() => onWordClick(index, wordData)"
                  :style="{ cursor: (!autoPlay && !speechMuted) ? 'pointer' : 'default' }"
                >{{ wordData.word }}{{ wordData.punctuation || '' }}</span>{{ index < currentSlideWords.length - 1 ? ' ' : '' }}
              </template>
            </div>
            <div class="fade-overlay fade-bottom" :class="{ 'fade-visible': canScrollDown }"></div>
          </div>
        </div>
      </div>
    </transition>

    <!-- Debug Panel -->
    <div v-if="debugMode" class="debug-panel">
      <div class="debug-header">
        <h4>Word Timing Debug</h4>
        <button @click="debugMode = false">×</button>
      </div>
      <div class="debug-content">
        <p><strong>Current Time:</strong> {{ currentAudio?.currentTime?.toFixed(2) }}s</p>
        <p><strong>Current Word Index:</strong> {{ currentWordIndex }}</p>
        <p><strong>Total Words:</strong> {{ currentSlideWords.length }}</p>
        <p><strong>Has Timing Data:</strong> {{ currentSlideWords[0]?.start !== null ? 'Yes' : 'No' }}</p>
        <div v-if="currentWordIndex >= 0 && currentSlideWords[currentWordIndex]" class="current-word-info">
          <p><strong>Current Word:</strong> "{{ currentSlideWords[currentWordIndex].word }}"</p>
          <p v-if="currentSlideWords[currentWordIndex].start !== null">
            <strong>Timing:</strong> {{ currentSlideWords[currentWordIndex].start?.toFixed(2) }}s - {{ currentSlideWords[currentWordIndex].end?.toFixed(2) }}s
          </p>
        </div>
      </div>
    </div>

    <div class="controls">
      <button 
        v-show="currentIndex > 0"
        class="control-button left" 
        @click="previousSlide"
        aria-label="Previous slide"
      >
        <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path 
            d="M15.5 5.5L8.5 12l7 6.5"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>

      <button 
        v-show="currentIndex < slides.length - 1"
        class="control-button right" 
        @click="nextSlide"
        :class="{ pulse: isTextDone }"
        aria-label="Next slide"
      >
        <svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor">
          <path 
            d="M8.5 5.5L15.5 12l-7 6.5"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        </svg>
      </button>
    </div>

    <button 
      class="control-button auto-play"
      @click="toggleAutoPlay"
      aria-label="Toggle auto play"
    >
      <svg v-if="!autoPlay" viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path 
          d="M5 3l14 9-14 9V3z"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <svg v-else viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path 
          d="M6 4h4v16H6V4zM14 4h4v16h-4V4z"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
      <span>Auto<br>Play</span>
    </button>

    <button 
      v-show="isTextDone && !autoPlay"
      class="control-button replay"
      @click="replaySlide"
      aria-label="Replay slide"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path 
          d="M3 12a9 9 0 1 1 2.83 6.54M3 12V8m0 4h4" 
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <button 
      class="control-button speech-toggle"
      @click="toggleSpeech"
      aria-label="Toggle speech"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path v-if="!speechMuted"
          d="M12 6L8 10H4v4h4l4 4V6z M16 8.5a5 5 0 0 1 0 7 M19 6a8 8 0 0 1 0 12"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <path v-else
          d="M12 6L8 10H4v4h4l4 4V6z M18 12l3-3 M18 12l3 3"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
      </svg>
    </button>

    <!-- Update music toggle button SVG -->
    <button 
      class="control-button music-toggle"
      @click="toggleMusic"
      aria-label="Toggle background music"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path
          d="M9 18V6l12-2v12 M9 9h4"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
        />
        <g v-if="!musicMuted">
          <circle cx="17" cy="16" r="3" stroke-width="2"/>
        </g>
        <g v-else>
          <circle cx="17" cy="16" r="3" stroke-width="2"/>
          <line x1="14" y1="13" x2="20" y2="19" stroke-width="2" stroke-linecap="round"/>
        </g>
      </svg>
    </button>

    <!-- Debug toggle button -->
    <button 
      class="control-button debug-toggle"
      @click="debugMode = !debugMode"
      aria-label="Toggle debug mode"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
        <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
      <span>Debug</span>
    </button>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'

const props = defineProps({
  slides: {
    type: Array,
    required: true,
    validator: (value) => value.every(slide => 
      typeof slide.text === 'string' &&
      (typeof slide.image === 'string' || typeof slide.video === 'string')
    )
  },
  musicSrc: {
    type: String,
    default: ''
  }
})

// Add refs for background music
const backgroundMusic = ref(null)
const backgroundMusicLoaded = ref(false)

const currentIndex = ref(0)
const words = ref([])
const currentSlideWords = ref([])
const currentWordIndex = ref(-1)
const isTextDone = ref(false)
const isTransitioning = ref(false)

const currentSlide = computed(() => props.slides[currentIndex.value])
const nextSlideBg = computed(() => {
  if (currentIndex.value < props.slides.length - 1) {
    return props.slides[currentIndex.value + 1]
  }
  return null
})

const currentVideo = ref(null)
const videoReady = ref(false)
const autoPlay = ref(true)
const textVisible = ref(true)
const speechMuted = ref(false)
const currentAudio = ref(null)
const audioLoaded = ref(false)
const audioEnded = ref(false)
const videoEnded = ref(false)

// Add timeout refs
const slideTransitionTimeout = ref(null)
const autoPlayTimeout = ref(null)
const videoStartTimeout = ref(null)
const speechInitTimeout = ref(null)

// Add new ref for video loaded state
const videoLoaded = ref(false)

// Add constant for video fade duration
const VIDEO_FADE_DURATION = 500

// Add new refs for media durations
const videoDuration = ref(0)
const audioDuration = ref(0)

// Add new ref for user interaction state
const needsUserInteraction = ref(true)

// Add ref for autoplay capability
const hasAutoplayCapability = ref(false)

// Add new ref to track if first load
const isFirstLoad = ref(true)

// Add new ref to track audio initialization
const isAudioInitializing = ref(false)

// Add music mute state
const musicMuted = ref(false)

// Add debug mode for word timing
const debugMode = ref(false)

// Add refs for text scrolling
const textScrollContainer = ref(null)
const textContent = ref(null)
const wordRefs = ref([])

// Add scroll state tracking
const canScrollUp = ref(false)
const canScrollDown = ref(false)

// Function to set word refs
function setWordRef(el, index) {
  if (el) {
    wordRefs.value[index] = el
  }
}

// Add music toggle function
function toggleMusic() {
  musicMuted.value = !musicMuted.value
  if (backgroundMusic.value) {
    if (musicMuted.value) {
      backgroundMusic.value.pause()
    } else if (!needsUserInteraction.value) {
      backgroundMusic.value.play().catch(err => console.warn('Background music playback failed:', err))
    }
  }
}

// Modify onMounted
onMounted(async () => {
  // Add keyboard shortcut for debug mode
  const handleKeyPress = (event) => {
    if (event.key === 'd' && event.ctrlKey) {
      event.preventDefault()
      debugMode.value = !debugMode.value
    }
  }
  
  document.addEventListener('keydown', handleKeyPress)
  
  // Store the cleanup function
  const originalUnmount = onBeforeUnmount
  onBeforeUnmount(() => {
    document.removeEventListener('keydown', handleKeyPress)
    if (originalUnmount) originalUnmount()
  })

  // Add scroll event listener for text container
  const handleScroll = () => {
    updateScrollState()
  }
  
  // Add scroll listener when text container is available
  watch(textScrollContainer, (newContainer) => {
    if (newContainer) {
      newContainer.addEventListener('scroll', handleScroll, { passive: true })
      updateScrollState() // Initial scroll state update
    }
  }, { immediate: true })

  if ('speechSynthesis' in window) {
    try {
      const audio = new Audio();
      audio.muted = true;
      await audio.play();
      hasAutoplayCapability.value = true;
      needsUserInteraction.value = false;
      // Don't call prepareSlide directly, use startPresentation
      startPresentation();
    } catch (err) {
      hasAutoplayCapability.value = false;
      needsUserInteraction.value = true;
    }
  } else {
    console.error('Speech synthesis not supported')
  }
})

// Add new function to handle initial start
function startPresentation() {
  needsUserInteraction.value = false
  
  // Start background music if available and not muted
  if (backgroundMusic.value && backgroundMusicLoaded.value && !musicMuted.value) {
    backgroundMusic.value.volume = 0.2 // Set lower volume for background music
    backgroundMusic.value.play().catch(err => console.warn('Background music playback failed:', err))
  }
  
  // Ensure media elements are properly initialized on first load
  if (isFirstLoad.value) {
    isFirstLoad.value = false;
    // Force a brief delay to ensure DOM is ready
    requestAnimationFrame(() => {
      clearTimeout(speechInitTimeout.value);
      speechInitTimeout.value = setTimeout(() => {
        prepareSlide();
      }, 100);
    });
  } else {
    prepareSlide();
  }
}

function replaySlide() {
  isTextDone.value = false
  videoReady.value = false
  if (currentVideo.value) {
    currentVideo.value.currentTime = 0
    setTimeout(() => {
      videoReady.value = true
      currentVideo.value.play()
      prepareSlide()
    }, 500)
  } else {
    prepareSlide()
  }
}

watch(currentSlide, () => {
  //prepareSlide()
}, { immediate: true })

onBeforeUnmount(() => {
  // Clear all timeouts
  clearTimeout(slideTransitionTimeout.value)
  clearTimeout(autoPlayTimeout.value)
  clearTimeout(videoStartTimeout.value)
  clearTimeout(speechInitTimeout.value)
  stop()
  if (backgroundMusic.value) {
    backgroundMusic.value.pause()
  }
})

function resetCurrentVideo() {
  if (currentVideo.value) {
    currentVideo.value.pause();
    currentVideo.value.currentTime = 0;
  }
}

function resetCurrentAudio() {
  if (currentAudio.value) {
    isAudioInitializing.value = false
    currentAudio.value.pause()
    currentAudio.value.currentTime = 0
  }
}

function prepareSlide() {
  // Prepare words with timing data using the normalization helper
  currentSlideWords.value = normalizeWordData(currentSlide.value)
  words.value = currentSlideWords.value.map(w => w.word)
  currentWordIndex.value = -1
  isTextDone.value = false
  videoReady.value = false
  textVisible.value = true
  audioLoaded.value = false
  audioEnded.value = false
  videoEnded.value = false

  // Reset word refs for new slide
  wordRefs.value = []

  videoLoaded.value = false
  videoReady.value = false
  
  videoDuration.value = 0
  audioDuration.value = 0
  
  if (currentSlide.value.video && currentVideo.value) {
    currentVideo.value.load();
    
    const handleVideoLoad = () => {
      if (!speechMuted.value && currentAudio.value && !isAudioInitializing.value && autoPlay.value) {
        // Only auto-start audio when auto-play is enabled
        isAudioInitializing.value = true
        currentAudio.value.load();
      } else if (autoPlay.value) {
        // Only auto-start video when auto-play is enabled
        videoReady.value = true;
        currentVideo.value.play().catch(err => console.warn('Video playback failed:', err));
      } else {
        // When auto-play is off, prepare video but don't start it
        videoReady.value = true;
        // Mark slide as ready for interaction
        isTextDone.value = true;
      }
    };

    // Remove any existing loadeddata listeners
    currentVideo.value.removeEventListener('loadeddata', handleVideoLoad);
    // Add new listener
    currentVideo.value.addEventListener('loadeddata', handleVideoLoad, { once: true });
  } else {
    // Image-only slides or when auto-play is off
    if (!speechMuted.value && currentAudio.value && !isAudioInitializing.value && autoPlay.value) {
      // Only play audio automatically when auto-play is enabled
      isAudioInitializing.value = true
      currentAudio.value.load()
      currentAudio.value.play().catch(err => {
        console.warn('Audio playback failed:', err)
        isAudioInitializing.value = false
      })
    } else if (autoPlay.value) {
      clearTimeout(autoPlayTimeout.value)
      autoPlayTimeout.value = setTimeout(() => nextSlide(), 3000)
    } else {
      // When auto-play is off, mark slide as ready for interaction
      // Text is already visible, words are ready for clicking
      isTextDone.value = true
    }
  }
  isTransitioning.value = false
}

function calculateVideoStart() {
  if (!currentVideo.value || !currentAudio.value) return 0
  
  // Calculate how much later to start video so it ends with audio
  const vDuration = videoDuration.value
  const aDuration = audioDuration.value
  
  // If audio is longer than video, start video later
  if (aDuration > vDuration) {
    return (aDuration - vDuration) * 1000 // Convert to milliseconds
  }
  return 0 // Start immediately if video is shorter
}

function onVideoLoaded() {
  videoLoaded.value = true
  if (currentVideo.value) {
    videoDuration.value = currentVideo.value.duration
  }
}

function onAudioLoaded() {
  if (isAudioInitializing.value && currentAudio.value) {
    audioLoaded.value = true
    audioDuration.value = currentAudio.value.duration
    currentAudio.value.currentTime = 0
    
    currentAudio.value.play().catch(err => console.warn('Audio playback failed:', err))
    
    if (currentSlide.value.video && currentVideo.value && videoLoaded.value) {
      const videoDelay = calculateVideoStart()
      clearTimeout(videoStartTimeout.value)
      videoStartTimeout.value = setTimeout(() => {
        videoReady.value = true
        currentVideo.value.currentTime = 0
        currentVideo.value.play().catch(err => console.warn('Video playback failed:', err))
      }, videoDelay)
    }
    
    isAudioInitializing.value = false
  }
}

function onAudioEnded() {
  isAudioInitializing.value = false
  audioEnded.value = true
  // Keep text visible when auto-play is off so words can be clicked
  if (autoPlay.value) {
    textVisible.value = false
  }
  checkSlideCompletion()
}

function onVideoEnded() {
  videoEnded.value = true
  checkSlideCompletion()
}

function checkSlideCompletion() {
  const isComplete = 
    (audioEnded.value || speechMuted.value) && 
    (!currentSlide.value.video || videoEnded.value)

  if (isComplete) {
    isTextDone.value = true
    if (autoPlay.value) {
      clearTimeout(autoPlayTimeout.value)
      autoPlayTimeout.value = setTimeout(() => nextSlide(), 1500)
    }
  }
}

function nextSlide() {
  if (currentIndex.value < props.slides.length - 1 && !isTransitioning.value) {
    isTransitioning.value = true
    videoReady.value = false
    audioEnded.value = false
    videoEnded.value = false
    
    currentIndex.value++
    // Reset transition flag after animation completes
    clearTimeout(slideTransitionTimeout.value)
    slideTransitionTimeout.value = setTimeout(() => {      
      prepareSlide()
    }, 500)
  }
}

function previousSlide() {
  if (currentIndex.value > 0 && !isTransitioning.value) {
    isTransitioning.value = true
    videoReady.value = false
    resetCurrentVideo()
    resetCurrentAudio()
    audioEnded.value = false
    videoEnded.value = false
    
    currentIndex.value--
    // Reset transition flag after animation completes
    clearTimeout(slideTransitionTimeout.value)
    slideTransitionTimeout.value = setTimeout(() => {
      prepareSlide()
    }, 500)
  }
}

function toggleAutoPlay() {
  autoPlay.value = !autoPlay.value
  if (autoPlay.value && isTextDone.value) {
    if (currentVideo.value) {
      videoReady.value = true
      currentVideo.value.play().catch(err => console.warn('Video playback failed:', err))
    } else {
      nextSlide()
    }
  } else if (!autoPlay.value) {
    // When auto-play is turned off, make sure text is visible for clicking
    textVisible.value = true
  }
}

function toggleSpeech() {
  speechMuted.value = !speechMuted.value
  if (speechMuted.value) {
    if (currentAudio.value) {
      currentAudio.value.pause()
      audioEnded.value = true
      checkSlideCompletion()
    }
    if (backgroundMusic.value) {
      backgroundMusic.value.pause()
    }
  } else {
    if (currentAudio.value && audioLoaded.value) {
      audioEnded.value = false
      currentAudio.value.play()
      textVisible.value = true
    }
    if (backgroundMusic.value && backgroundMusicLoaded.value) {
      backgroundMusic.value.play()
    }
  }
}

function onAudioTimeUpdate() {
  if (currentAudio.value && currentSlideWords.value.length > 0) {
    const currentTime = currentAudio.value.currentTime
    
    // Use precise word timing if available
    if (currentSlideWords.value[0].start !== null) {
      // Find the current word based on precise timing with improved sensitivity
      let newWordIndex = -1
      let foundActiveWord = false
      
      for (let i = 0; i < currentSlideWords.value.length; i++) {
        const word = currentSlideWords.value[i]
        // Reduced buffer for better sensitivity to short words
        const startBuffer = Math.max(0.02, word.end - word.start < 0.2 ? 0.01 : 0.03)
        const endBuffer = Math.max(0.05, word.end - word.start < 0.2 ? 0.03 : 0.08)
        const startTime = word.start - startBuffer
        const endTime = word.end + endBuffer
        
        if (currentTime >= startTime && currentTime <= endTime) {
          newWordIndex = i
          foundActiveWord = true
          break
        }
      }
      
      // If no word is currently active, find the most appropriate word
      if (!foundActiveWord) {
        // Find the last word that has started with better precision for short words
        for (let i = currentSlideWords.value.length - 1; i >= 0; i--) {
          const word = currentSlideWords.value[i]
          const startBuffer = Math.max(0.02, word.end - word.start < 0.2 ? 0.01 : 0.03)
          
          if (currentTime >= word.start - startBuffer) {
            newWordIndex = i
            break
          }
        }
        
        // If we're before all words, set to -1 (no word highlighted)
        if (newWordIndex === -1 && currentTime < currentSlideWords.value[0].start - 0.02) {
          newWordIndex = -1
        }
      }
      
      // Only update if the word index actually changed
      if (currentWordIndex.value !== newWordIndex) {
        currentWordIndex.value = newWordIndex
        // Auto-scroll to the current word
        scrollToCurrentWord()
      }
      
      // Check if all words have been spoken
      const lastWord = currentSlideWords.value[currentSlideWords.value.length - 1]
      if (lastWord && currentTime >= lastWord.end + 0.3) {
        isTextDone.value = true
      }
    } else {
      // Fallback to duration-based highlighting for slides without timing data
      const duration = currentAudio.value.duration
      if (duration > 0) {
        const wordCount = currentSlideWords.value.length
        const progress = currentTime / duration
        const wordIndex = Math.floor(progress * wordCount)
        const newWordIndex = Math.min(wordIndex, wordCount - 1)
        
        if (currentWordIndex.value !== newWordIndex) {
          currentWordIndex.value = newWordIndex
          scrollToCurrentWord()
        }
        
        // Mark as done when near the end
        if (progress >= 0.95) {
          isTextDone.value = true
        }
      }
    }
  }
}

// Add auto-scroll function
function scrollToCurrentWord() {
  if (currentWordIndex.value >= 0 && wordRefs.value[currentWordIndex.value] && textScrollContainer.value) {
    const wordElement = wordRefs.value[currentWordIndex.value]
    const scrollContainer = textScrollContainer.value
    
    if (wordElement && scrollContainer) {
      const containerRect = scrollContainer.getBoundingClientRect()
      const wordRect = wordElement.getBoundingClientRect()
      
      // Calculate relative position of word within container
      const wordTop = wordRect.top - containerRect.top + scrollContainer.scrollTop
      const wordBottom = wordTop + wordRect.height
      
      const containerHeight = scrollContainer.clientHeight
      const scrollTop = scrollContainer.scrollTop
      const visibleTop = scrollTop
      const visibleBottom = scrollTop + containerHeight
      
      // Check if word is outside visible area with tighter thresholds for compact layout
      if (wordTop < visibleTop + containerHeight * 0.15 || wordBottom > visibleBottom - containerHeight * 0.15) {
        // Smooth scroll to center the word in the container
        const targetScroll = wordTop - containerHeight / 2 + wordRect.height / 2
        
        scrollContainer.scrollTo({
          top: Math.max(0, targetScroll),
          behavior: 'smooth'
        })
      }
      
      // Update scroll state for fade overlays
      updateScrollState()
    }
  }
}

// Add function to update scroll state
function updateScrollState() {
  if (textScrollContainer.value) {
    const container = textScrollContainer.value
    const scrollTop = container.scrollTop
    const scrollHeight = container.scrollHeight
    const clientHeight = container.clientHeight
    
    canScrollUp.value = scrollTop > 5 // Small threshold to account for precision
    canScrollDown.value = scrollTop < scrollHeight - clientHeight - 5
  }
}

// Helper functions for punctuation handling
function extractPunctuation(word) {
  const punctuationRegex = /[.,!?;:'"()[\]{}]/g
  const matches = word.match(punctuationRegex)
  return matches ? matches.join('') : ''
}

function removePunctuation(word) {
  return word.replace(/[.,!?;:'"()[\]{}]/g, '')
}

// Helper function to normalize word data
function normalizeWordData(slide) {
  if (!slide.words || slide.words.length === 0) {
    // Create word data from text if none exists
    const textWords = slide.text.split(/\s+/)
    return textWords.map((word, index) => ({
      word: removePunctuation(word),
      start: null,
      end: null,
      punctuation: extractPunctuation(word),
      originalWord: word
    }))
  }
  
  // Normalize existing word data
  return slide.words.map(wordData => ({
    word: typeof wordData === 'string' ? removePunctuation(wordData) : removePunctuation(wordData.word),
    start: typeof wordData === 'string' ? null : wordData.start,
    end: typeof wordData === 'string' ? null : wordData.end,
    punctuation: typeof wordData === 'string' ? extractPunctuation(wordData) : extractPunctuation(wordData.word),
    originalWord: typeof wordData === 'string' ? wordData : wordData.word
  }))
}

// Add background music loaded handler
function onBackgroundMusicLoaded() {
  backgroundMusicLoaded.value = true
  if (!needsUserInteraction.value) {
    backgroundMusic.value.volume = 0.2
    backgroundMusic.value.play().catch(err => console.warn('Background music playback failed:', err))
  }
}

// Add word click handler for individual word playback
function onWordClick(wordIndex, wordData) {
  // Only allow word clicking when auto-play is off and speech is not muted
  if (autoPlay.value || speechMuted.value) {
    return
  }
  
  // Use the browser's Speech Synthesis API to speak just this word
  if ('speechSynthesis' in window) {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel()
    
    const utterance = new SpeechSynthesisUtterance(wordData.word)
    utterance.rate = 0.9
    utterance.pitch = 1.1
    utterance.volume = 1.0
    
    // Briefly highlight the clicked word
    const previousWordIndex = currentWordIndex.value
    currentWordIndex.value = wordIndex
    
    utterance.onend = () => {
      // Reset highlight after speaking
      setTimeout(() => {
        currentWordIndex.value = previousWordIndex
      }, 100)
    }
    
    utterance.onerror = (event) => {
      console.warn('Speech synthesis error:', event.error)
      // Reset highlight on error
      currentWordIndex.value = previousWordIndex
    }
    
    window.speechSynthesis.speak(utterance)
  }
}
</script>

<style scoped>
.slideshow {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
}

.slide {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 1;
}

.slide.next {
  z-index: 1;
}

.slide.current {
  z-index: 2;
}

/* Text container at very bottom with space for 1 button each side */
.slide-text-container {
  position: absolute;
  bottom: 10px; /* Move up 10px from bottom */
  left: clamp(64px, 8vw, 80px); /* Space for 1 navigation button on left */
  right: clamp(64px, 8vw, 80px); /* Space for 1 navigation button on right */
  
  height: 4em;
  min-height: 4em;
  max-height: 4em;
  
  z-index: 3;
  opacity: 1;
  transition: opacity 0.5s ease;
}

.slide-text-container.fade-out {
  opacity: 0;
  pointer-events: none;
}

.slide-text-scroll {
  position: relative;
  width: 100%;
  height: 100%;
  overflow-y: auto; /* Allow vertical scrolling */
  overflow-x: hidden; /* Hide horizontal overflow */
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.15); /* Light translucent background */
  backdrop-filter: blur(20px); /* Strong blur effect */
  -webkit-backdrop-filter: blur(20px); /* Safari support */
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  scroll-behavior: smooth; /* Smooth scrolling */
}

.slide-text-scroll::-webkit-scrollbar {
  display: none;
}

.slide-text-content {
  position: relative;
  text-align: center;
  font-size: clamp(0.8rem, 1.8vw, 1.1rem); /* Smaller font for more compact layout */
  color: #1a1a1a; /* Dark text for better readability on light background */
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8); /* Light text shadow for depth */
  padding: 0.6rem 0.8rem; /* Balanced padding */
  line-height: 1.3; /* Tighter line height */
  font-weight: 500; /* Medium weight for better readability */
  
  /* Allow content to flow naturally for scrolling */
  box-sizing: border-box;
  min-height: 100%; /* Ensure it fills container height */
  
  /* Text wrapping */
  word-wrap: break-word;
  overflow-wrap: break-word;
  hyphens: auto;
  
  /* Remove line-clamp to allow scrolling */
  display: block;
}

/* Text content inner wrapper for line clamping */
.slide-text-content::before {
  content: '';
  display: block;
  width: 100%;
}

/* Enhanced fade overlays for better visual indication of text overflow */
.fade-top {
  top: 0;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.5) 0%,
    rgba(0, 0, 0, 0.3) 60%,
    transparent 100%
  );
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.slide-text {
  position: absolute;
  bottom: max(2%, 10px);
  width: min(82%, 800px);
  margin: 0 auto;
  left: 0;
  right: 0;
  text-align: center;
  font-size: clamp(0.75rem, 2.2vw, 1.4rem);
  color: rgba(255, 255, 255, 0.9);
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.7);
  padding: clamp(0.4rem, 1.5vh, 0.8rem) clamp(2.5rem, 6vw, 4rem);
  border-radius: 8px;
  background: rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(2px);
  z-index: 3;
  opacity: 1;
  transition: opacity 0.5s ease;
}

.slide-text span {
  display: inline-block;
  margin: 0 0.25em;
  transition: all 0.2s ease;
}

.slide-text .highlight {
  color: rgba(255, 255, 0, 0.8);
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.7),0px 0px 8px rgba(0, 0, 0, 0.9);
  
  border-radius: 4px;
  /*
  padding: 0.1em 0.2em;
  transform: scale(1.1);
  */
}

.slide-text.fade-out {
  opacity: 0;
  pointer-events: none;
}

.controls {
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  height: 0;
  z-index: 4;
  pointer-events: none;
}

.control-button {
  position: fixed;
  background: rgba(0, 0, 0, 0.7);
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  cursor: pointer;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 4;
  pointer-events: auto;
  backdrop-filter: blur(8px);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
}

.control-button:hover {
  background: rgba(0, 0, 0, 0.85);
  border-color: rgba(255, 255, 255, 0.6);
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.4);
}

.control-button:active {
  transform: scale(0.95);
  transition: transform 0.1s ease;
}

/* Navigation buttons */
.control-button.left,
.control-button.right {
  top: 50%;
  transform: translateY(-50%);
  width: clamp(48px, 6vw, 64px);
  height: clamp(48px, 6vw, 64px);
}

.control-button.left {
  left: max(1rem, 2%);
}

.control-button.right {
  right: max(1rem, 2%);
}

.control-button.left:hover,
.control-button.right:hover {
  transform: translateY(-50%) scale(1.1);
}

.control-button.left:active,
.control-button.right:active {
  transform: translateY(-50%) scale(0.95);
}

.chevron {
  width: clamp(24px, 4vw, 32px);
  height: clamp(24px, 4vw, 32px);
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.7));
}

/* Bottom control buttons */
.control-button.auto-play,
.control-button.replay {
  bottom: max(1rem, 2%);
  width: clamp(44px, 7vw, 56px);
  height: clamp(44px, 7vw, 56px);
  background: rgba(20, 20, 20, 0.8);
  border: 2px solid rgba(255, 255, 255, 0.2);
  transform: none;
  top: auto;
}

.control-button.auto-play {
  bottom: max(1rem, 2%); /* Align with text area and speech button */
  right: max(1rem, 2%); /* Keep on right side */
}

.control-button.replay {
  right: clamp(4rem, 10vw, 6rem);
}

.control-button.auto-play:hover,
.control-button.replay:hover {
  background: rgba(30, 30, 30, 0.9);
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.1);
}

.control-button.auto-play svg,
.control-button.replay svg {
  width: clamp(20px, 4vw, 28px);
  height: clamp(20px, 4vw, 28px);
}

/* Speech toggle button - positioned on left side */
.control-button.speech-toggle {
  bottom: max(1rem, 2%); /* Align with text area */
  left: max(1rem, 2%); /* Move to left side */
  right: auto; /* Remove right positioning */
  width: clamp(44px, 7vw, 56px);
  height: clamp(44px, 7vw, 56px);
  background: rgba(20, 20, 20, 0.8);
  border: 2px solid rgba(255, 255, 255, 0.2);
  transform: none;
  top: auto;
}

/* Music toggle button - positioned above auto-play button on right */
.control-button.music-toggle {
  bottom: clamp(60px, 12vh, 120px); /* Position above auto-play button */
  right: max(1rem, 2%); /* Keep on right side */
  left: auto; /* Remove left positioning */
  width: clamp(44px, 7vw, 56px);
  height: clamp(44px, 7vw, 56px);
  background: rgba(20, 20, 20, 0.8);
  border: 2px solid rgba(255, 255, 255, 0.2);
  transform: none;
  top: auto;
}

.control-button.speech-toggle:hover,
.control-button.music-toggle:hover {
  background: rgba(30, 30, 30, 0.9);
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.1);
}

.control-button.speech-toggle svg,
.control-button.music-toggle svg {
  width: clamp(20px, 4vw, 28px);
  height: clamp(20px, 4vw, 28px);
}

/* Button labels for speech and music toggles */
.control-button.speech-toggle span,
.control-button.music-toggle span {
  position: absolute;
  top: 8px;
  text-transform: uppercase;
  font-size: clamp(8px, 1.8vw, 11px);
  opacity: 0.7;
  font-weight: bold;
  letter-spacing: 0.5px;
}

/* Auto-play button label */
.control-button.auto-play span {
  position: absolute;
  top: 8px;
  text-transform: uppercase;
  font-size: clamp(8px, 1.8vw, 11px);
  opacity: 0.7;
  font-weight: bold;
  letter-spacing: 0.5px;
}

.fade-enter-active,
.fade-leave-active {
  transition: all 0.5s ease;
  position: absolute;
  width: 100%;
  height: 100%;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
  transform: scale(1.05);
}

.fade-enter-to,
.fade-leave-from {
  opacity: 1;
  transform: scale(1);
}

@keyframes pulse {
  0% { transform: translateY(-50%) scale(1); }
  50% { transform: translateY(-50%) scale(1.2); }
  100% { transform: translateY(-50%) scale(1); }
}

.pulse {
  animation: pulse 2s infinite;
}

.slide-media {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.slide-media:not(video) {
  z-index: 1;
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

video.slide-media {
  z-index: 1; /* Change to same z-index as image */
  opacity: 0;
  transition: opacity 500ms ease;
  will-change: opacity;
}

video.slide-media.video-ready {
  opacity: 1;
}

@media (max-width: 768px) {
  .slide-text-container {
    left: clamp(52px, 10vw, 68px); /* Space for 1 navigation button on left */
    right: clamp(52px, 10vw, 68px); /* Space for 1 navigation button on right */
    bottom: 10px; /* Move up 10px from bottom */
    height: 3em; /* Ultra-compact for mobile */
    min-height: 3em;
    max-height: 3em;
  }
  
  .slide-text-content {
    font-size: clamp(0.7rem, 2.5vw, 1rem);
    line-height: 1.2;
    padding: 0.4rem 0.6rem;
  }
  
  .control-button.left,
  .control-button.right {
    width: clamp(40px, 8vw, 52px);
    height: clamp(40px, 8vw, 52px);
  }
  
  /* Update button positioning for mobile */
  .control-button.speech-toggle {
    bottom: max(0.5rem, 1%); /* Align with text area */
    left: max(0.5rem, 1%); /* Move to left side */
    right: auto;
    width: clamp(36px, 8vw, 48px);
    height: clamp(36px, 8vw, 48px);
  }
  
  .control-button.music-toggle {
    bottom: clamp(50px, 10vh, 80px); /* Position above auto-play */
    right: max(0.5rem, 1%); /* Keep on right side */
    left: auto;
    width: clamp(36px, 8vw, 48px);
    height: clamp(36px, 8vw, 48px);
  }

  .control-button.auto-play,
  .control-button.replay {
    width: clamp(36px, 8vw, 48px);
    height: clamp(36px, 8vw, 48px);
    bottom: max(0.5rem, 1%); /* Align with speech button */
  }
  
  .control-button.auto-play {
    right: max(0.5rem, 1%); /* Keep on right side */
  }

  .chevron {
    width: clamp(20px, 5vw, 28px);
    height: clamp(20px, 5vw, 28px);
  }

  .control-button.auto-play svg,
  .control-button.replay svg,
  .control-button.speech-toggle svg,
  .control-button.music-toggle svg {
    width: clamp(16px, 4vw, 22px);
    height: clamp(16px, 4vw, 22px);
  }

  .control-button.auto-play span,
  .control-button.speech-toggle span,
  .control-button.music-toggle span {
    font-size: clamp(6px, 2vw, 9px);
    top: 6px;
  }
}
@media (max-height: 480px) {
  .control-button.left,
  .control-button.right {
    transform: translateY(-50%) scale(0.8);
  }
  
  /* Update button positioning for landscape mode */
  .control-button.speech-toggle {
    transform: scale(0.8);
    bottom: max(0.4rem, 0.8%); /* Align with text area */
    left: max(0.4rem, 0.8%); /* Move to left side */
    right: auto;
  }
  
  .control-button.music-toggle {
    transform: scale(0.8);
    bottom: clamp(35px, 8vh, 55px); /* Position above auto-play */
    right: max(0.4rem, 0.8%); /* Keep on right side */
    left: auto;
  }
  
  .control-button.auto-play,
  .control-button.replay {
    transform: scale(0.8);
    bottom: max(0.4rem, 0.8%); /* Align with speech button */
  }
   
  /* Ultra-compact layout for landscape orientation */
  .slide-text-container {
    height: 2.4em; /* Extremely compact for landscape */
    min-height: 2.4em;
    max-height: 2.4em;
    bottom: 10px; /* Move up 10px from bottom */
    left: clamp(44px, 12vw, 60px);
    right: clamp(44px, 12vw, 60px);
  }
   
  .slide-text-content {
    font-size: clamp(0.65rem, 2.2vmin, 0.9rem);
    line-height: 1.15;
    padding: 0.3rem 0.5rem;
  }
}

@media (max-width: 480px) {
  .slide-text-container {
    left: clamp(40px, 12vw, 52px); /* Space for 1 navigation button on left */
    right: clamp(40px, 12vw, 52px); /* Space for 1 navigation button on right */
    height: 2.6em; /* Very compact for small screens */
    min-height: 2.6em;
    max-height: 2.6em;
    bottom: 10px; /* Move up 10px from bottom */
  }
  
  .slide-text-content {
    font-size: clamp(0.65rem, 3.2vw, 0.9rem);
    line-height: 1.15;
    padding: 0.3rem 0.4rem;
  }
  
  .control-button.left,
  .control-button.right {
    width: clamp(36px, 10vw, 44px);
    height: clamp(36px, 10vw, 44px);
  }
  
  /* Update button positioning for very small screens */
  .control-button.speech-toggle {
    bottom: max(0.3rem, 0.5%); /* Align with text area */
    left: max(0.3rem, 0.5%); /* Move to left side */
    right: auto;
    width: clamp(32px, 9vw, 40px);
    height: clamp(32px, 9vw, 40px);
  }
  
  .control-button.music-toggle {
    bottom: clamp(42px, 9vh, 60px); /* Position above auto-play */
    right: max(0.3rem, 0.5%); /* Keep on right side */
    left: auto;
    width: clamp(32px, 9vw, 40px);
    height: clamp(32px, 9vw, 40px);
  }
  
  .control-button.auto-play,
  .control-button.replay {
    width: clamp(32px, 9vw, 40px);
    height: clamp(32px, 9vw, 40px);
    bottom: max(0.3rem, 0.5%); /* Align with speech button */
  }
  
  .control-button.auto-play {
    right: max(0.3rem, 0.5%); /* Keep on right side */
  }
}

.interaction-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  cursor: pointer;
}

.start-button {
  background: none;
  border: 2px solid white;
  border-radius: 50%;
  width: 120px;
  height: 120px;
  color: white;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  padding: 0;
}

.start-button:hover {
  transform: scale(1.1);
  background: rgba(255, 255, 255, 0.1);
}

.start-button svg {
  width: 48px;
  height: 48px;
  margin-bottom: 8px;
}

.start-button span {
  font-size: 14px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

/* Clean word highlighting styles - no movement/jarring */
.word {
  display: inline;
  transition: color 0.2s ease, text-shadow 0.2s ease, background-color 0.2s ease;
  padding: 1px 2px;
  border-radius: 3px;
  margin: 0;
}

.word.highlight {
  background-color: rgba(255, 235, 59, 0.9);
  color: #1a1a1a;
  font-weight: 600;
  text-shadow: none;
  box-shadow: 0 0 6px rgba(255, 235, 59, 0.3);
}

.word.word-spoken {
  /* Keep spoken words the same color as regular text - no fading */
  opacity: 1;
  color: inherit;
}

.word.word-clickable {
  transition: all 0.2s ease;
}

.word.word-clickable:hover {
  background-color: rgba(255, 193, 7, 0.3); /* Light amber background on hover */
  border-radius: 3px;
  transform: scale(1.05);
}

.word:not(.highlight):not(.word-spoken) {
  color: inherit;
}

/* Debug panel styles */
.debug-panel {
  position: fixed;
  top: 20px;
  right: 20px;
  width: 300px;
  background: rgba(0, 0, 0, 0.9);
  color: white;
  border-radius: 8px;
  z-index: 1000;
  font-family: monospace;
  font-size: 12px;
}

.debug-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  border-bottom: 1px solid #333;
}

.debug-header h4 {
  margin: 0;
  font-size: 14px;
}

.debug-header button {
  background: none;
  border: none;
  color: white;
  font-size: 18px;
  cursor: pointer;
  padding: 0;
  width: 20px;
  height: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.debug-content {
  padding: 15px;
}

.debug-content p {
  margin: 5px 0;
  line-height: 1.4;
}

.current-word-info {
  margin-top: 10px;
  padding-top: 10px;
  border-top: 1px solid #333;
}

/* Debug toggle button */
.control-button.debug-toggle {
  position: fixed;
  bottom: clamp(7rem, 20vw, 9rem);
  left: max(0.5rem, 2%);
  width: clamp(36px, 8vw, 48px);
  height: clamp(36px, 8vw, 48px);
  background: rgba(0, 0, 0, 0.5);
  border: none;
  border-radius: 50%;
  cursor: pointer;
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.3s ease;
  z-index: 4;
  pointer-events: auto;
}

.control-button.debug-toggle:hover {
  background: rgba(0, 0, 0, 0.7);
  transform: scale(1.1);
}

.control-button.debug-toggle span {
  position: absolute;
  text-transform: uppercase;
  font-size: 10px;
  opacity: 0.6;
  font-weight: bold;
  top: 8px;
}
</style>