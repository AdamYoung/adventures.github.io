#!/usr/bin/env node

/**
 * Example usage of the generated words.json file
 * This script demonstrates how to work with the word-level timing data
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class WordsJsonReader {
    constructor(wordsJsonPath = 'words.json') {
        this.wordsJsonPath = path.join(__dirname, wordsJsonPath);
    }

    async readWordsJson() {
        try {
            const data = await fs.readFile(this.wordsJsonPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            throw new Error(`Failed to read words.json: ${error.message}`);
        }
    }

    // Find all words that start within a time range
    findWordsInTimeRange(slide, startTime, endTime) {
        return slide.words.filter(word => 
            word.start >= startTime && word.start <= endTime
        );
    }

    // Get the total duration of a slide based on word timings
    getSlideDuration(slide) {
        if (slide.words.length === 0) return 0;
        
        const firstWord = slide.words[0];
        const lastWord = slide.words[slide.words.length - 1];
        
        return lastWord.end - firstWord.start;
    }

    // Find a specific word and its timing
    findWord(slide, targetWord) {
        return slide.words.find(word => 
            word.word.toLowerCase() === targetWord.toLowerCase()
        );
    }

    // Get words per minute statistics
    getWordsPerMinute(slide) {
        const duration = this.getSlideDuration(slide) / 60; // Convert to minutes
        return duration > 0 ? slide.words.length / duration : 0;
    }

    // Generate subtitle-like segments
    generateSubtitleSegments(slide, wordsPerSegment = 5) {
        const segments = [];
        const words = slide.words;
        
        for (let i = 0; i < words.length; i += wordsPerSegment) {
            const segmentWords = words.slice(i, i + wordsPerSegment);
            if (segmentWords.length > 0) {
                segments.push({
                    text: segmentWords.map(w => w.word).join(' '),
                    start: segmentWords[0].start,
                    end: segmentWords[segmentWords.length - 1].end
                });
            }
        }
        
        return segments;
    }

    // Demo all functionality
    async demo() {
        try {
            console.log('Words.json Reader Demo');
            console.log('=====================\n');

            const data = await this.readWordsJson();
            
            console.log(`Total slides: ${data.slides.length}\n`);

            // Analyze each slide
            data.slides.forEach((slide, index) => {
                console.log(`--- Slide ${index + 1}: ${slide.audio} ---`);
                console.log(`Text: "${slide.text}"`);
                console.log(`Words aligned: ${slide.words.length}`);
                
                if (slide.words.length > 0) {
                    const duration = this.getSlideDuration(slide);
                    const wpm = this.getWordsPerMinute(slide);
                    
                    console.log(`Duration: ${duration.toFixed(2)} seconds`);
                    console.log(`Words per minute: ${wpm.toFixed(1)}`);
                    
                    // Show first few words
                    console.log('First 3 words:');
                    slide.words.slice(0, 3).forEach(word => {
                        console.log(`  "${word.word}" (${word.start}s - ${word.end}s)`);
                    });
                    
                    // Generate subtitle segments
                    const segments = this.generateSubtitleSegments(slide, 3);
                    console.log('Subtitle segments:');
                    segments.slice(0, 2).forEach((segment, i) => {
                        console.log(`  ${i + 1}. "${segment.text}" (${segment.start}s - ${segment.end}s)`);
                    });
                    
                    // Find specific words (example)
                    const foundWord = this.findWord(slide, 'and');
                    if (foundWord) {
                        console.log(`Found word "and" at: ${foundWord.start}s - ${foundWord.end}s`);
                    }
                } else {
                    console.log('No words aligned for this slide');
                }
                
                console.log('');
            });

            // Overall statistics
            const totalWords = data.slides.reduce((sum, slide) => sum + slide.words.length, 0);
            const totalDuration = data.slides.reduce((sum, slide) => sum + this.getSlideDuration(slide), 0);
            const avgWpm = totalDuration > 0 ? (totalWords / (totalDuration / 60)) : 0;

            console.log('--- Overall Statistics ---');
            console.log(`Total words: ${totalWords}`);
            console.log(`Total duration: ${totalDuration.toFixed(2)} seconds`);
            console.log(`Average words per minute: ${avgWpm.toFixed(1)}`);

        } catch (error) {
            console.error(`Demo failed: ${error.message}`);
        }
    }
}

// Export the class for use in other modules
export default WordsJsonReader;

// Run demo if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    const filename = process.argv[2] || 'words.json';
    const reader = new WordsJsonReader(filename);
    reader.demo();
}
