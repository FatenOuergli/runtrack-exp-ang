const OLLAMA_BASE_URL = (
    process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434'
).replace(/\/+$/, '');

const OLLAMA_MODEL = process.env.OLLAMA_MODEL || 'qwen2.5-coder:3b';

async function generateChatCompletion(systemPrompt, userPrompt) {
    if (!systemPrompt || !userPrompt) {
        throw new Error('System and user prompts are required.');
    }

    try {
        const response = await fetch(`${OLLAMA_BASE_URL}/api/chat`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: OLLAMA_MODEL,
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    },
                    {
                        role: 'user',
                        content: userPrompt
                    }
                ],
                stream: false,
                format: 'json',
                options: {
                    temperature: 0.2
                }
            }),
            signal: AbortSignal.timeout(120000)
        });

        if (!response.ok) {
            throw new Error(`Ollama returned HTTP ${response.status}.`);
        }

        const result = await response.json();

        if (!result.message || typeof result.message.content !== 'string') {
            throw new Error('Invalid response received from Ollama.');
        }

        let parsedContent;

        try {
            parsedContent = JSON.parse(result.message.content);
        } catch {
            throw new Error('Ollama returned invalid JSON.');
        }

        if (
            parsedContent === null ||
            typeof parsedContent !== 'object' ||
            Array.isArray(parsedContent)
        ) {
            throw new Error('Ollama response must be a JSON object.');
        }

        return parsedContent;

    } catch (error) {
        if (error.name === 'TimeoutError' || error.name === 'AbortError') {
            throw new Error('Ollama request timed out.');
        }

        if (error.cause && error.cause.code === 'ECONNREFUSED') {
            throw new Error(
                'Cannot connect to Ollama. Make sure Ollama is running locally.'
            );
        }

        throw error;
    }
}

module.exports = {
    generateChatCompletion
};