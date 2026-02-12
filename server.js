const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Create firmware storage directory
const FIRMWARE_DIR = path.join(__dirname, 'firmware-files');
if (!fs.existsSync(FIRMWARE_DIR)) {
  fs.mkdirSync(FIRMWARE_DIR, { recursive: true });
}

// Firmware Database
const firmwareDatabase = {
  devices: [
    {
      brand: 'FourFaith',
      models: [
        {
          model: 'F3946',
          type: 'Router',
          firmwares: [
            {
              version: 'v2.5.1',
              releaseDate: '2024-02-15',
              size: 47185920,
              sizeDisplay: '45 MB',
              fileType: '.bin',
              filename: 'FourFaith_F3946_v2.5.1.bin',
              changelog: [
                '5G network optimization',
                'Security patches',
                'Performance improvements'
              ],
              critical: false,
              downloadUrl: '/api/firmware/download/FourFaith_F3946_v2.5.1.bin'
            }
          ]
        }
      ]
    },
    {
      brand: 'Hikvision',
      models: [
        {
          model: 'DS-7616NI-K2',
          type: 'NVR',
          firmwares: [
            {
              version: 'V4.72.105',
              releaseDate: '2024-01-15',
              size: 131072000,
              sizeDisplay: '125 MB',
              fileType: '.dav',
              filename: 'Hikvision_DS-7616NI-K2_V4.72.105.dav',
              changelog: [
                'CRITICAL: Security fix',
                'AI motion detection',
                'H.265+ support'
              ],
              critical: true,
              downloadUrl: '/api/firmware/download/Hikvision_DS-7616NI-K2_V4.72.105.dav'
            }
          ]
        }
      ]
    }
  ]
};

// Root endpoint - welcome message
app.get('/', (req, res) => {
  res.json({
    message: 'Firmware Backend API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/api/health',
      database: '/api/firmware/database',
      checkUpdate: 'POST /api/firmware/check-update',
      download: '/api/firmware/download/:filename'
    }
  });
});


// API Endpoints

// 1. Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'Firmware Backend Server is running',
    version: '1.0.0'
  });
});

// 2. Get firmware database
app.get('/api/firmware/database', (req, res) => {
  console.log('📋 Database requested');
  res.json({
    success: true,
    data: firmwareDatabase,
    timestamp: new Date().toISOString()
  });
});

// 3. Check for updates
app.post('/api/firmware/check-update', (req, res) => {
  const { model, currentVersion } = req.body;
 
  console.log(`🔍 Checking updates for ${model}, current: ${currentVersion}`);
 
  let latestFirmware = null;
 
  for (const brand of firmwareDatabase.devices) {
    for (const device of brand.models) {
      if (device.model === model) {
        const firmwares = device.firmwares.sort((a, b) =>
          new Date(b.releaseDate) - new Date(a.releaseDate)
        );
       
        const latest = firmwares[0];
       
        if (latest.version !== currentVersion) {
          latestFirmware = {
            ...latest,
            brand: brand.brand,
            model: device.model
          };
        }
        break;
      }
    }
  }
 
  if (latestFirmware) {
    console.log(`✅ Update found: ${latestFirmware.version}`);
    res.json({
      success: true,
      updateAvailable: true,
      firmware: latestFirmware
    });
  } else {
    console.log('ℹ️ No updates available');
    res.json({
      success: true,
      updateAvailable: false,
      message: 'Firmware is up to date'
    });
  }
});

// 4. Download firmware (demo mode)
app.get('/api/firmware/download/:filename', (req, res) => {
  const { filename } = req.params;
 
  console.log(`📥 Download requested: ${filename}`);
 
  // For demo: send dummy data
  const dummyData = Buffer.alloc(1024 * 1024, 'FIRMWARE_DATA');
 
  res.setHeader('Content-Type', 'application/octet-stream');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', dummyData.length);
 
  // Simulate slow download
  let offset = 0;
  const chunkSize = 1024 * 100;
 
  const interval = setInterval(() => {
    if (offset >= dummyData.length) {
      clearInterval(interval);
      res.end();
      console.log(`✅ Download complete: ${filename}`);
      return;
    }
   
    const chunk = dummyData.slice(offset, offset + chunkSize);
    res.write(chunk);
    offset += chunkSize;
   
    const progress = Math.round((offset / dummyData.length) * 100);
    console.log(`📊 Download progress: ${progress}%`);
  }, 100);
});

// Start server
app.listen(PORT, '0.0.0.0', () => {
  console.log('');
  console.log('🚀 ========================================');
  console.log('🚀  Firmware Backend Server Started!');
  console.log('🚀 ========================================');
  console.log(`📡 Server: http://localhost:${PORT}`);
  console.log(`🏥 Health: http://localhost:${PORT}/api/health`);
  console.log(`📋 Database: http://localhost:${PORT}/api/firmware/database`);
  console.log('🚀 ========================================');
  console.log('');
}); 