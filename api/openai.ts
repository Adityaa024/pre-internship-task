import OpenAI from 'openai';

export default async function handler(req: any, res: any) {
  // Health check
  if (req.method === 'GET') {
    return res.status(200).json({
      configured: Boolean(process.env.OPENAI_API_KEY),
      provider: 'OpenAI',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY!,
    });

    const { messages } = req.body;

    const completion = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages,
      temperature: 0.7,
    });

    return res.status(200).json({
      reply: completion.choices[0].message.content,
    });
  } catch (error) {
    console.error('OpenAI error:', error);
    return res.status(500).json({ error: 'AI failed' });
  }
}
