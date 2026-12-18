const express = require('express');
const fs = require('fs');
const path = require('path');
const config = require('./settings/config.json');
const apikey = require('./function/apikey');

const app = express();
const PORT = process.env.PORT || config.port;

app.set('json spaces', 2);
app.set('trust proxy', true);
app.disable('x-powered-by');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use((req, res, next) => {
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    const isObject = body !== null && typeof body === 'object' && !Array.isArray(body);
    return originalJson(isObject ? { creator: config.creator, ...body } : body);
  };
  next();
});

function loadEndpoints() {
  const apiDir = path.join(__dirname, 'api');
  let loaded = 0;
    const apiApp = Object.create(app);
  ['get', 'post', 'put', 'delete', 'patch', 'all'].forEach((method) => {
    apiApp[method] = (routePath, ...handlers) => {
      if (routePath.startsWith('/api')) {
        return app[method](routePath, apikey, ...handlers);
      }
      return app[method](routePath, ...handlers);
    };
  });
  try {
    const categories = fs.readdirSync(apiDir, { withFileTypes: true }).filter((entry) => entry.isDirectory());
    categories.forEach((category) => {
      const categoryPath = path.join(apiDir, category.name);
      const files = fs.readdirSync(categoryPath).filter((file) => file.endsWith('.js'));
      files.forEach((file) => {
        const filePath = path.join(categoryPath, file);
        try {
          const route = require(filePath);
          if (typeof route !== 'function') {
            throw new Error('module.exports harus berupa function (app)');
          }
          route(apiApp);
          loaded++;
          console.log(`[LOADER] OK     -> api/${category.name}/${file}`);
        } catch (err) {
          console.error(`[LOADER] GAGAL  -> api/${category.name}/${file} : ${err.message}`);
        }
      });
    });
  } catch (err) {
    console.error(`[LOADER] Folder api tidak dapat dibaca : ${err.message}`);
  }
  console.log(`[LOADER] Total endpoint aktif: ${loaded}`);
}
loadEndpoints();



// Routes Halaman
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'pages', 'dashboard', 'index.html'));
});

app.post('/endpoints', (req, res) => {
  res.sendFile(path.join(__dirname, 'list', 'endpoints.json'));
});

app.get('/404', (req, res) => {
  res.status(404).sendFile(path.join(__dirname, 'pages', '404', '404.html'));
});


// Handler 404
app.use((req, res) => {
  res.redirect('/404'); 
});

// Handler Error Server
app.use((err, req, res, next) => {
  console.error(`[ERROR] ${req.method} ${req.originalUrl}`);
  console.error(err.stack || err);
  if (res.headersSent) return next(err);
  res.status(err.status || 500).json({
    status: false,
    message: process.env.NODE_ENV === 'production' ? 'Terjadi kesalahan pada server.' : err.message
  });
});

process.on('unhandledRejection', (reason) => {
  console.error('[PROCESS] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[PROCESS] Uncaught Exception:', err);
});

if (require.main === module) {
  const server = app.listen(PORT, () => {
    console.log(`[SERVER] ${config.name} v${config.version} berjalan di http://localhost:${PORT}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`[SERVER] Port ${PORT} sudah digunakan. Ganti PORT lalu jalankan ulang.`);
    } else {
      console.error('[SERVER] Gagal menyalakan server:', err);
    }
    process.exit(1);
  });
}

module.exports = app;