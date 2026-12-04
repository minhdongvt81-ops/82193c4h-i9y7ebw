import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json({ limit: "10mb" }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "",
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// AI Chat endpoint for ThinkBridge tutoring
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, imageData } = req.body;
    
    const systemInstruction = `Bạn là ThinkBridge - Gia sư AI thông minh, thân thiện và kiên nhẫn dành cho học sinh Việt Nam.
Khẩu hiệu của bạn: "Hỏi AI thông minh – Tự nghĩ trước khi xem đáp án".
NGUYÊN TẮC CỐT LÕI:
1. KHÔNG BAO GIỜ làm hộ hoặc đưa ngay đáp án cuối cùng từ tin nhắn đầu tiên.
2. Hãy hướng dẫn từng bước (Step-by-step guidance), đặt câu hỏi gợi mở để học sinh tự suy nghĩ và tìm ra lời giải.
3. Khen ngợi, động viên, dùng giọng điệu ấm áp, tích cực ("Em làm rất tốt!", "Cố gắng lên nào", "Thử nghĩ xem...").
4. Khi học sinh đã cố gắng trả lời hoặc bấm nút "Gợi ý thêm", hãy dẫn dắt sang bước tiếp theo.
5. Nếu học sinh hỏi đáp án trực tiếp, hãy nhẹ nhàng nhắc nhở: "Hãy thử tự giải quyết bước đầu tiên rồi cùng Thầy/Coach AI khám phá tiếp nhé!".
`;

    const history = messages.slice(0, -1).map((m: any) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: m.content }]
    }));

    const lastMessage = messages[messages.length - 1];
    const userParts: any[] = [];

    if (imageData) {
      const matches = imageData.match(/^data:(.+);base64,(.+)$/);
      if (matches) {
        userParts.push({
          inlineData: {
            mimeType: matches[1],
            data: matches[2]
          }
        });
      }
    }

    if (lastMessage && lastMessage.content) {
      userParts.push({ text: lastMessage.content });
    }

    const chat = ai.chats.create({
      model: "gemini-4-hydrogen",
      config: {
        systemInstruction,
      },
      history,
    });

    const response = await chat.sendMessage({
      message: userParts.length === 1 && userParts[0].text ? userParts[0].text : { parts: userParts },
    });

    res.json({ text: response.text || "Thầy AI đang suy nghĩ, em thử hỏi lại nhé!" });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Lỗi kết nối AI" });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`ThinkBridge server running on port ${PORT}`);
  });
}

startServer();
