# Word Alignment Generator

This script processes the `pagelist.json` file and generates word-level timing information using the Gentle forced alignment service.

## Prerequisites

1. **Gentle Docker Container**: The script requires the Gentle forced alignment service running in a Docker container.

   ```bash
   # Start the Gentle service
   docker run -p 8765:8765 lowerquality/gentle
   ```

2. **Node.js Dependencies**: Install the required packages.

   ```bash
   npm install
   ```

## Usage

### Method 1: Using npm script (recommended)
```bash
npm run generate-words
```

### Method 2: Direct execution
```bash
node generate-words.js
```

## How it Works

1. **Reads Input**: The script reads the `public/pagelist.json` file
2. **Processes Each Slide**: For each slide in the pagelist:
   - Extracts the audio file path and text content
   - Creates a temporary transcript file
   - Sends both audio and transcript to the Gentle alignment service
   - Extracts word-level timing information from the response
3. **Generates Output**: Creates a `words.json` file with the original slide data plus a `words` array containing:
   - `word`: The individual word
   - `start`: Start time in seconds
   - `end`: End time in seconds

## Output Format

The generated `words.json` will have the following structure:

```json
{
  "slides": [
    {
      "image": "page1.png",
      "audio": "page1.mp3",
      "video": "page1.mp4",
      "videoStart": 4.2,
      "text": "Mya and Khita were ready to go...",
      "words": [
        {
          "word": "Mya",
          "start": 0.12,
          "end": 0.45
        },
        {
          "word": "and",
          "start": 0.50,
          "end": 0.65
        }
      ]
    }
  ]
}
```

## Troubleshooting

### Gentle Service Not Running
If you see the error "Gentle service is not running", make sure the Docker container is started:

```bash
docker run -p 8765:8765 lowerquality/gentle
```

### Audio File Not Found
Ensure all audio files referenced in `pagelist.json` exist in the `public/` directory.

### Alignment Failures
Some words may fail to align due to:
- Audio quality issues
- Mismatched text and audio content
- Background noise

Failed alignments will be logged, and the slide will still be included with an empty `words` array.

## Technical Details

- **Gentle API**: Uses the `/align` endpoint with multipart/form-data
- **Audio Format**: Supports MP3 files (as specified in pagelist.json)
- **Cleanup**: Temporary transcript files are automatically cleaned up
- **Error Handling**: Continues processing even if individual slides fail
- **Progress**: Shows real-time progress and summary statistics
