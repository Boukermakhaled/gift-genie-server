import express from "express";
import OpenAI from "openai";
import dotenv from 'dotenv'
import cors from 'cors'
dotenv.config()
const app = express();
app.use(express.json());

const corsOptions = {
  origin : process.env.FRONTEND_URL
}

app.use(cors(corsOptions))
// Initialize an OpenAI client for your provider using env vars
const openai = new OpenAI({
  apiKey: process.env.VITE_AI_KEY,
  baseURL:process.env.VITE_AI_URL,
});

// Initialize messages array with system prompt
const messages = [
  {
    role: "system",
    content: `You are the Gift Genie. if the user request not clear as a gift apologize and don't asnewer

You generate gift ideas that feel thoughtful, specific, and genuinely useful.
Your output must be in structured Markdown.
Do not write introductions or conclusions.
Start directly with the gift suggestions.

Each gift must:
- Have a clear heading
- Include a short explanation of why it works

If the user mentions a location, situation, or constraint,
adapt the gift ideas and add another short section 
under each gift that guides the user to get the gift in that 
constrained context.

After the gift ideas, include a section titled "Questions for you"
with clarifying questions that would help improve the recommendations.`,
  },
];

// Challenge: See challenge.md for instructions
app.post("/api/gift", async (req, res) => {
   // TODO: Step 2 — extract userPrompt from req.body and add to messages
const userPrompt = req.body.userPrompt
messages.push({role:'user', content: userPrompt})
if (!userPrompt) {
    return res.status(400).json({ error: "No prompt provided" });
  }
try{
const response = await openai.chat.completions.create({
  model: process.env.VITE_AI_MODEL,
  messages
})
// 1. استخراج النص الصحيح من استجابة OpenAI
  const outputText = response.choices[0].message.content;
  console.log(outputText);

  res.status(200).json({suggestions: outputText});
  }
  catch(err){
  res.send(err)
  return res.status(500).json({ message: `It's not you, it's us. 
    Something went wrong on the server` })
  }
  // TODO: Step 3 — send chat completions request
  // TODO: Step 4 — extract content and send back as JSON
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
