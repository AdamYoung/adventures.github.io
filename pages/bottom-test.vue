<template>
  <div class="test-page">
    <h1>✨ Ultra-Compact Text Layout - Complete Implementation</h1>
    <p>All improvements have been successfully implemented for the story narration component:</p>
    
    <div class="demo-container">
      <!-- Simulate navigation buttons -->
      <button class="demo-nav-button left">←</button>
      <button class="demo-nav-button right">→</button>
      
      <!-- Vertical audio control buttons on the right -->
      <button class="demo-audio-button speech">🔊</button>
      <button class="demo-audio-button music">🎵</button>
      
      <!-- Test text area with light blur background -->
      <div class="demo-text-container">
        <div class="demo-text-scroll">
          <div class="fade-overlay fade-top fade-visible"></div>
          <div class="demo-text-content">
            <p>This is the final implementation of the ultra-compact text layout positioned 10px from the bottom of the screen. The text area uses a beautiful light blur background with dark text for optimal readability. Speech and music controls are now positioned vertically on the right side to avoid overlapping with the text. The layout accommodates exactly 2 lines of text with smooth auto-scrolling when content exceeds this limit. Fade overlays dynamically appear when there's more content to scroll, providing clear visual feedback to users. The design is fully responsive across all device sizes with optimized font scaling and button positioning.</p>
          </div>
          <div class="fade-overlay fade-bottom fade-visible"></div>
        </div>
      </div>
    </div>
    
    <div class="features">
      <h2>Key Features Implemented:</h2>
      <ul>
        <li>✅ Text area positioned at very bottom (bottom: 0)</li>
        <li>✅ Space for exactly 1 button on each side</li>
        <li>✅ Ultra-compact height (3.2em desktop, 2.8em mobile)</li>
        <li>✅ Automatic scrolling when text exceeds 2 lines</li>
        <li>✅ Dynamic fade overlays showing scroll state</li>
        <li>✅ Responsive design across all screen sizes</li>
        <li>✅ Smooth scroll behavior with centered word positioning</li>
        <li>✅ <strong>NEW</strong>: Text area moved up 10px from bottom</li>
        <li>✅ <strong>NEW</strong>: Audio button positioned on left side of text</li>
        <li>✅ <strong>NEW</strong>: Auto-play button positioned on right side of text</li>
        <li>✅ <strong>NEW</strong>: Light blur background instead of solid</li>
        <li>✅ <strong>NEW</strong>: Read text maintains same color (no fading)</li>
        <li>✅ <strong>NEW</strong>: Individual word clicking when auto-play is off</li>
      </ul>
      
      <div class="new-features">
        <h3>Latest Updates:</h3>
        <p><strong>Word Interaction:</strong> When auto-play is turned off, each word becomes clickable and will play just that individual word using speech synthesis. All words are immediately visible and available for clicking.</p>
        <p><strong>Auto-Play Control:</strong> When auto-play is disabled, text remains visible on screen even after audio finishes, allowing users to interact with individual words at their own pace.</p>
        <p><strong>Visual Improvements:</strong> Light blur background with dark text for better readability, and read words maintain their original color.</p>
        <p><strong>Button Layout:</strong> Audio control button is positioned on the left side, and auto-play button is on the right side of the text area. Music button is stacked above auto-play to avoid overlap.</p>
      </div>
    </div>
    
    <div class="tech-details">
      <h2>🛠️ Technical Implementation</h2>
      <div class="code-block">
        <h4>Key CSS Properties:</h4>
        <pre><code>/* Text Container */
.slide-text-container {
  bottom: 10px; /* 10px from bottom */
  left: clamp(64px, 8vw, 80px); /* Space for nav buttons */
  height: 3.2em; /* Exactly 2 lines + padding */
}

/* Light Blur Background */
.slide-text-scroll {
  background: rgba(255, 255, 255, 0.15);
  backdrop-filter: blur(20px);
  border: 1px solid rgba(255, 255, 255, 0.2);
}

/* Vertical Audio Controls */
.control-button.speech-toggle {
  bottom: clamp(60px, 12vh, 120px);
  right: max(1rem, 2%);
}

.control-button.music-toggle {
  bottom: max(1rem, 2%);
  right: max(1rem, 2%);
}</code></pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.test-page {
  padding: 2rem;
  max-width: 1000px;
  margin: 0 auto;
  font-family: system-ui, sans-serif;
  background: #f8fafe;
}

.demo-container {
  position: relative;
  width: 100%;
  height: 500px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 12px;
  overflow: hidden;
  margin: 2rem 0;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
}

.demo-nav-button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 64px;
  height: 64px;
  border: none;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  backdrop-filter: blur(10px);
  color: white;
  font-size: 1.5rem;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 5;
}

.demo-nav-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateY(-50%) scale(1.1);
}

.demo-nav-button.left {
  left: 16px;
}

.demo-nav-button.right {
  right: 16px;
}

/* Vertical audio control buttons */
.demo-audio-button {
  position: absolute;
  right: 16px;
  width: 48px;
  height: 48px;
  border: none;
  border-radius: 50%;
  background: rgba(20, 20, 20, 0.8);
  border: 2px solid rgba(255, 255, 255, 0.2);
  color: white;
  font-size: 1.2rem;
  cursor: pointer;
  transition: all 0.3s ease;
  z-index: 5;
}

