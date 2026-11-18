
const BREVO_API_URL = 'https://api.brevo.com/v3/smtp/email'

export const sendEmail = async ({ to, subject, html }) => {
    try {
        const apiKey = process.env.BREVO_API_KEY
        const senderEmail = process.env.BREVO_SENDER_EMAIL
        const senderName = process.env.BREVO_SENDER_NAME || 'Digital Gift Platform'

        if (!apiKey || !senderEmail) {
            throw new Error('Brevo email configuration is missing')
        }

        const response = await fetch(BREVO_API_URL, {
            method: 'POST',
            headers: {
                'accept': 'application/json',
                'api-key': apiKey,
                'content-type': 'application/json',
            },
            body: JSON.stringify({
                sender: {
                    name: senderName,
                    email: senderEmail,
                },
                to: [{ email: to }],
                subject,
                htmlContent: html,
            }),
        })

        const result = await response.json()

        if (!response.ok) {
            throw new Error(result.message || 'Email sending failed')
        }

        return result

    } catch (error) {
        console.error('Email Service Error:', error.message)
        throw error
    }
}
