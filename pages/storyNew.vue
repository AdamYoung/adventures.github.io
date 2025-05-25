<template>
   <div>
     <!--<Story :slides="slides" />-->
     <Story_new :slides="slides" musicSrc="story_background1.mp3" />
   </div>
 </template>
 
<script setup>
// Load the processed word-level timing data
let slides = []

try {
  const slideData = await $fetch('/api/slides.json')
  slides = slideData?.slides || []
  console.log('Loaded word timing data for', slides.length, 'slides')
  
  // Log sample word data for the first slide
  if (slides.length > 0 && slides[0].words) {
    console.log('First slide words sample:', slides[0].words.slice(0, 5))
  }
} catch (error) {
  console.warn('Could not load word timing data, using fallback:', error)
}

// Fallback data in case the server file is not available
const fallbackSlides = [
        {image:"page1.png",audio:"page1.mp3",video:"page1.mp4",videoStart:4.2,text:"Mya and Khita were ready to go, With giggles and grins that started to show. 'Let's explore the forest, with tall whispering trees, With secrets that dance on the cool, gentle breeze!'", words: []},
        {image:"page2.png",audio:"page2.mp3",video:"page2.mp4",videoStart:5.5,text:"They skipped through the meadow, so happy and free, With butterflies dancing as far as they'd see. Khita ran fast, her tail held high, While Mya spun round with a laugh and a sigh. 'Oh Khita, just look! The forest is near! Let's follow the butterflies our path is clear!'", words: []},
        {image:"page3.png",audio:"page3.mp3",video:"page3.mp4",videoStart:6.2,text:"Into the forest, the sunlight grew dim, The trees whispered secrets, a magical hymn. Mya walked softly, her heart filled with cheer, While Khita's ears twitched adventure was near! Through rustling leaves and a soft earthy floor, They came to a river, with stories galore.", words: []},        
        {image:"page4.png",audio:"page4.mp3",video:"page4.mp4",videoStart:5.4,text:"They found a big leaf by the river's cool side, 'Let's use it,' said Mya, 'for a magical ride!' With Khita aboard and the water aglow, They floated along where the soft currents flow. The fish swam beneath, with a wiggle and flip, While Khita sat proud, the captain of their ship!", words: []},
        {image:"page5.png",audio:"page5.mp3",video:"page5.mp4",videoStart:6.2,text:"At the base of the tree, so sturdy and tall, Mya gazed upward, feeling so small. 'Let's climb to the top and see what's around!' Khita barked twice and leapt from the ground. With paws and hands, they started their quest, For views from the treetops the very best!", words: []},
        {image:"page6.png",audio:"page6.mp3",video:"page6.mp4",videoStart:7.1,text:"High in the branches, they sat side by side, With mountains and valleys stretching far and wide. The rivers below sparkled bright in the sun, And colorful birds made their flight look like fun. 'Oh Khita, just look! The world feels so wide!' Mya whispered in wonder, her heart full of pride.", words: []},
        {image:"page7.png",audio:"page7.mp3",video:"page7.mp4",videoStart:4.9,text:"As the sun went to sleep and the stars filled the skies, The forest lit up with bright fireflies. Mya skipped gently, her heart feeling light, While Khita chased bugs that blinked in the night. 'What a day we have had, so much to explore!' Mya laughed as they walked back home once more.", words: []},        
      ]

// Use processed slides if available, otherwise fallback
if (!slides.length) {
  slides = fallbackSlides
}
</script>
