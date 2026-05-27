# OMR Exam Detection System

An automated OMR exam grading system powered by AI (YOLO + Typhoon OCR).

## Requirements

1. Docker / Docker Desktop
2. 15-20 GB of available disk space

## How to Run

1. Go to [https://playground.opentyphoon.ai/settings/api-key](https://playground.opentyphoon.ai/settings/api-key), sign up, and generate an API key. Copy and paste your key into the `docker-compose.yml` file on line 30: `TYPHOON_OCR=your_api_key_here`.
2. Run the following command to build and start the containers:
   ```bash
   docker compose up --build
