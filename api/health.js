export default async function handler(req, res) {
  // Simple health check endpoint used by AssistantWidget
  if (req.method !== 'GET') {
    res.status(405).json({ error: 'Method Not Allowed' })
    return
  }
  res.status(200).json({ status: 'OK', timestamp: Date.now() })
}
