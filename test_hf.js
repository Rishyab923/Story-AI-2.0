const fetch = require('node-fetch');

async function test() {
    const res = await fetch('https://router.huggingface.co/hf-inference/models/facebook/musicgen-small', {
        method: 'POST',
        headers: {
            'Authorization': 'Bearer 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',
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({inputs: 'fast upbeat background music'})
    });
    console.log(res.status);
    const text = await res.text();
    console.log(text.substring(0, 100));
}

test();
