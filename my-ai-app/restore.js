import fetch from 'node-fetch';

export default async function handler(req, res) {
    // CORS configuration for flexibility
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        return res.status(200).end();
    }

    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Bhai, sirf POST request chalegi!' });
    }

    const { image } = req.body;

    if (!image) {
        return res.status(400).json({ error: 'Photo missing hai!' });
    }

    try {
        const response = await fetch("https://queue.fastmail.com/api/predict/fal-ai/face-restoration", {
            method: "POST",
            headers: {
                "Authorization": `Key ${process.env.FAL_KEY}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ 
                image_url: image,
                arguments: {
                    upscale: 2 // Isse photo 2 guna zyada saaf hogi
                }
            }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.detail || 'FAL AI Error');
        }

        return res.status(200).json(data);

    } catch (error) {
        console.error("Server Error:", error);
        return res.status(500).json({ error: error.message });
    }
}