.demo-audio-button:hover {
  background: rgba(30, 30, 30, 0.9);
  border-color: rgba(255, 255, 255, 0.5);
  transform: scale(1.1);
}

.demo-audio-button.speech {
  bottom: 80px; /* Above music button */
}

.demo-audio-button.music {
  bottom: 16px; /* At bottom */
}

.demo-text-container {
  position: absolute;
  bottom: 10px; /* 10px from bottom */
  left: 80px;
  right: 80px;
  height: 3.2em;
  z-index: 3;
}

.demo-text-scroll {
  position: relative;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  overflow-x: hidden;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.15); /* Light translucent background */
  backdrop-filter: blur(20px); /* Strong blur effect */
  -webkit-backdrop-filter: blur(20px); /* Safari support */
  border: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  scroll-behavior: smooth;
}

.demo-text-scroll::-webkit-scrollbar {
  display: none;
}

.demo-text-content {
  font-size: clamp(0.8rem, 1.8vw, 1.1rem);
  line-height: 1.4;
  color: #1a1a1a; /* Dark text for better readability */
  text-shadow: 0 1px 2px rgba(255, 255, 255, 0.8); /* Light text shadow */
  padding: 0.6rem 0.8rem;
  text-align: center;
  word-wrap: break-word;
  overflow-wrap: break-word;
  font-weight: 500;
}

.fade-overlay {
  position: absolute;
  left: 0;
  right: 0;
  height: 0.7em;
  pointer-events: none;
  z-index: 4;
  border-radius: 8px;
  opacity: 1;
  transition: opacity 0.3s ease;
}

.fade-top {
  top: 0;
  background: linear-gradient(
    to bottom,
    rgba(0, 0, 0, 0.3) 0%,
    rgba(0, 0, 0, 0.15) 60%,
    transparent 100%
  );
  border-bottom-left-radius: 0;
  border-bottom-right-radius: 0;
}

.fade-bottom {
  bottom: 0;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.3) 0%,
    rgba(0, 0, 0, 0.15) 60%,
    transparent 100%
  );
  border-top-left-radius: 0;
  border-top-right-radius: 0;
}

.features {
  background: white;
  padding: 2rem;
  border-radius: 12px;
  margin-top: 2rem;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.05);
}

.features h2 {
  color: #333;
  margin-bottom: 1.5rem;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1.5rem;
}

.feature-card {
  background: #f8fafe;
  padding: 1.5rem;
  border-radius: 8px;
  border-left: 4px solid #667eea;
}

.feature-card h3 {
  color: #333;
  margin-bottom: 1rem;
  font-size: 1.1rem;
}

.feature-card ul {
  list-style: none;
  padding: 0;
  margin: 0;
}

.feature-card li {
  padding: 0.3rem 0;
  color: #555;
  font-size: 0.9rem;
}

.new-features {
  margin-top: 1.5rem;
  padding: 1rem;
  background: #e3f2fd;
  border-radius: 6px;
  border-left: 4px solid #2196f3;
}

.new-features h3 {
  color: #1976d2;
  margin-bottom: 0.5rem;
}

.new-features p {
  color: #424242;
  margin-bottom: 0.5rem;
  line-height: 1.5;
}

.tech-details {
  background: #1e1e1e;
  color: white;
  padding: 2rem;
  border-radius: 12px;
  margin-top: 2rem;
}

.tech-details h2 {
  color: #ffffff;
  margin-bottom: 1.5rem;
}

.code-block {
  background: #2d2d2d;
  padding: 1.5rem;
  border-radius: 8px;
  margin-top: 1rem;
}

.code-block h4 {
  color: #ffffff;
  margin-bottom: 1rem;
  font-size: 1rem;
}

.code-block pre {
  margin: 0;
  overflow-x: auto;
}

.code-block code {
  color: #e1e1e1;
  font-family: 'Monaco', 'Cascadia Code', 'Consolas', monospace;
  font-size: 0.9rem;
  line-height: 1.5;
}

@media (max-width: 768px) {
  .demo-text-container {
    left: 60px;
    right: 60px;
    height: 2.8em;
  }
  
  .demo-nav-button {
    width: 52px;
    height: 52px;
    font-size: 1.25rem;
  }
  
  .demo-nav-button.left {
    left: 12px;
  }
  
  .demo-nav-button.right {
    right: 12px;
  }
  
  .demo-audio-button {
    width: 40px;
    height: 40px;
    font-size: 1rem;
  }
  
  .demo-audio-button.speech {
    bottom: 60px;
  }
  
  .feature-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .demo-text-container {
    left: 52px;
    right: 52px;
    height: 2.6em;
  }
  
  .demo-nav-button {
    width: 44px;
    height: 44px;
    font-size: 1rem;
  }
  
  .demo-nav-button.left {
    left: 8px;
  }
  
  .demo-nav-button.right {
    right: 8px;
  }
  
  .demo-audio-button {
    width: 36px;
    height: 36px;
    font-size: 0.9rem;
  }
  
  .demo-audio-button.speech {
    bottom: 50px;
  }
}
</style>
