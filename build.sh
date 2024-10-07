#!/bin/bash

echo "Building Frontend .........."
sleep 3

# Building Project
echo "Running Pre-Build"
npm run prebuild:prod

if [ $? -eq 0 ]; then
<<<<<<< HEAD
	echo "Pre-Build Success"
else
	echo "Pre-Build Failed. Aborting the build process."
=======
        echo "Pre-Build Success"
else
        echo "Pre-Build Failed. Aborting the build process."
>>>>>>> develop-bjs
fi

echo "Running Build"
npm run build:prod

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

# Removing if file already exists
rm -f "${ARTIFACTS_PATH}/${OUTPUT_FILE}"

# Zipping build
cd "${PROJECT_BUILD_PATH}"
zip -r "${ARTIFACTS_PATH}/${OUTPUT_FILE}" .

echo "Artifact created: ${OUTPUT_FILE}"

read -p "Generate deployment instructions ? (Press enter directly to exit): " response
if [[ -z "$response" ]]; then
        echo "Deployment instructions not required. Exiting ...."
        exit 0
fi

echo "Generating deployment instructions....."
read -p "Enter environment name (dev||stg||prd): " environment
if [[ -z "$environment" ]]; then
        echo "Environment not provided. Exiting ...."
        exit 0
fi

read -p "Enter client id: " client_id
if [[ -z "$client_id" ]]; then
        echo "Client id not provided. Exiting ...."
        exit 0
fi

read -p "Enter artifact directory path: " artifact_directory
if [[ -z "$artifact_directory" ]]; then
        echo "Artifact directory is not provided. Exiting ...."
        exit 0
fi

link_name="/opt/247ci-${client_id}-${environment}-frontend"

read -p "Enter output of command `` readlink -f ${link_name} ``: " latest_build
if [[ -z "$latest_build" ]]; then
        echo "Latest build path is not provided. Exiting ...."
        exit 0
fi

tmp_file=$(mktemp)
folder_name="/opt/247ci-${client_id}-${environment}-frontend-${GIT_TAG}"
echo "##=========================">"${tmp_file}"
echo "#">>"${tmp_file}"
echo "mkdir ${folder_name}">>"${tmp_file}"
echo "cp ${artifact_directory}/${OUTPUT_FILE} ${folder_name}">>"${tmp_file}"
echo "unzip ${folder_name}/${OUTPUT_FILE} -d ${folder_name}">>"${tmp_file}"
echo "rm -f ${folder_name}/appsettings.json">>"${tmp_file}"
echo "cp ${latest_build}/appsettings.json ${folder_name}/">>"${tmp_file}"
echo "chown -R nginx:nginx  ${folder_name}">>"${tmp_file}"
echo "chmod -R 775 ${folder_name}">>"${tmp_file}"
echo "ln -sfn ${folder_name} ${link_name}">>"${tmp_file}"
echo "#">>"${tmp_file}"
echo "##=========================">>"${tmp_file}"

echo "File name: ${tmp_file}"
