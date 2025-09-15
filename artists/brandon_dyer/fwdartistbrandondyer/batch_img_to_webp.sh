#!/bin/bash

# Batch Image to WebP Converter
# Usage: ./batch_img_to_webp.sh [directory] [quality] [recursive]
# directory: target directory (default: current directory)
# quality: 0-100 (default: 80)
# recursive: yes/no (default: no)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
IMG_TO_WEBP_SCRIPT="$SCRIPT_DIR/img_to_webp.sh"

# Check if the single image converter script exists
if [ ! -f "$IMG_TO_WEBP_SCRIPT" ]; then
    echo "Error: img_to_webp.sh not found in the same directory as this script."
    echo "Please make sure img_to_webp.sh is in: $SCRIPT_DIR"
    exit 1
fi

# Make sure the script is executable
chmod +x "$IMG_TO_WEBP_SCRIPT"

# Parse arguments
TARGET_DIR="${1:-.}"  # Default to current directory
QUALITY="${2:-80}"    # Default quality 80
RECURSIVE="${3:-no}"  # Default no recursion

# Validate directory
if [ ! -d "$TARGET_DIR" ]; then
    echo "Error: Directory '$TARGET_DIR' does not exist."
    exit 1
fi

echo "Batch converting images to WebP..."
echo "Directory: $TARGET_DIR"
echo "Quality: $QUALITY"
echo "Recursive: $RECURSIVE"
echo "----------------------------------------"

# Define supported image extensions
EXTENSIONS=("jpg" "jpeg" "png" "gif" "bmp" "tiff" "tif" "webp")

# Initialize counters
TOTAL_FILES=0
CONVERTED_FILES=0
FAILED_FILES=0

# Function to process a single file
process_file() {
    local file="$1"
    local relative_path="${file#$TARGET_DIR/}"
    
    echo "Processing: $relative_path"
    
    if "$IMG_TO_WEBP_SCRIPT" "$file" "$QUALITY"; then
        ((CONVERTED_FILES++))
    else
        echo "Failed to convert: $relative_path"
        ((FAILED_FILES++))
    fi
    echo ""
}

# Build find command based on recursion setting
if [ "$RECURSIVE" = "yes" ] || [ "$RECURSIVE" = "y" ]; then
    FIND_DEPTH=""
    echo "Searching recursively in subdirectories..."
else
    FIND_DEPTH="-maxdepth 1"
    echo "Searching only in target directory (no subdirectories)..."
fi

# Build the find expression for all extensions
FIND_EXPR=""
for ext in "${EXTENSIONS[@]}"; do
    if [ -n "$FIND_EXPR" ]; then
        FIND_EXPR="$FIND_EXPR -o"
    fi
    FIND_EXPR="$FIND_EXPR -iname \"*.$ext\""
done

# Find and process all image files
while IFS= read -r -d '' file; do
    # Skip if output file already exists
    output_file="${file%.*}.webp"
    if [ -f "$output_file" ]; then
        echo "Skipping $file (WebP already exists)"
        continue
    fi
    
    ((TOTAL_FILES++))
    process_file "$file"
    
done < <(eval "find \"$TARGET_DIR\" $FIND_DEPTH -type f \\( $FIND_EXPR \\) -print0")

# Print summary
echo "========================================"
echo "Batch conversion completed!"
echo "Total files found: $TOTAL_FILES"
echo "Successfully converted: $CONVERTED_FILES"
echo "Failed conversions: $FAILED_FILES"

if [ $FAILED_FILES -eq 0 ]; then
    echo "✓ All conversions successful!"
else
    echo "⚠ Some conversions failed. Check the output above for details."
fi

# Calculate space savings if possible
if command -v du >/dev/null 2>&1 && [ $CONVERTED_FILES -gt 0 ]; then
    echo ""
    echo "Calculating space usage..."
    
    # Find all WebP files that were just created
    WEBP_SIZE=0
    ORIGINAL_SIZE=0
    
    while IFS= read -r -d '' webp_file; do
        original_file="${webp_file%.*}"
        # Try different original extensions
        for ext in jpg jpeg png gif bmp tiff tif; do
            if [ -f "$original_file.$ext" ]; then
                original_file="$original_file.$ext"
                break
            fi
        done
        
        if [ -f "$original_file" ]; then
            webp_bytes=$(stat -f%z "$webp_file" 2>/dev/null || stat -c%s "$webp_file" 2>/dev/null || echo 0)
            original_bytes=$(stat -f%z "$original_file" 2>/dev/null || stat -c%s "$original_file" 2>/dev/null || echo 0)
            WEBP_SIZE=$((WEBP_SIZE + webp_bytes))
            ORIGINAL_SIZE=$((ORIGINAL_SIZE + original_bytes))
        fi
    done < <(find "$TARGET_DIR" $FIND_DEPTH -name "*.webp" -type f -print0)
    
    if [ $ORIGINAL_SIZE -gt 0 ]; then
        SAVINGS=$((ORIGINAL_SIZE - WEBP_SIZE))
        PERCENTAGE=$((SAVINGS * 100 / ORIGINAL_SIZE))
        echo "Original total size: $(numfmt --to=iec $ORIGINAL_SIZE)"
        echo "WebP total size: $(numfmt --to=iec $WEBP_SIZE)"
        echo "Space saved: $(numfmt --to=iec $SAVINGS) (${PERCENTAGE}%)"
    fi
fi