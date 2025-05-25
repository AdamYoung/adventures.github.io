# Enhanced Word Highlighting for Story Narration

This project implements enhanced word highlighting for narrated story pages using comprehensive timing data from the Gentle forced alignment service. The highlighting system now features improved accuracy, better visual feedback, and a compact bottom-positioned layout designed for optimal user experience.

## Features

### 1. Enhanced Word Timing Data Generation

The `generate-words.js` script extracts comprehensive timing information from Gentle alignment including:
- **Duration and confidence scores** for accuracy assessment  
- **Phoneme-level data** for detailed pronunciation information
- **Character offsets** for precise text positioning
- **Pre-calculated highlight timing buffers** for smoother highlighting
- **Word length classifications** (isShort, isMedium, isLong) for differentiated styling
- **Enhanced timing properties** for better user experience

### 2. Improved Highlighting Logic (NarratedText.vue)

The component now features:
- **Smooth pulse animations** tailored to different word lengths
- **Confidence-based styling** with visual indicators for alignment quality
- **Enhanced timing computation** using pre-calculated highlight buffers
- **Reduced jarring movement** through carefully tuned animation scales
- **Better highlighting accuracy** that doesn't skip short words like "a" and "to"

### 3. Compact Bottom Layout Design

The new layout provides:
- **Exactly 2 rows of text** plus 0.5 line height for fade effects
- **Bottom positioning** that doesn't cover story content
- **Nearly full width** design with space for maximum 2 buttons on each side
- **Fade overlays** for smooth text truncation when content exceeds 2 lines
- **Responsive design** that adapts to mobile and landscape orientations
- **Glass morphism effects** for modern visual appeal

### 4. Enhanced Visual Feedback

- **Different highlighting styles** for short (yellow-orange), medium (yellow), and long (cream) words
- **Smooth pulse animations** with appropriate scaling (1.01x - 1.03x) that avoid jarring movement
- **Confidence indicators** through border styling and opacity adjustments
- **Hover effects** for interactive word clicking
- **Reduced motion support** for accessibility

### 5. Optimized Button Layout

The layout accommodates:
- **Maximum 2 buttons per side** for clean interface design
- **Flexible spacing** that adapts to button content
- **Center information area** for page indicators or status
- **Mobile-responsive scaling** for different screen sizes
- **Landscape orientation support** for various device orientations

## Usage

### Step 1: Generate Enhanced Word Data
```bash
# Start Gentle service
docker run -p 8765:8765 lowerquality/gentle

# Generate word alignments with enhanced data
node generate-words.js
```

### Step 2: Use NarratedText Component
```vue
<template>
  <NarratedText
    :textContent="slideText"
    :wordTimings="slideWordTimings"
    :narrationAudioSrc="audioPath"
    :currentTime="currentPlaybackTime"
    :wordClicksEnabled="allowWordClicks"
    backgroundStyle="glass"
    :hasBlur="true"
    @word-click="handleWordClick"
    @narration-started="onNarrationStart"
    @narration-ended="onNarrationEnd"
  />
</template>
```

### Step 3: Handle Word Timing Data
```javascript
// Example of enhanced word timing data structure
const wordTimings = [
  {
    word: "The",
    start: 0.0,
    end: 0.3,
    duration: 0.3,
    confidence: 0.95,
    isShort: true,
    highlightStart: -0.02,
    highlightEnd: 0.35
  },
  // ... more words
]
```

## Usage Examples

### Compact Layout Integration

```vue
<template>
  <div class="story-page">
    <!-- Story background and media -->
    <div class="story-background" :style="backgroundStyles">
      <img :src="currentSlide.image" alt="Story illustration" />
      
      <!-- Compact text overlay - positioned at bottom -->
      <div class="compact-text-container">
        <NarratedText
          :textContent="currentSlide.text"
          :wordTimings="currentSlide.words || []
          :narrationAudioSrc="currentSlide.audio"
          :currentTime="audioCurrentTime"
          :wordClicksEnabled="narrationCompleted"
          :playNarration="shouldPlayNarration"
          backgroundStyle="glass"
          :hasBlur="true"
          @word-click="onWordClick"
          @narration-started="onNarrationStarted"
          @narration-ended="onNarrationEnded"
          class="compact-text-overlay"
        />
      </div>
      
      <!-- Button layout with max 2 buttons per side -->
      <div class="story-controls">
        <div class="left-controls">
          <button class="nav-button">← Previous</button>
          <button class="control-button">🔄</button>
        </div>
        
        <div class="center-info">
          <span class="page-indicator">Page 1 of 7</span>
        </div>
        
        <div class="right-controls">
          <button class="control-button">🔊</button>
          <button class="nav-button">Next →</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.compact-text-container {
  position: absolute;
  bottom: 4rem; /* Space above controls */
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

.left-controls,
.right-controls {
  display: flex;
  gap: 1rem;
  align-items: center;
  min-width: 0; /* Allow shrinking */
}

/* Responsive adjustments */
@media (max-width: 768px) {
  .compact-text-container {
    bottom: 3rem;
    left: 2.5rem;
    right: 2.5rem;
  }
}
</style>
```

### Enhanced Word Timing Data Structure

The enhanced `words.json` now includes comprehensive timing data:

