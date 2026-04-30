import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON
  app.use(express.json());

  // Serve SW with correct headers for wide scope
  app.use((req, res, next) => {
    if (req.path.includes("sw.ts") || req.path.includes("sw.js")) {
      res.setHeader("Service-Worker-Allowed", "/");
    }
    next();
  });

  // API Route - Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // API Route - YouTube Search
  app.get("/api/youtube/search", async (req, res) => {
    const { q } = req.query;
    if (!q || typeof q !== "string") {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }

    try {
      console.log(`[YouTube Search] Server-side searching for: "${q}"`);
      const ytsModule = await import("yt-search");
      const yts = (ytsModule as any).default || ytsModule;
      const r = await yts(q);
      
      if (!r || !r.videos || r.videos.length === 0) {
        console.warn(`[YouTube Search] No videos found for: "${q}"`);
        return res.json([]);
      }

      const videos = r.videos.slice(0, 5).map((v: any) => ({
        id: v.videoId,
        title: v.title,
        thumbnail: v.thumbnail,
        description: v.description,
        channelTitle: v.author.name
      }));

      console.log(`[YouTube Search] Successfully found ${videos.length} videos.`);
      res.json(videos);
    } catch (error) {
      console.error("[YouTube Search] Server Error:", error);
      res.status(500).json({ 
        error: "Failed to search YouTube", 
        message: error instanceof Error ? error.message : String(error) 
      });
    }
  });

  // API Route - Proxy PDF for Offline Sync
  app.get("/api/proxy-pdf", async (req, res) => {
    const { url } = req.query;
    if (!url || typeof url !== "string") {
      return res.status(400).json({ error: "URL is required" });
    }

    try {
      console.log(`[Proxy PDF] Fetching: ${url}`);
      
      const urlObj = new URL(url);
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 45000); // 45s for slow gov servers

      let response: Response;
      try {
        const isNCERT = urlObj.hostname.includes('ncert.nic.in');
        
        response = await fetch(url, {
          redirect: 'follow',
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
            'Accept': 'application/pdf,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.9',
            'Referer': isNCERT ? 'https://ncert.nic.in/textbook.php' : urlObj.origin,
            'Origin': isNCERT ? 'https://ncert.nic.in' : urlObj.origin,
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        });
      } catch (fetchErr: any) {
        clearTimeout(timeoutId);
        if (fetchErr.name === 'AbortError') {
          return res.status(504).json({ error: "Source Timeout", details: "The study portal (NCERT) is taking too long. Try again in a moment." });
        }
        console.error(`[Proxy PDF] Fetch failed for ${url}:`, fetchErr.message);
        return res.status(502).json({ error: "Connection Reset", details: "The source server dropped the connection. This usually happens when educational portals are under high load." });
      } finally {
        clearTimeout(timeoutId);
      }

      if (response.status === 404) {
        return res.status(404).json({ error: "File Not Found", details: "This specific chapter PDF is currently unavailable at NCERT/Source." });
      }

      if (!response.ok) {
        const text = await response.text().catch(() => '');
        let errorMsg = `Source error (${response.status})`;
        if (text.toLowerCase().includes('cloudflare') || response.status === 403) {
          errorMsg = "Protected by automated bot challenges. Use 'Open in Browser' to solve it.";
        }
        return res.status(response.status).json({ error: "Access Denied", details: errorMsg });
      }

      const buffer = await response.arrayBuffer();
      const bytes = new Uint8Array(buffer);
      
      // Binary check
      const sig = [0x25, 0x50, 0x44, 0x46, 0x2D];
      let isPDF = false;
      for (let i = 0; i < Math.min(bytes.length, 1024); i++) {
        if (bytes[i] === sig[0] && bytes[i+1] === sig[1] && bytes[i+2] === sig[2] && bytes[i+3] === sig[3] && bytes[i+4] === sig[4]) {
          isPDF = true;
          break;
        }
      }

      if (!isPDF) {
        return res.status(422).json({ error: "Invalid Content", details: "The source returned a webpage or login portal instead of a PDF." });
      }

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader("Cache-Control", "public, max-age=86400");
      res.setHeader("Content-Length", bytes.length);
      return res.send(Buffer.from(buffer));
    } catch (error) {
      console.error("[Proxy PDF] Error:", error);
      res.status(500).json({ error: "Proxy internal failure" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Error starting server:", err);
});
