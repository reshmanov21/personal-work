#!/bin/bash

LOG_FILE=$(mktemp)
echo "Logging to temporary file: $LOG_FILE"

{
  # Function to handle errors
  error_handler() {
      echo "An error occurred. Exiting."
      exit 1
  }

  # Set up a trap to catch errors
  trap 'error_handler' ERR

  DIRECTORY="/opt"
  OP_FILE="frontend.zip"

  read -p "Enter environment: " ENVIRONMENT
  read -p "Enter ${OP_FILE} directory: " ARTIFACT_DIRECTORY
  read -p "Enter build name: " BUILD_NAME

  # Find all frontend deployments
  fe_deployments=$(find "$DIRECTORY" -maxdepth 1 -type l -name "247ci-*-${ENVIRONMENT}-frontend")

  # Check if symlink_list is empty
  if [[ -z "$fe_deployments" ]]; then
      echo "No matching deployments found. Exiting."
      exit 0
  fi

  for deployment in $fe_deployments; do
    echo "Found: ${deployment}"
    read -p "Perform deployment? (y/n): " user_input
    if [[ "$user_input" == "y" ]]; then
      echo "Making build directory..."
      folder_name="${deployment##*/}"
      folder_name="${folder_name}-${BUILD_NAME}"
      folder_name="${DIRECTORY}/${folder_name}"
      mkdir -p ${folder_name}
      echo "Copying build to directory..."
      cp "${ARTIFACT_DIRECTORY}/${OP_FILE}" ${folder_name}
      echo "Unzipping build..."
      unzip "${folder_name}/${OP_FILE}" -d ${folder_name}
      echo "Removing appsettings.json"
      rm -f "${folder_name}/appsettings.json"
      current_deployment=$(readlink -f ${deployment})
      echo "Copying appsettings.json from current deployment: ${current_deployment}"
      cp "${current_deployment}/appsettings.json" ${folder_name}
      echo "Changing ownership to nginx:nginx"
      chown -R nginx:nginx  ${folder_name}
      echo "Changing permission to 775"
      chmod -R 775 ${folder_name}
      echo "Changing symlink"
      ln -sfn ${folder_name} ${deployment}
    else
      echo "Skipping ..."
    fi
    echo ""
    echo ""
  done
} 2>&1 | tee -a "$LOG_FILE"

echo "Temporary log file saved at: $LOG_FILE"
