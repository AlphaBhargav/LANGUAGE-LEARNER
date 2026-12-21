
export default async function handler(req, res) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");

    if (req.method === "OPTIONS") {
        return res.status(200).end();
    }

    const endpoint = req.query.endpoint;

    if (!endpoint) {
        return res.status(400).json({ error: "Endpoint missing" });
    }

    if (
        !endpoint.startsWith("languages/") &&
        !endpoint.startsWith("submissions/")
    ) {
        return res.status(400).json({ error: "Invalid endpoint" });
    }

    try {
        const response = await fetch(
            `https://ce.judge0.com/${endpoint}`,
            {
                method: req.method,
                headers: {
                    "Content-Type": "application/json"
                },
                body: req.method === "POST"
                    ? JSON.stringify(req.body)
                    : undefined
            }
        );

        const data = await response.text();

        return res.status(response.status).send(data);

    } catch (error) {
        return res.status(500).json({
            error: "Judge0 connection failed",
            details: error.message
        });
    }
}
