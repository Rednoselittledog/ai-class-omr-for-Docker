# ระบบ OMR Exam Detection

ระบบตรวจข้อสอบ OMR อัตโนมัติด้วย AI (YOLO + Typhoon OCR)

## requirements
1. Docker/ Docker Desktop
2. Disk space 15-20 GB

## วิธีรัน

1. เข้าเว็บ https://playground.opentyphoon.ai/settings/api-key สมัครแล้วนำ API key มาใส่ใน docker-compose ในบรรทัดที่ 30 TYPHOON_OCR=วาง key ตรงนี้
2. รัน docker compose up --build
