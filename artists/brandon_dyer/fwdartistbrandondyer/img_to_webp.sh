#!/bin/bash

# Image to WebP Converter
# Usage: ./img_to_webp.sh input_image [quality] [output_name]
# Quality: 0-100 (default: 80)

# Check if input file is provided
if [ $# -eq 0 ]; then
    echo "Usage: $0 input_image [quality] [output_name]"
    echo "Example: $0 photo.jpg 85 converted_photo.webp"
    echo "Quality range: 0-100 (default: 80)"
    exit 1
fi

INPUT_FILE="$1"
QUALITY="${2:-80}"  # Default quality is 80
OUTPUT_FILE="$3"

# Check if input file exists
if [ ! -f "$INPUT_FILE" ]; then
    echo "Error: Input file '$INPUT_FILE' does not exist."
    exit 1
fi

# Generate output filename if not provided
if [ -z "$OUTPUT_FILE" ]; then
    # Get filename without extension and add .webp
    OUTPUT_FILE="${INPUT_FILE%.*}.webp"
fi

# Check if cwebp is available (Google's WebP encoder - recommended)
if command -v cwebp >/dev/null 2>&1; then
    echo "Converting '$INPUT_FILE' to '$OUTPUT_FILE' with quality $QUALITY using cwebp..."
    cwebp -q "$QUALITY" "$INPUT_FILE" -o "$OUTPUT_FILE"
    
    if [ $? -eq 0 ]; then
        echo "✓ Conversion successful: $OUTPUT_FILE"
        # Show file sizes
        ORIGINAL_SIZE=$(du -h "$INPUT_FILE" | cut -f1)
        WEBP_SIZE=$(du -h "$OUTPUT_FILE" | cut -f1)
        echo "Original size: $ORIGINAL_SIZE | WebP size: $WEBP_SIZE"
    else
        echo "✗ Conversion failed"
        exit 1
    fi

# Fallback to ImageMagick if cwebp is not available
elif command -v convert >/dev/null 2>&1; then
    echo "Converting '$INPUT_FILE' to '$OUTPUT_FILE' with quality $QUALITY using ImageMagick..."
    convert "$INPUT_FILE" -quality "$QUALITY" "$OUTPUT_FILE"
    
    if [ $? -eq 0 ]; then
        echo "✓ Conversion successful: $OUTPUT_FILE"
        # Show file sizes
        ORIGINAL_SIZE=$(du -h "$INPUT_FILE" | cut -f1)
        WEBP_SIZE=$(du -h "$OUTPUT_FILE" | cut -f1)
        echo "Original size: $ORIGINAL_SIZE | WebP size: $WEBP_SIZE"
    else
        echo "✗ Conversion failed"
        exit 1
    fi

else
    echo "Error: Neither cwebp nor ImageMagick's convert command found."
    echo "Please install one of the following:"
    echo "- Google WebP tools: apt install webp (Ubuntu/Debian) or brew install webp (macOS)"
    echo "- ImageMagick: apt install imagemagick (Ubuntu/Debian) or brew install imagemagick (macOS)"
    exit 1
fi