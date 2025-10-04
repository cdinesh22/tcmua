export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method Not Allowed' })
    return
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    res.status(500).json({ error: 'OPENAI_API_KEY is not configured on the server' })
    return
  }

  try {
    const { question, lang } = req.body || {}
    if (!question || typeof question !== 'string') {
      res.status(400).json({ error: 'Missing question' })
      return
    }

    const system = [
      'You are a helpful assistant for a Temple & Pilgrimage Crowd Management website.',
      'Answer concisely and practically. If the question is about bookings, timings, waiting time, heatmaps, or site usage, give actionable steps.',
      'If needed, suggest navigating to pages like Book, Simulation, Heatmap, or Contact.',
      lang ? `User selected language: ${lang}. Prefer this language if possible.` : ''
    ].filter(Boolean).join('\n')

    const payload = {
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: question }
      ],
      temperature: 0.3,
      max_tokens: 400
    }

    const r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    })

    if (!r.ok) {
      const errText = await r.text().catch(() => '')
      res.status(r.status).json({ error: 'OpenAI API error', detail: errText })
      return
    }

    const data = await r.json()
    const text = data?.choices?.[0]?.message?.content?.trim() || 'Sorry, I could not generate a response.'
    res.status(200).json({ text })
  } catch (e) {
    res.status(500).json({ error: 'Assistant error', detail: e?.message || String(e) })
  }
}
