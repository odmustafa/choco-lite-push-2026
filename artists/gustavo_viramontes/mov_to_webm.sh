#!/bin/bash

# MOV to WebM Converter
# Usage: ./mov_to_webm.sh input_video [quality] [output_name]
# Quality: fast, medium, slow (default: medium)

# Check if input file is provided
if [ $# -eq 0 ]; then
    echo "Usage: $0 input_video [quality] [output_name]"
    echo "Example: $0 video.mov medium converted_video.webm"
    echo "Quality options: fast, medium, slow (default: medium)"
    exit 1
fi

INPUT_FILE="$1"
QUALITY="${2:-medium}"  # Default quality is medium
OUTPUT_FILE="$3"

# Check if input file exists
if [ ! -f "$INPUT_FILE" ]; then
    echo "Error: Input file '$INPUT_FILE' does not exist."
    exit 1
fi

# Check if ffmpeg is available
if ! command -v ffmpeg >/dev/null 2>&1; then
    echo "Error: ffmpeg not found."
    echo "Please install ffmpeg:"
    echo "- Ubuntu/Debian: apt install ffmpeg"
    echo "- macOS: brew install ffmpeg"
    echo "- Windows: Download from https://ffmpeg.org/download.html"
    exit 1
fi

# Generate output filename if not provided
if [ -z "$OUTPUT_FILE" ]; then
    # Get filename without extension and add .webm
    OUTPUT_FILE="${INPUT_FILE%.*}.webm"
fi

# Set encoding parameters based on quality
case $QUALITY in
    "fast")
        CRF="30"
        PRESET="fast"
        AUDIO_BITRATE="128k"
        echo "Using fast encoding (lower quality, faster conversion)..."
        ;;
    "medium")
        CRF="23"
        PRESET="medium"
        AUDIO_BITRATE="192k"
        echo "Using medium encoding (balanced quality and speed)..."
        ;;
    "slow")
        CRF="18"
        PRESET="slow"
        AUDIO_BITRATE="256k"
        echo "Using slow encoding (higher quality, slower conversion)..."
        ;;
    *)
        echo "Warning: Unknown quality '$QUALITY', using medium instead."
        CRF="23"
        PRESET="medium"
        AUDIO_BITRATE="192k"
        ;;
esac

echo "Converting '$INPUT_FILE' to '$OUTPUT_FILE'..."
echo "This may take a while depending on video length and quality settings..."

# Convert using VP9 codec for video and Opus for audio (modern WebM standard)
ffmpeg -i "$INPUT_FILE" \
    -c:v libvpx-vp9 \
    -crf "$CRF" \
    -preset "$PRESET" \
    -c:a libopus \
    -b:a "$AUDIO_BITRATE" \
    -y \
    "$OUTPUT_FILE"

# Check if conversion was successful
if [ $? -eq 0 ]; then
    echo "✓ Conversion successful: $OUTPUT_FILE"
    
    # Show file sizes and duration
    if command -v ffprobe >/dev/null 2>&1; then
        echo ""
        echo "File information:"
        ORIGINAL_SIZE=$(du -h "$INPUT_FILE" | cut -f1)
        WEBM_SIZE=$(du -h "$OUTPUT_FILE" | cut -f1)
        DURATION=$(ffprobe -v quiet -show_entries format=duration -of default=noprint_wrappers=1:nokey=1 "$INPUT_FILE" | cut -d. -f1)
        
        echo "Original size: $ORIGINAL_SIZE | WebM size: $WEBM_SIZE"
        echo "Duration: ${DURATION}s"
    else
        ORIGINAL_SIZE=$(du -h "$INPUT_FILE" | cut -f1)
        WEBM_SIZE=$(du -h "$OUTPUT_FILE" | cut -f1)
        echo "Original size: $ORIGINAL_SIZE | WebM size: $WEBM_SIZE"
    fi
else
    echo "✗ Conversion failed"
    exit 1
fi