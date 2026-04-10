# Deployment Guide: Bairan Effect Video Automation

This guide explains how to deploy the Bairan Effect application to a production environment. 

## 🏗️ Hardware Requirements
Since video processing (FFmpeg) is CPU and RAM intensive:
- **CPU**: Minimum 2 cores (more = faster rendering)
- **RAM**: Minimum 2GB (4GB recommended for long videos)
- **Disk**: 5GB+ for temporary file processing

## ⚙️ Environment Configuration
Create a `.env` file in the root directory (based on `.env.example`):

```env
PORT=3001
STORAGE_URL=https://your-storage-api.com/upload # Optional: UI will use local serving if not set
```

## 🚀 Option 1: Docker (Recommended)
This is the easiest way to ensure all system dependencies (FFmpeg, ImageMagick) are correctly installed.

### 1. Build and Run locally
```bash
docker-compose up --build -d
```

### 2. Deploy to Cloud (Railway / Render / Fly.io)
1. **Push your code** to a GitHub repository.
2. **Connect your repository** to the platform.
3. **Railway/Render** will detect the `Dockerfile` automatically.
4. **Set Environment Variables** in the platform's dashboard.
5. **Add a disk volume** (Optional but recommended) to `/app/temp-requests` and `/app/public/outputs` if you want persistence.

---

## 🖥️ Option 2: VPS Manual Setup (Ubuntu/Debian)
If you are using a raw VPS like DigitalOcean, Linode, or AWS EC2.

### 1. Install System Dependencies
```bash
sudo apt update
sudo apt install -y ffmpeg unzip imagemagick nodejs npm
```

### 2. Clone and Install
```bash
git clone <your-repo-url>
cd bairaneffect
npm install
```

### 3. Setup Process Manager (PM2)
To keep the app running in the background:
```bash
sudo npm install -g pm2
pm2 start server.js --name "bairan-effect"
pm2 save
pm2 startup
```

---

## ⚠️ Critical Deployment Notes
1. **Timeouts**: Video processing can take 30-60 seconds. Ensure your reverse proxy (Nginx/Apache) has `proxy_read_timeout` set to at least `300s`.
2. **File Sizes**: Update Nginx `client_max_body_size` to `100M` to allow large video uploads.
3. **Security**: Ensure your `temp-requests` and `temp-uploads` directories have proper permissions, though the app cleans them up automatically.
