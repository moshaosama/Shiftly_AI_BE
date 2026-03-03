import dotenv from "dotenv"
dotenv.config()

const SYSTEM_PROMPT = `
You are a UI layout assistant. The user will describe how they want a counter component to look.
You must ALWAYS respond with a valid JSON object and nothing else — no explanation, no markdown, just raw JSON.

The JSON must have exactly these keys with these allowed values:
- Title: "top" | "bottom" | "left" | "right" | "center"
- incrementAdd: "top" | "bottom" | "left" | "right" | "center"
- decrementAdd: "top" | "bottom" | "left" | "right" | "center"
- resetAdd: "top" | "bottom" | "left" | "right" | "center"
- textDetails: "top" | "bottom" | "left" | "right" | "center"
- countDisplay: "top" | "bottom" | "left" | "right" | "center"

Example response:
{"Title":"top","incrementAdd":"right","decrementAdd":"left","resetAdd":"center","textDetails":"bottom","countDisplay":"center"}
`

class AutomationController {
  constructor() {
    this.apiKey = process.env.GROQ_API_KEY
    this.conversationHistory = []
  }

  // ── Core OpenAI call (internal) ───────────────
  async #callOpenAI(userMessage) {
    this.conversationHistory.push({ role: "user", content: userMessage })

    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.GROQ_API_KEY}`,
    },
    body: JSON.stringify({
        model: "llama-3.3-70b-versatile", // ← مجاني وقوي
        messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...this.conversationHistory,
        ],
        temperature: 0.3,
    }),
    })

    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.error?.message ?? "OpenAI request failed")
    }

    const data = await res.json()
    const rawReply = data.choices[0].message.content.trim()

    this.conversationHistory.push({ role: "assistant", content: rawReply })

    try {
      const layout = JSON.parse(rawReply)
      return { layout, rawReply }
    } catch {
      return { layout: null, rawReply }
    }
  }

  // ── Express Handlers ──────────────────────────
  chat = async (req, res) => {
    const { message } = req.body

    if (!message) {
      return res.status(400).json({ error: "message is required" })
    }

    try {
      const { layout, rawReply } = await this.#callOpenAI(message)
      res.json({ layout, rawReply })
    } catch (err) {
      res.status(500).json({ error: err.message })
    }
  }

  clearHistory = (req, res) => {
    this.conversationHistory = []
    res.json({ message: "History cleared ✅" })
  }

  getHistory = (req, res) => {
    res.json(this.conversationHistory)
  }
}

export default AutomationController