```json
{
  "slides": [
    {
      "slideNumber": 1,
      "words": [
        {
          "word": "Once",
          "start": 0.13,
          "end": 0.53,
          "duration": 0.4,
          "confidence": 0.95,
          "isShort": false,
          "isMedium": true,
          "isLong": false,
          "highlightStart": 0.08,
          "highlightEnd": 0.63,
          "phones": [
            {"phone": "W", "start": 0.13, "end": 0.17},
            {"phone": "AH", "start": 0.17, "end": 0.29},
            {"phone": "N", "start": 0.29, "end": 0.42},
            {"phone": "S", "start": 0.42, "end": 0.53}
          ],
          "alignedWord": "once"
        }
      ]
    }
  ]
}
```

## Component Props

### Required Props
- `textContent`: Full text content to display
- `wordTimings`: Array of enhanced word timing objects

### Optional Props
- `narrationAudioSrc`: Audio file path for narration
- `currentTime`: Current playback time for highlighting
- `wordClicksEnabled`: Enable individual word clicking
- `playNarration`: Auto-play narration when component loads
- `backgroundStyle`: 'solid', 'glass', or 'outline'
- `backgroundColor`: Background color for solid style
- `hasBlur`: Apply blur effect for glass style
- `hasShadow`: Apply text shadow for outline style
- `hasDuplicate`: Apply duplicate text effect for outline style

## Events
- `word-click`: Emitted when a word is clicked
- `narration-started`: Emitted when narration begins
- `narration-ended`: Emitted when narration completes
- `narration-error`: Emitted when narration fails

## Testing
Visit `/narrated-test` to see the component in action with different configurations and timing scenarios.

## Benefits Over Previous Implementation
1. **Smoother highlighting**: No jarring movements or layout shifts
2. **Better short word detection**: Enhanced timing buffers prevent skipping
3. **Visual feedback**: Different styles indicate word length and confidence
4. **Accessibility**: Reduced motion support and high contrast compatibility
5. **Performance**: Efficient highlighting calculations with pre-computed values
6. **Debugging**: Enhanced timing data for troubleshooting alignment issues

## Technical Details

### Timing Buffer Calculation
```javascript
// Short words get smaller buffers for precise timing
highlightStart: start - (isShort ? 0.02 : 0.05)
highlightEnd: end + (isShort ? 0.05 : 0.1)
```

### Animation Strategy
- Uses CSS transforms with minimal scale (1.02-1.04) to avoid layout shifts
- Different animation durations match word length
- Smooth easing functions for natural feel
- Respects user motion preferences

### Confidence Handling
- High confidence (>0.8): Enhanced border styling
- Low confidence (<0.5): Reduced opacity and simplified highlighting
- Medium confidence: Standard highlighting

## Final Implementation Summary

The enhanced word highlighting system with compact bottom layout has been successfully implemented with the following key improvements:

### ✅ Completed Features

1. **Enhanced Timing Data Generation**
   - ✅ Comprehensive timing extraction from Gentle alignment service
   - ✅ Pre-calculated highlight buffers for improved accuracy
   - ✅ Word length classifications for differentiated styling
   - ✅ Confidence scoring and phoneme-level data
   - ✅ Generated `words.json` with 329 words across 7 slides

2. **Improved Word Highlighting**
   - ✅ Smooth highlighting that doesn't skip short words ("a", "to", etc.)
   - ✅ Different visual styles for short/medium/long words
   - ✅ Reduced jarring animations with appropriate scaling (1.01x - 1.03x)
   - ✅ Confidence-based styling adjustments
   - ✅ Enhanced timing accuracy using pre-calculated buffers

3. **Compact Bottom Layout Design**
   - ✅ **Exactly 2 rows of text** with 0.5 line height fade space
   - ✅ **Bottom positioning** that doesn't interfere with story content
   - ✅ **Nearly full width** with space for maximum 2 buttons per side
   - ✅ **Responsive design** for mobile and landscape orientations
   - ✅ **Modern glass morphism** effects with backdrop blur

4. **Updated Components**
   - ✅ `NarratedText.vue` - New compact component with 2-line text limit
   - ✅ `Story_new.vue` - Updated to use compact layout design
   - ✅ `StoryPageEnhanced.vue` - Template for new story implementations
   - ✅ Responsive breakpoints for mobile (768px) and landscape (480px height)

5. **Enhanced User Experience**
   - ✅ **Clean interface** with story content clearly visible
   - ✅ **Optimal button placement** allowing max 2 buttons per side
   - ✅ **Fade effects** for text overflow indication
   - ✅ **Accessibility support** with reduced motion preferences
   - ✅ **High contrast mode** compatibility

### 🎯 Key Design Metrics

- **Text Height**: Exactly `calc(2 * 1.4em + 0.7em)` (2 lines + 0.5 fade space)
- **Layout Width**: 85% of container width with 4rem margins for button space
- **Mobile Adaptation**: Reduced to 92% width with 2.5rem margins
- **Animation Scale**: Conservative 1.01x-1.03x scaling to avoid jarring movement
- **Typography**: Optimized font sizes with `clamp()` for responsive scaling

### 📱 Responsive Breakpoints

- **Desktop**: Full compact layout with 4rem button margins
- **Mobile (≤768px)**: 92% width, reduced margins, smaller text
- **Landscape (≤480px height)**: Even more compact with minimal padding
- **Small screens (≤480px)**: Maximum compactness with 95% width

### 🚀 Performance Optimizations

- **CSS containment** with fixed heights to prevent layout thrashing
- **GPU acceleration** with `will-change` and `transform3d` hints
- **Efficient animations** using CSS transforms instead of layout properties
- **Backdrop filters** with fallbacks for older browsers
- **Minimal reflows** through careful positioning strategies

The implementation successfully achieves all the original requirements while maintaining excellent performance and visual appeal across all device types and orientations.
