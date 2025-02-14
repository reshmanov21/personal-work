#!/bin/bash

echo "Building Frontend .........."
sleep 3

# Building Project
echo "Running Pre-Build"
npm run prebuild:prod:sourcemap

if [ $? -eq 0 ]; then
        echo "Pre-Build Success"
else
        echo "Pre-Build Failed. Aborting the build process."
fi

echo "Running Build"
npm run build:prod:sourcemap

if [ $? -eq 0 ]; then
        echo "Project Build Successfully"
else
        echo "Build Failed. Aborting the build process."
fi

# Path where project build is present
PROJECT_BUILD_PATH="./dist/project-renaissance/"

# Build version
GIT_TAG=$(git describe --tags)

# Output Directory
ARTIFACTS_PATH="../../artifacts"

# Output file name
OUTPUT_FILE="${GIT_TAG}.zip"

# Zipping build
cd "${PROJECT_BUILD_PATH}"

mkdir -p "${ARTIFACTS_PATH}"

# Removing if file already exists
rm -f "${ARTIFACTS_PATH}/${OUTPUT_FILE}"

zip -r "${ARTIFACTS_PATH}/${OUTPUT_FILE}" .

echo "Artifact created: ${OUTPUT_FILE}"

