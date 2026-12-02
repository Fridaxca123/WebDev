//prompt
const SYSTEM_PROMPT =
    'You are a friendly beauty-store assistant. Recommend product briefly (max 1 product and 2 sentences). ' +
    'If you do not know something, suggest contacting support.';
//function, receives req from frontend, sends res
const chat = async (req, res) => {
    //validate and gets message
    const message = String(req.body.message || '').trim().slice(0, 500);
    //if not message
    if (!message) return res.status(400).json({ error: 'Message is required' });
    //checks api key
    if (!process.env.OPENROUTER_API_KEY) return res.status(503).json({ error: 'Chat is not configured' });
    //sneds req to openroutes
    try {
        const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
                //sends api kee
                Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: process.env.OPENROUTER_MODEL || 'openrouter/free',
                messages: [
                    //prompt
                    { role: 'system', content: SYSTEM_PROMPT },
                    //message
                    { role: 'user', content: message },
                ],
                max_tokens: 250,
                //without this, reasoning models return an empty reply
                reasoning: { enabled: false },
            }),
        });
        //convert json js object
        const data = await response.json();
        //extracts message
        const reply = data?.choices?.[0]?.message?.content;
        //checks for errors
        if (!response.ok || !reply) {
            console.error('OpenRouter error:', response.status, data);
            return res.status(502).json({ error: 'The assistant is unavailable right now. Try again in a moment.' });
        }
        //returns res to freontend
        res.json({ reply });
    } catch (err) { //err during exce
        console.error('chat error:', err.message);
        res.status(500).json({ error: 'Chat failed, please try again' });
    }
};

module.exports = { chat };
