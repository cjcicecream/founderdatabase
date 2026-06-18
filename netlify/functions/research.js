// netlify/functions/research.js
const fetch = require('node-fetch');

exports.handler = async (event) => {
  // Only allow POST requests
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method not allowed' };
  }

  try {
    const { description } = JSON.parse(event.body);
    const apiKey = process.env.ANTHROPIC_API_KEY;

    if (!apiKey) {
      return { statusCode: 500, body: JSON.stringify({ error: 'API key not configured' }) };
    }

    // Call Claude to research founders matching the description
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',
        max_tokens: 4096,
        messages: [
          {
            role: 'user',
            content: `Research founders matching this description: "${description}". Return a JSON array of founders with: name, founder names, founded year, sector, momentum (declining/flat/growing/surging), flagged (boolean for transparency red flags), track (first-time/failed/modest/grew/exited), exec (0-100), applied (0-100), team (boolean if co-founded), edu (T1/T2/other), employer (Top/Mid/other), tech (boolean for CS/Eng), exp (years), and summary. Only include founders with known, verifiable information.`,
          },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return { statusCode: 500, body: JSON.stringify({ error: data.error || 'Claude API error' }) };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ result: data.content[0].text }),
    };
  } catch (error) {
    return { statusCode: 500, body: JSON.stringify({ error: error.message }) };
  }
};
