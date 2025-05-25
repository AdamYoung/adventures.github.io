#!/usr/bin/env node

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { createWriteStream } from 'fs';
import FormData from 'form-data';
import fetch from 'node-fetch';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class WordAlignmentGenerator {
    constructor() {
        this.gentleUrl = 'http://localhost:8765/transcriptions?async=false';
        this.publicDir = path.join(__dirname, 'public');
        this.pagelistPath = path.join(this.publicDir, 'pagelist.json');
        this.outputPath = path.join(__dirname, 'words.json');
    }

    async readPagelist() {
        try {
            const data = await fs.readFile(this.pagelistPath, 'utf8');
            return JSON.parse(data);
        } catch (error) {
            throw new Error(`Failed to read pagelist.json: ${error.message}`);
        }
    }

    async createTranscriptFile(text, slideIndex) {
        const transcriptPath = path.join(__dirname, `temp_transcript_${slideIndex}.txt`);
        await fs.writeFile(transcriptPath, text, 'utf8');
        return transcriptPath;
    }

    async alignAudioWithText(audioPath, transcriptPath) {
        try {
            const form = new FormData();
            
            // Add audio file
            const audioStream = await fs.readFile(audioPath);
            form.append('audio', audioStream, {
                filename: path.basename(audioPath),
                contentType: 'audio/mpeg'
            });

            // Add transcript file
            const transcriptStream = await fs.readFile(transcriptPath);
            form.append('transcript', transcriptStream, {
                filename: path.basename(transcriptPath),
                contentType: 'text/plain'
            });

            console.log(`Aligning ${path.basename(audioPath)} with transcript...`);

            const response = await fetch(this.gentleUrl, {
                method: 'POST',
                body: form,
                headers: form.getHeaders()
            });

            if (!response.ok) {
                throw new Error(`Gentle API responded with status: ${response.status}`);
            }

            const result = await response.json();
            return result;
        } catch (error) {
            console.error(`Alignment failed: ${error.message}`);
            return null;
        }
    }

    extractWordsFromAlignment(alignmentResult) {
        if (!alignmentResult || !alignmentResult.words) {
            return [];
        }

        return alignmentResult.words
            .filter(word => word.case === 'success') // Only include successfully aligned words
            .map(word => ({
                word: word.word,
                start: parseFloat(word.start),
                end: parseFloat(word.end),
                // Additional data for better timing and highlighting
                duration: parseFloat(word.end) - parseFloat(word.start),
                confidence: word.confidence || 1.0, // Alignment confidence score
                case: word.case, // Alignment case (success/not-found-in-audio/etc)
                startOffset: word.startOffset || 0, // Character offset in transcript
                endOffset: word.endOffset || 0, // End character offset in transcript
                // Enhanced timing properties for smooth highlighting
                isShort: (parseFloat(word.end) - parseFloat(word.start)) < 0.3, // Words shorter than 300ms
                isMedium: (parseFloat(word.end) - parseFloat(word.start)) >= 0.3 && (parseFloat(word.end) - parseFloat(word.start)) < 0.8,
                isLong: (parseFloat(word.end) - parseFloat(word.start)) >= 0.8,
                // Pre-calculated timing buffers for highlighting sensitivity
                highlightStart: parseFloat(word.start) - (parseFloat(word.end) - parseFloat(word.start) < 0.3 ? 0.02 : 0.05),
                highlightEnd: parseFloat(word.end) + (parseFloat(word.end) - parseFloat(word.start) < 0.3 ? 0.05 : 0.1),
                // Phonetic timing (if available from Gentle)
                phones: word.phones || [], // Phoneme-level timing if available
                alignedWord: word.alignedWord || word.word // The word as aligned by Gentle
            }));
    }

    async processSlides(pagelist) {
        const processedSlides = [];

        for (let i = 0; i < pagelist.slides.length; i++) {
            const slide = pagelist.slides[i];
            console.log(`Processing slide ${i + 1}/${pagelist.slides.length}: ${slide.audio}`);

            const audioPath = path.join(this.publicDir, slide.audio);
            const transcriptPath = await this.createTranscriptFile(slide.text, i);

            try {
                // Check if audio file exists
                await fs.access(audioPath);

                // Perform alignment
                const alignmentResult = await this.alignAudioWithText(audioPath, transcriptPath);
                
                // Log the first word's full data structure for debugging
                if (alignmentResult && alignmentResult.words && alignmentResult.words.length > 0) {
                    console.log('Sample word data from Gentle:', JSON.stringify(alignmentResult.words[0], null, 2));
                }
                
                // Extract words with timing
                const words = this.extractWordsFromAlignment(alignmentResult);

                // Create processed slide
                const processedSlide = {
                    ...slide,
                    words: words
                };

                processedSlides.push(processedSlide);

                console.log(`✓ Processed ${slide.audio} - ${words.length} words aligned`);

            } catch (error) {
                console.error(`✗ Failed to process ${slide.audio}: ${error.message}`);
                
                // Add slide without words if processing fails
                processedSlides.push({
                    ...slide,
                    words: []
                });
            } finally {
                // Clean up temporary transcript file
                try {
                    await fs.unlink(transcriptPath);
                } catch (cleanupError) {
                    console.warn(`Failed to cleanup ${transcriptPath}: ${cleanupError.message}`);
                }
            }
        }

        return processedSlides;
    }

    async generateWordsJson() {
        try {
            console.log('Starting word alignment generation...');
            console.log(`Reading pagelist from: ${this.pagelistPath}`);

            // Read the original pagelist
            const pagelist = await this.readPagelist();
            
            // Process each slide
            const processedSlides = await this.processSlides(pagelist);

            // Create the output object
            const output = {
                slides: processedSlides
            };

            // Write the result
            await fs.writeFile(this.outputPath, JSON.stringify(output, null, 2), 'utf8');
            
            console.log(`✓ Word alignment completed!`);
            console.log(`✓ Output written to: ${this.outputPath}`);
            console.log(`✓ Processed ${processedSlides.length} slides`);

            // Summary
            const totalWords = processedSlides.reduce((sum, slide) => sum + slide.words.length, 0);
            const successfulSlides = processedSlides.filter(slide => slide.words.length > 0).length;
            
            console.log(`✓ Total words aligned: ${totalWords}`);
            console.log(`✓ Successful slides: ${successfulSlides}/${processedSlides.length}`);

        } catch (error) {
            console.error(`Error generating words.json: ${error.message}`);
            process.exit(1);
        }
    }
}

// Check if Gentle service is available
async function checkGentleService() {
    try {
        const response = await fetch('http://localhost:8765/', { method: 'GET' });
        return response.ok;
    } catch (error) {
        return false;
    }
}

// Main execution
async function main() {
    console.log('Word Alignment Generator');
    console.log('======================');

    // Check if Gentle service is running
    console.log('Checking Gentle service...');
    const isGentleRunning = await checkGentleService();
    
    if (!isGentleRunning) {
        console.error('❌ Gentle service is not running at http://localhost:8765/');
        console.log('Please start the Gentle Docker container first:');
        console.log('docker run -p 8765:8765 lowerquality/gentle');
        process.exit(1);
    }
    
    console.log('✓ Gentle service is running');

    const generator = new WordAlignmentGenerator();
    await generator.generateWordsJson();
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(error => {
        console.error('Unhandled error:', error);
        process.exit(1);
    });
}

export default WordAlignmentGenerator;
