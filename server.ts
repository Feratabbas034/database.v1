import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import fs from "fs/promises";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, "db.json");

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize DB file if it doesn't exist
  try {
    await fs.access(DATA_FILE);
    console.log("Veritabanı dosyası yüklendi:", DATA_FILE);
  } catch {
    console.log("Veritabanı dosyası bulunamadı, oluşturuluyor...");
    await fs.writeFile(DATA_FILE, JSON.stringify({
      keys: [{ id: 'default', name: 'Varsayılan Anahtar', key: 'jk_live_demo_123', createdAt: new Date().toISOString(), lastUsed: 'Hiç' }],
      entries: [],
      logs: [],
      users: [
        { id: 'admin', email: 'jokerowners', role: 'admin', password: 'Feratabbas034@', plan: 'Enterprise', status: 'Aktif', createdAt: new Date().toISOString() }
      ]
    }, null, 2));
    console.log("Veritabanı dosyası oluşturuldu.");
  }

  const getDB = async () => {
    const data = JSON.parse(await fs.readFile(DATA_FILE, 'utf-8'));
    let changed = false;

    if (!data.logs) { data.logs = []; changed = true; }
    if (!data.entries) { data.entries = []; changed = true; }
    if (!data.keys) { 
      data.keys = [{ id: 'default', name: 'Varsayılan Anahtar', key: 'jk_live_demo_123', createdAt: new Date().toISOString(), lastUsed: 'Hiç' }];
      changed = true;
    }
    if (!data.users) {
      data.users = [
        { id: 'admin', email: 'jokerowners', role: 'admin', password: 'Feratabbas034@', plan: 'Enterprise', status: 'Aktif', createdAt: new Date().toISOString() }
      ];
      changed = true;
    }

    // Migration: if keys is still an array of strings, convert to objects
    if (data.keys.length > 0 && typeof data.keys[0] === 'string') {
      data.keys = data.keys.map((k: string) => ({
        id: Math.random().toString(36).substr(2, 9),
        name: 'Eski Anahtar',
        key: k,
        createdAt: new Date().toISOString(),
        lastUsed: 'Bilinmiyor'
      }));
      changed = true;
    }

    if (changed) {
      await fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2));
    }

    return data;
  };

  const saveDB = async (db: any) => await fs.writeFile(DATA_FILE, JSON.stringify(db, null, 2));

  const addLog = async (action: string, details: string) => {
    try {
      const db = await getDB();
      if (!db.logs) db.logs = [];
      db.logs.unshift({
        id: Math.random().toString(36).substr(2, 9),
        action,
        details,
        timestamp: new Date().toISOString()
      });
      if (db.logs.length > 50) db.logs.pop();
      await saveDB(db);
    } catch (err) {
      console.error("Log ekleme hatası:", err);
    }
  };

  app.use(express.json({ limit: '50mb' }));

  // API Routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Key Middleware
  const validateKey = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const key = req.headers['x-api-key'] as string;
    const db = await getDB();
    const keyExists = db.keys.some((k: any) => k.key === key);
    if (!key || !keyExists) {
      return res.status(401).json({ error: "Geçersiz veya eksik API anahtarı" });
    }
    
    // Update last used
    const keyIndex = db.keys.findIndex((k: any) => k.key === key);
    if (keyIndex !== -1) {
      db.keys[keyIndex].lastUsed = new Date().toISOString();
      await saveDB(db);
    }
    
    next();
  };

  // Public/Admin Auth (Simple for demo)
  app.post("/api/auth/login", async (req, res) => {
    const { username, password } = req.body;
    const db = await getDB();
    const user = db.users.find((u: any) => u.email === username && u.password === password);
    if (user) {
      const { password, ...userWithoutPass } = user;
      await addLog("Giriş", `${username} sisteme giriş yaptı.`);
      res.json({ success: true, user: userWithoutPass });
    } else {
      res.status(401).json({ error: "Geçersiz kullanıcı adı veya şifre" });
    }
  });

  app.post("/api/v1/store", validateKey, async (req, res) => {
    const { type, name, content } = req.body;
    if (!type || !name || !content) {
      return res.status(400).json({ error: "Gerekli alanlar eksik: type, name, content" });
    }

    const db = await getDB();
    const entry = {
      id: Math.random().toString(36).substr(2, 9),
      type,
      name,
      content,
      size: `${(JSON.stringify(content).length / 1024).toFixed(2)} KB`,
      createdAt: new Date().toISOString()
    };

    db.entries.push(entry);
    await saveDB(db);
    await addLog("Veri Kaydı", `${name} isimli veri kaydedildi.`);
    res.status(201).json({ success: true, data: entry });
  });

  app.get("/api/v1/entries", validateKey, async (req, res) => {
    const db = await getDB();
    res.json({ success: true, data: db.entries });
  });

  app.post("/api/v1/tts", validateKey, async (req, res) => {
    const { text, voice = 'Kore' } = req.body;
    if (!text) return res.status(400).json({ error: "Metin gerekli" });

    try {
      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voice },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        await addLog("TTS Talebi", `${text.substring(0, 20)}... metni seslendirildi.`);
        res.json({ success: true, audio: base64Audio });
      } else {
        res.status(500).json({ error: "Ses oluşturulamadı" });
      }
    } catch (err) {
      console.error("TTS Hatası:", err);
      res.status(500).json({ error: "Yapay zeka servisi hatası" });
    }
  });

  app.delete("/api/v1/entries/:id", validateKey, async (req, res) => {
    const db = await getDB();
    const initialLength = db.entries.length;
    const entry = db.entries.find((e: any) => e.id === req.params.id);
    db.entries = db.entries.filter((e: any) => e.id !== req.params.id);
    if (db.entries.length === initialLength) {
      return res.status(404).json({ error: "Veri bulunamadı" });
    }
    await saveDB(db);
    await addLog("Veri Silme", `${entry?.name || req.params.id} silindi.`);
    res.json({ success: true, message: "Veri silindi" });
  });

  app.get("/api/v1/stats", validateKey, async (req, res) => {
    const db = await getDB();
    res.json({
      success: true,
      data: {
        totalEntries: db.entries.length,
        totalKeys: db.keys.length,
        totalUsers: db.users.length,
        uptime: process.uptime(),
        storageUsed: `${(JSON.stringify(db).length / 1024).toFixed(2)} KB`,
        logs: db.logs || []
      }
    });
  });

  // API Key Management
  app.get("/api/keys", async (req, res) => {
    const db = await getDB();
    res.json({ success: true, data: db.keys });
  });

  app.post("/api/keys", async (req, res) => {
    const { name } = req.body;
    if (!name) return res.status(400).json({ error: "Anahtar ismi gerekli" });
    
    const db = await getDB();
    const newKey = {
      id: Math.random().toString(36).substr(2, 9),
      name,
      key: `jk_${Math.random().toString(36).substr(2, 12)}_${Math.random().toString(36).substr(2, 12)}`,
      createdAt: new Date().toISOString(),
      lastUsed: 'Hiç'
    };
    db.keys.push(newKey);
    await saveDB(db);
    await addLog("API Anahtarı Oluşturma", `${name} isimli yeni anahtar oluşturuldu.`);
    res.status(201).json({ success: true, data: newKey });
  });

  app.delete("/api/keys/:id", async (req, res) => {
    const db = await getDB();
    const key = db.keys.find((k: any) => k.id === req.params.id);
    if (!key) return res.status(404).json({ error: "Anahtar bulunamadı" });
    
    db.keys = db.keys.filter((k: any) => k.id !== req.params.id);
    await saveDB(db);
    await addLog("API Anahtarı Silme", `${key.name} isimli anahtar silindi.`);
    res.json({ success: true, message: "Anahtar silindi" });
  });

  // Admin User Management
  app.get("/api/admin/users", validateKey, async (req, res) => {
    const db = await getDB();
    res.json({ success: true, data: db.users });
  });

  app.post("/api/admin/users", validateKey, async (req, res) => {
    const { email, password, role, plan } = req.body;
    if (!email || !password) return res.status(400).json({ error: "E-posta ve şifre gerekli" });
    
    const db = await getDB();
    const newUser = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      password,
      role: role || 'user',
      plan: plan || 'Ücretsiz',
      status: 'Aktif',
      createdAt: new Date().toISOString()
    };
    db.users.push(newUser);
    await saveDB(db);
    await addLog("Kullanıcı Ekleme", `${email} yeni kullanıcı olarak eklendi.`);
    res.status(201).json({ success: true, data: newUser });
  });

  app.delete("/api/admin/users/:id", validateKey, async (req, res) => {
    const db = await getDB();
    const user = db.users.find((u: any) => u.id === req.params.id);
    if (!user) return res.status(404).json({ error: "Kullanıcı bulunamadı" });
    if (user.id === 'admin') return res.status(403).json({ error: "Ana yönetici silinemez" });
    
    db.users = db.users.filter((u: any) => u.id !== req.params.id);
    await saveDB(db);
    await addLog("Kullanıcı Silme", `${user.email} kullanıcısı silindi.`);
    res.json({ success: true, message: "Kullanıcı silindi" });
  });

  app.patch("/api/admin/users/:id", validateKey, async (req, res) => {
    const db = await getDB();
    const index = db.users.findIndex((u: any) => u.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Kullanıcı bulunamadı" });
    
    db.users[index] = { ...db.users[index], ...req.body };
    await saveDB(db);
    await addLog("Kullanıcı Güncelleme", `${db.users[index].email} bilgileri güncellendi.`);
    res.json({ success: true, data: db.users[index] });
  });

  app.delete("/api/admin/logs/clear", validateKey, async (req, res) => {
    const db = await getDB();
    db.logs = [];
    await saveDB(db);
    await addLog("Log Temizleme", "Tüm sistem logları temizlendi.");
    res.json({ success: true, message: "Loglar temizlendi" });
  });

  // API 404 Handler
  app.all("/api/*", (req, res) => {
    res.status(404).json({ error: `API rotası bulunamadı: ${req.method} ${req.url}` });
  });

  // Global Error Handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error("Sunucu Hatası:", err);
    if (req.url.startsWith('/api/')) {
      return res.status(500).json({ error: "Sunucu tarafında bir hata oluştu." });
    }
    next(err);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
