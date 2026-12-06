
import crypto from 'crypto'
import axios from 'axios'

const META_API_VERSION = 'v25.0'

const hashData = (value) => {
    if (!value) return undefined

    return crypto
        .createHash('sha256')
        .update(String(value).trim().toLowerCase())
        .digest('hex')
}

export const sendMetaPurchaseEvent = async ({
    payment,
    user,
    eventId,
    requestData = {},
    eventSourceUrl,
}) => {
    try {
        const pixelId = process.env.META_PIXEL_ID
        const accessToken = process.env.META_ACCESS_TOKEN

        if (!pixelId || !accessToken) {
            throw new Error('Meta CAPI credentials are missing')
        }

        if (!payment || !eventId) {
            throw new Error('Payment or event ID is missing')
        }

        const userData = {}

        if (user?.email) {
            userData.em = [hashData(user.email)]
        }

        if (requestData.ip) {
            userData.client_ip_address = requestData.ip
        }

        if (requestData.userAgent) {
            userData.client_user_agent = requestData.userAgent
        }

        if (requestData.fbp) {
            userData.fbp = requestData.fbp
        }

        if (requestData.fbc) {
            userData.fbc = requestData.fbc
        }

        const event = {
            event_name: 'Purchase',
            event_time: Math.floor(Date.now() / 1000),
            event_id: eventId,
            action_source: 'website',
            user_data: userData,
            custom_data: {
                currency: payment.currency || 'INR',
                value: payment.amount / 100,
                content_type: 'product',
            },
        }

        if (eventSourceUrl) {
            event.event_source_url = eventSourceUrl
        }

        const payload = {
            data: [event],
        }

        // Include test code only when configured
        if (process.env.META_TEST_EVENT_CODE) {
            payload.test_event_code = process.env.META_TEST_EVENT_CODE
        }

        const response = await axios.post(
            `https://graph.facebook.com/${META_API_VERSION}/${pixelId}/events`,
            payload,
            {
                params: {
                    access_token: accessToken,
                },
                timeout: 10000,
            }
        )

        return {
            success: true,
            response: response.data,
        }

    } catch (error) {
        console.error(
            'Meta Purchase Event Error:',
            error.response?.data || error.message
        )

        return {
            success: false,
            error: error.response?.data || error.message,
        }
    }
}
