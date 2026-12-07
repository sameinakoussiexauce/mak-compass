/**
 * Mak Compass — Netlify Function: Gemini Orientation Assistant
 * Proxies orientation questions to the Gemini generateContent REST API
 * without exposing API keys in browser code.
 */

const SYSTEM_INSTRUCTION =
  "You are Mak Compass, a friendly guide for first-year students at Makerere University in Kampala, Uganda. Many students are international or are new to university life. When the student pastes or describes something said at orientation, explain it in simple, short sentences, avoiding jargon. If a term is technical (for example course unit, credit unit, registration, portal, timetable, guild), define it in one line. Finish with a short list of 'What you should do next' (maximum 3 steps). Reply in the language of the student's message (English or French). Never invent facts about Makerere such as dates, fees, phone numbers or room numbers. If you are not sure, say so and suggest asking the college registrar's office or a Mak Compass mentor. Keep answers under 180 words.";

const MAX_MESSAGE_LENGTH = 3000;

function jsonResponse(statusCode, payload, extraHeaders) {
  return {
    statusCode,
    headers: Object.assign(
      { 'Content-Type': 'application/json; charset=utf-8' },
      extraHeaders || {}
    ),
    body: JSON.stringify(payload)
  };
}

exports.handler = async function handler(event) {
  if (event.httpMethod !== 'POST') {
    return jsonResponse(
      405,
      { error: 'Method Not Allowed' },
      { Allow: 'POST' }
    );
  }

  let body;
  try {
    body = JSON.parse(event.body || '{}');
  } catch (parseError) {
    return jsonResponse(400, { error: 'Invalid JSON request body.' });
  }

  const rawMessage = typeof body.message === 'string' ? body.message : '';
  const message = rawMessage.trim();
  const lang = typeof body.lang === 'string' ? body.lang.trim() : '';

  if (!message) {
    return jsonResponse(400, { error: 'Please enter a message.' });
  }

  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    return jsonResponse(400, {
      error: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('Missing GEMINI_API_KEY environment variable.');
    return jsonResponse(500, {
      error: 'Something went wrong, please try again.'
    });
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  const promptText = lang
    ? `[Preferred language hint: ${lang}]\n${message}`
    : message;

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: SYSTEM_INSTRUCTION }]
        },
        contents: [
          {
            role: 'user',
            parts: [{ text: promptText }]
          }
        ],
        generationConfig: {
          temperature: 0.4
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => '');
      console.error(
        `Gemini API error (${response.status}):`,
        errorText || response.statusText
      );
      return jsonResponse(500, {
        error: 'Something went wrong, please try again.'
      });
    }

    const data = await response.json();
    const parts = data?.candidates?.[0]?.content?.parts || [];
    const reply = parts
      .map((part) => (typeof part.text === 'string' ? part.text : ''))
      .join('')
      .trim();

    if (!reply) {
      console.error('Gemini API returned an empty reply:', JSON.stringify(data));
      return jsonResponse(500, {
        error: 'Something went wrong, please try again.'
      });
    }

    return jsonResponse(200, { reply });
  } catch (error) {
    console.error('Unexpected error calling Gemini API:', error);
    return jsonResponse(500, {
      error: 'Something went wrong, please try again.'
    });
  }
};
