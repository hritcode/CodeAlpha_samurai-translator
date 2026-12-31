
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { GoogleGenAI } from '@google/genai'

import path from 'node:path'
import { fileURLToPath } from 'node:url'

const currentFile = fileURLToPath(import.meta.url)
const currentDirectory = path.dirname(currentFile)

dotenv.config({
  path: path.resolve(currentDirectory, '../.env')
})

const app = express()
const PORT = process.env.PORT || 3001

app.use(cors())
app.use(express.json({ limit: '20kb' }))

const apiKey = process.env.GEMINI_API_KEY

const ai = apiKey ? new GoogleGenAI({ apiKey }) : null

app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    service: 'Samurai Translator'
  })
})

app.post('/api/translate', async (req, res) => {
  try {
    const { text, sourceLanguage, targetLanguage } = req.body

    if (!ai) {
      return res.status(503).json({
        error: 'Gemini API key is not configured on the server.'
      })
    }

    if (
      typeof text !== 'string' ||
      typeof sourceLanguage !== 'string' ||
      typeof targetLanguage !== 'string' ||
      !text.trim()
    ) {
      return res.status(400).json({
        error: 'Please provide text and both languages.'
      })
    }

    if (text.length > 5000) {
      return res.status(400).json({
        error: 'Text must be 5000 characters or fewer.'
      })
    }

    const prompt = `
You are a professional language translator.

Translate the following text from ${sourceLanguage} to ${targetLanguage}.

Rules:
- Return only the translated text.
- Preserve the original meaning and tone.
- Do not add explanations or introductions.
- Preserve names, numbers and formatting where possible.
- If the input is already in the target language, return it unchanged.

Text to translate:
${text}
`

//console.log('Testing Gemini primary model...')

console.log('Starting Samurai translation...')

const response = await ai.models.generateContent({
  model: 'gemini-3.5-flash-lite',
  contents: prompt,
  config: {
    abortSignal: AbortSignal.timeout(30000),
    maxOutputTokens: 2000
  }
})

console.log('Translation completed successfully!')

console.log('Gemini response received successfully!')

    const translation = response.text?.trim()

    if (!translation) {
      return res.status(502).json({
        error: 'The AI returned an empty translation.'
      })
    }

    return res.json({ translation })

  } catch (error) {
        console.error('FULL GEMINI ERROR:', error)
        return res.status(500).json({
        error: 'Translation failed.',
        details: error.message
        })
    }
})

app.listen(PORT, () => {
  console.log(`SAMURAI backend running at http://localhost:${PORT}`)
})
