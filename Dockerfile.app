FROM node:20-slim
# Install Python and system dependencies for OpenCV
RUN apt-get update && apt-get install -y \
    python3 \
    python3-pip \
    python3-dev \
    build-essential \
    libgomp1 \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender1 \
    libgl1 \
    \
    ffmpeg \
    libavcodec-extra \
    && rm -rf /var/lib/apt/lists/*
WORKDIR /app
# Copy package files
COPY package*.json ./
COPY requirements.txt ./
# Install Node.js dependencies
RUN npm ci
# Install Python dependencies
RUN pip3 install --break-system-packages --no-cache-dir -r requirements.txt
# Copy application code
COPY . .
# Build Next.js app
RUN npm run build
# Create uploads directory
RUN mkdir -p /app/public/uploads
EXPOSE 3000
CMD ["npm", "start"]
