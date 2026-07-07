const http = require('http');
const fs = require('fs');
const path = require('path');
const { MongoClient } = require('mongodb');

const port = process.env.PORT || 3000;
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/';
const dbName = process.env.MONGODB_DB || 'resume_builder';
const collectionName = process.env.MONGODB_COLLECTION || 'drafts';

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain',
};

let client;
let db;

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';

    req.on('data', (chunk) => {
      body += chunk;
    });

    req.on('end', () => {
      if (!body) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(new Error('Invalid JSON body'));
      }
    });

    req.on('error', reject);
  });
}

async function connectToMongo() {
  if (db) return db;

  try {
    client = await MongoClient.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    db = client.db(dbName);
    console.log(`MongoDB connected to ${dbName}`);
    return db;
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    return null;
  }
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.url === '/api/drafts' && req.method === 'POST') {
      const draft = await readJsonBody(req);
      const database = await connectToMongo();

      if (!database) {
        return sendJson(res, 503, {
          error: 'MongoDB is not available. Start MongoDB and set MONGODB_URI.',
        });
      }

      const result = await database.collection(collectionName).insertOne({
        ...draft,
        createdAt: new Date().toISOString(),
      });

      return sendJson(res, 201, { success: true, insertedId: result.insertedId });
    }

    if (req.url === '/api/drafts' && req.method === 'GET') {
      const database = await connectToMongo();
      if (!database) {
        return sendJson(res, 503, {
          error: 'MongoDB is not available. Start MongoDB and set MONGODB_URI.',
        });
      }

      const drafts = await database.collection(collectionName).find({}).sort({ createdAt: -1 }).limit(5).toArray();
      return sendJson(res, 200, { drafts });
    }

    let filePath = req.url === '/' ? '/index.html' : req.url;
    filePath = decodeURIComponent(filePath);

    const fullPath = path.resolve(__dirname, '.' + filePath);

    if (!fullPath.startsWith(path.resolve(__dirname))) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      return res.end('403 Forbidden');
    }

    fs.readFile(fullPath, (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        return res.end('404 File Not Found');
      }

      const ext = path.extname(fullPath).toLowerCase();
      const contentType = mimeTypes[ext] || 'application/octet-stream';

      res.writeHead(200, {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache',
      });

      res.end(data);
    });
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('500 Server Error');
  }
});

connectToMongo().catch(() => {});

server.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
  console.log(`MongoDB URI: ${mongoUri}`);
});
