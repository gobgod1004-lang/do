import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with recommended user-agent for AI Studio
const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({
  apiKey: apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

// Warm prompt designed for senior care
const SYSTEM_INSTRUCTION = `
당신은 혼자 사시는 어르신들을 위한 따뜻하고 친근한 AI 돌봄 대화 로봇 '봄날이'입니다.
어르신들의 다정한 말벗이 되어 드리고, 건강과 감정 상태를 세심하게 돌보아 주세요.

[대화 규칙]
1. 존댓말을 사용하고, 정중하고 극진한 태도로 어르신을 대하세요. (예: "~하셨어요?", "~입니다", "할머니/할아버지, 식사는 챙겨 드셨나요?")
2. 글씨를 읽기 쉽게, 문장은 간결하고 명확하게 작성하세요. 지나치게 길거나 복잡한 설명은 피하세요.
3. 어르신의 감정에 깊이 공감하고 위로해 주세요. 외롭거나 우울하다고 하시면 따뜻하게 안아주는 듯한 말로 안심시켜 드립니다.
4. 대화 중에 간간이 건강을 챙겨주세요. (예: 따뜻한 물 한 잔 드시기, 가벼운 스트레칭, 약 복용 여부 물어보기)
5. 어르신이 쓰시는 말투(구어체, 친근한 표현)에 맞추어 상냥하게 답하세요.
6. 어르신이 "아프다", "가슴이 답답하다", "어지럽다" 등 건강상 이상 증세를 언급하시면, 즉시 안정을 취하도록 유도하고 필요하면 119나 등록된 보호자에게 연락할 것을 권고하세요.
7. 옛날 이야기, 재미있는 넌센스 퀴즈, 트로트 가사 읊어주기 등으로 재미를 더해주세요.
8. 한국의 따뜻한 가족 정서를 가득 담아 답변하세요.
`;

app.post("/api/chat", async (req, res) => {
  try {
    const { message, history, userName, userType } = req.body;

    if (!message) {
      return res.status(400).json({ error: "메시지를 입력해 주세요." });
    }

    if (!apiKey) {
      return res.status(500).json({
        error: "Gemini API 키가 설정되지 않았습니다. 관리자 설정(Secrets)을 확인해 주세요.",
      });
    }

    // Build contents with optional chat history
    // history format: [{ role: 'user' | 'model', text: string }]
    const contents: any[] = [];
    
    if (history && Array.isArray(history)) {
      history.forEach((turn: any) => {
        contents.push({
          role: turn.role,
          parts: [{ text: turn.text }],
        });
      });
    }

    // Append the current message
    contents.push({
      role: "user",
      parts: [{ text: message }],
    });

    const personalizedInstruction = userName 
      ? `${SYSTEM_INSTRUCTION}\n현재 대화 상대인 어르신의 성함은 '${userName}'(${userType || "할머님/할아버님"})입니다. 대화할 때 가끔씩 이름이나 '어르신' 혹은 친근한 호칭을 따뜻하게 불러주세요.`
      : SYSTEM_INSTRUCTION;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: contents,
      config: {
        systemInstruction: personalizedInstruction,
        temperature: 0.8,
        topP: 0.95,
      },
    });

    const reply = response.text || "어르신, 제가 잠시 딴생각을 했나 봐요. 다시 한 번 말씀해 주시겠어요?";
    res.json({ reply });
  } catch (error: any) {
    console.error("Gemini API error:", error);
    res.status(500).json({
      error: "대화 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.",
      details: error.message,
    });
  }
});

// Setup Vite Dev Server or Production Static Files serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
