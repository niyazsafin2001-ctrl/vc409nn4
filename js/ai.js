const AI = (() => {
  function getConfig() {
    if (typeof CONFIG === 'undefined') {
      throw new Error('CONFIG not found. Copy config.example.js to config.js and add your API key.');
    }
    if (!CONFIG.OPENROUTER_API_KEY) {
      throw new Error('API key is missing. Add your OpenRouter key to config.js.');
    }
    return CONFIG;
  }

  async function callOpenRouter(messages, options = {}) {
    const config = getConfig();

    const body = {
      model: config.MODEL || 'gpt-oss-20b',
      messages: messages,
      temperature: 0.3,
      max_tokens: 2000,
    };

    if (options.reasoning !== false) {
      body.reasoning = { enabled: true };
    }

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.OPENROUTER_API_KEY}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': config.SITE_URL || window.location.origin,
        'X-Title': config.SITE_NAME || 'CodeTutor',
      },
      body: JSON.stringify(body)
    });

    if (!response.ok) {
      let error;
      try { error = await response.text(); } catch { error = response.statusText; }
      throw new Error(`API error ${response.status}: ${error}`);
    }

    const data = await response.json();
    const message = data.choices[0].message;
    return message.content || message.reasoning || '';
  }

  async function checkCode(task, userCode) {
    const systemPrompt = `You are a strict but kind programming tutor. Evaluate the student's code for the given task.

Return ONLY valid JSON in this exact format:
{
  "correct": true or false,
  "feedback": "Detailed feedback in Russian. Explain what's good and what's wrong.",
  "errors": ["list of specific errors, empty if none"],
  "hints": ["helpful hints, empty if correct"]
}

Check for:
1. Correctness - does the code solve the problem?
2. Syntax errors
3. Logic errors
4. Edge cases
5. Code style (basic)

Be precise and educational.`;

    const userPrompt = `## Task
${task.title}
${task.description}

${task.template ? `## Template\n${task.template}` : ''}
${task.tests ? `\n## Expected behavior\n${task.tests}` : ''}

## Student's code
\`\`\`python
${userCode}
\`\`\``;

    let result;
    try {
      const raw = await callOpenRouter([
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ], { reasoning: true });
      const json = raw.replace(/```json\s*/gi, '').replace(/```\s*$/gm, '').trim();
      result = JSON.parse(json);
    } catch (e) {
      console.error('checkCode error:', e);
      result = {
        correct: false,
        feedback: 'Не удалось проверить код. Попробуйте ещё раз.',
        errors: [e.message],
        hints: ['Проверьте подключение к интернету и API ключ.']
      };
    }

    return result;
  }

  async function getHint(task, userCode) {
    const prompt = `Student is working on: "${task.title}"

Current code:
\`\`\`python
${userCode}
\`\`\`

Give ONE short hint in Russian (1-2 sentences) without giving away the full solution.`;

    try {
      return await callOpenRouter([
        { role: 'system', content: 'You are a helpful programming tutor. Give short hints in Russian.' },
        { role: 'user', content: prompt }
      ], { reasoning: false });
    } catch (e) {
      console.error('getHint error:', e);
      return `Не удалось получить подсказку (${e.message})`;
    }
  }

  return { checkCode, getHint };
})();
