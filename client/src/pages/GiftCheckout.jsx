
import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import api from '../services/api'

const GIFT_PRICE = 299 // Demo price; baad mein actual price set karenge

const loadRazorpayScript = () => {
    return new Promise((resolve) => {
        const existingScript = document.querySelector(
            'script[src="https://checkout.razorpay.com/v1/checkout.js"]'
        )

        if (existingScript && window.Razorpay) {
            resolve(true)
            return
        }

        const script = document.createElement('script')
        script.src = 'https://checkout.razorpay.com/v1/checkout.js'

        script.onload = () => resolve(true)
        script.onerror = () => resolve(false)

        document.body.appendChild(script)
    })
}

function GiftCheckout() {
    const location = useLocation()
    const navigate = useNavigate()

    const [paymentLoading, setPaymentLoading] = useState(false)
    const [paymentSuccess, setPaymentSuccess] = useState(false)
    const [shareUrl, setShareUrl] = useState('')

    const gift =
        location.state?.gift ||
        JSON.parse(sessionStorage.getItem('checkoutGift') || 'null')

    // Gift details
    const yourName = gift?.yourName || ''
    const recipientName = gift?.recipientName || ''
    const message = gift?.message || ''
    const birthdayDate = gift?.birthdayDate || ''
    const occasion =
        location.state?.occasion ||
        gift?.occasion ||
        {}

    const isAnniversary = gift?.previewPath === '/anniversary'
    // Identify Proposal template
    const isProposalTemplate = gift?.templateId === 'proposal'

    // Determine the correct preview route for each template
    const isSorryGarden = gift?.templateId === 'sorry-garden'
    const isBirthdaySpecialTemplate =
        gift?.templateId === 'birthday-special'

    const giftPreviewPath =
        gift?.previewPath ||
        (isProposalTemplate
            ? '/proposal'
            : isSorryGarden
                ? '/sorry-garden'
                : isBirthdaySpecialTemplate
                    ? '/birthday-special'
                    : isAnniversary
                        ? '/anniversary'
                        : '/birthday')

    // Cloudinary photo URLs
    const photos = gift?.photos || []

    const templateTitle = gift?.templateTitle || gift?.title || 'Personalized Gift'

    const giftPrice = gift?.price ?? GIFT_PRICE

    const templateThumbnail = gift?.thumbnail || ''

    // Format birthday date
    const formattedDate = birthdayDate
        ? new Date(birthdayDate).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        })
        : ''

    // Payment button (Razorpay baad mein integrate karenge)
    const handlePayment = async () => {
        try {
            if (!gift?._id) {
                alert('Gift details not found. Please customize again.')
                return
            }

            setPaymentLoading(true)

            // Load Razorpay
            const scriptLoaded = await loadRazorpayScript()

            if (!scriptLoaded) {
                alert('Unable to load payment gateway.')
                setPaymentLoading(false)
                return
            }


            // Create order from backend with Meta tracking data
            const getCookie = (name) => {
                const match = document.cookie.match(
                    new RegExp('(?:^|; )' + name + '=([^;]*)')
                )
                return match ? decodeURIComponent(match[1]) : null
            }

            const { data: orderData } = await api.post(
                '/api/payments/create-order',
                {
                    giftId: gift._id,
                    trackingData: {
                        fbp: getCookie('_fbp'),
                        fbc: getCookie('_fbc'),
                        userAgent: navigator.userAgent,
                        eventSourceUrl: window.location.href,
                    },
                }
            )

            // Meta Pixel: InitiateCheckout
            if (typeof window.fbq === 'function') {
                window.fbq('track', 'InitiateCheckout', {
                    content_name: templateTitle,
                    content_ids: [String(gift.templateId || gift._id)],
                    content_type: 'product',
                    value: Number(orderData.amount) / 100,
                    currency: orderData.currency || 'INR',
                    num_items: 1,
                })
            }

            // Razorpay options
            const options = {
                key: orderData.keyId,
                amount: orderData.amount,
                currency: orderData.currency,
                name: 'Made With Love',
                description: `Personalized ${templateTitle}`,
                order_id: orderData.orderId,

                handler: async (response) => {
                    try {
                        // Verify payment from backend
                        const { data } = await api.post(
                            '/api/payments/verify',
                            response
                        )

                        // Meta Pixel: Purchase event with CAPI deduplication ID
                        if (
                            typeof window.fbq === 'function' &&
                            data.metaPurchaseEventId
                        ) {
                            window.fbq(
                                'track',
                                'Purchase',
                                {
                                    value: Number(orderData.amount) / 100,
                                    currency: orderData.currency || 'INR',
                                    content_type: 'product',
                                    content_ids: [String(gift.templateId || gift._id)],
                                    content_name: templateTitle,
                                },
                                {
                                    eventID: data.metaPurchaseEventId,
                                }
                            )
                        }

                        const token = data.shareToken
                        const generatedLink =
                            `${window.location.origin}${giftPreviewPath}/${token}`



                        setShareUrl(generatedLink)
                        setPaymentSuccess(true)

                        alert('Payment successful! Your gift is activated.')
                    } catch (error) {
                        console.error(error)

                        alert(
                            error.response?.data?.message ||
                            'Payment verification failed.'
                        )
                    } finally {
                        setPaymentLoading(false)
                    }
                },

                modal: {
                    ondismiss: () => {
                        setPaymentLoading(false)
                    },
                },

                theme: {
                    color: '#D66B83',
                },
            }

            const razorpay = new window.Razorpay(options)

            razorpay.on('payment.failed', (response) => {
                alert(
                    response.error?.description ||
                    'Payment failed. Please try again.'
                )
                setPaymentLoading(false)
            })

            razorpay.open()

        } catch (error) {
            console.error(error)

            alert(
                error.response?.data?.message ||
                'Unable to start payment.'
            )

            setPaymentLoading(false)
        }
    }

    // Agar gift data nahi mila
    if (!gift) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
                <h2 className="text-2xl font-bold text-secondary">
                    Gift Preview Not Found
                </h2>

                <p className="text-muted-text mt-3">
                    Please customize your gift again.
                </p>

                <button
                    onClick={() => navigate('/gifts')}
                    className="mt-6 bg-primary text-white px-6 py-3 rounded-xl"
                >
                    Explore Gifts
                </button>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-background px-4 py-10 md:px-8">

            <div className="max-w-7xl mx-auto">

                {/* Page Heading */}
                <div className="text-center mb-10">
                    <p className="text-primary font-semibold tracking-widest uppercase text-sm">
                        Almost There!
                    </p>

                    <h1 className="text-3xl md:text-4xl font-bold text-secondary mt-3">
                        Complete Your Gift 🎁
                    </h1>

                    <p className="text-muted-text mt-3">
                        Preview your personalized gift before making payment.
                    </p>
                </div>

                {/* Preview and Payment Layout */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">

                    {/* LEFT SIDE - GIFT PREVIEW */}
                    <div className="bg-white rounded-3xl p-5 md:p-8 shadow-sm border border-border">

                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-xl font-bold text-secondary">
                                Gift Preview
                            </h2>

                            <button
                                type="button"
                                onClick={() => {
                                    sessionStorage.setItem('checkoutGift', JSON.stringify(gift))

                                    navigate(`${giftPreviewPath}-preview`, {
                                        state: {
                                            gift,
                                            yourName,
                                            recipientName,
                                            message,
                                            birthdayDate,
                                            photos,
                                            // Proposal template ka customized data
                                            customData: gift.customData || {},
                                        },
                                    })
                                }}
                                className="text-xs bg-soft-rose text-primary px-4 py-2 rounded-full font-semibold hover:bg-primary hover:text-white transition"
                            >
                                Full Preview ↗
                            </button>
                        </div>

                        {/* Birthday Card */}
                        {/* Dynamic Gift Card */}
                        <div
                            className={`rounded-2xl p-6 md:p-8 text-center border ${isAnniversary
                                ? 'bg-linear-to-br from-[#2B1424] via-[#51243D] to-[#24101F] border-[#9B647C]'
                                : 'bg-linear-to-br from-[#FCEBF0] via-[#FBE8ED] to-[#F8DDE6] border-[#EBCBD5]'
                                }`}
                        >
                            <p className={`text-xs tracking-[0.3em] uppercase font-semibold ${isAnniversary ? 'text-[#E8B8CB]' : 'text-[#A65C72]'
                                }`}>
                                {isAnniversary ? 'A Love Story Celebrated' : 'A Special Day For'}
                            </p>

                            <h2 className={`text-3xl font-serif mt-3 ${isAnniversary ? 'text-[#FFE5EF]' : 'text-[#713D50]'
                                }`}>
                                {recipientName}
                            </h2>

                            {occasion.showDate && formattedDate && (
                                <div className="mt-6">
                                    <p className={`text-sm tracking-widest uppercase ${isAnniversary ? 'text-[#E8B8CB]' : 'text-[#A65C72]'
                                        }`}>
                                        {new Date(birthdayDate).toLocaleDateString('en-IN', {
                                            month: 'long',
                                        })}
                                    </p>

                                    <h1 className={`text-7xl md:text-8xl font-serif ${isAnniversary ? 'text-[#FFE5EF]' : 'text-[#713D50]'
                                        }`}>
                                        {new Date(birthdayDate).getDate()}
                                    </h1>

                                    <p className={`text-lg tracking-widest ${isAnniversary ? 'text-[#E8B8CB]' : 'text-[#A65C72]'
                                        }`}>
                                        {new Date(birthdayDate).getFullYear()}
                                    </p>
                                </div>
                            )}

                            <div className={`w-16 h-px mx-auto my-6 ${isAnniversary ? 'bg-[#C58AA5]' : 'bg-[#D9A9B8]'
                                }`} />

                            <h2 className={`text-2xl md:text-3xl font-bold ${isAnniversary ? 'text-[#FFE5EF]' : 'text-[#713D50]'
                                }`}>
                                {occasion.title || 'A Special Day'} {occasion.icon || '🎁'}
                            </h2>

                            <p className={`text-sm mt-4 ${isAnniversary ? 'text-[#E8B8CB]' : 'text-[#A65C72]'
                                }`}>
                                {isAnniversary
                                    ? 'Every love story is beautiful, but ours is my favourite. ❤️'
                                    : 'A beautiful day made just for you.'}
                            </p>
                        </div>
                        {/* Personal Message */}
                        <div className="mt-6 bg-background rounded-2xl p-5">
                            <h3 className="text-lg font-bold text-secondary mb-3">
                                A Special Message 💌
                            </h3>

                            <p className="text-muted-text leading-7 whitespace-pre-wrap wrap-break-word">
                                {message}
                            </p>

                            <p className="text-primary font-semibold mt-5">
                                With lots of love, {yourName} ❤️
                            </p>
                        </div>

                        {/* Photo Gallery */}
                        {photos.length > 0 && (
                            <div className="mt-7">
                                <h3 className="text-lg font-bold text-secondary mb-4">
                                    Your Beautiful Memories 📸
                                </h3>

                                <div className="grid grid-cols-2 gap-3">
                                    {photos.map((photo, index) => (
                                        <div
                                            key={photo.publicId || index}
                                            className="rounded-xl overflow-hidden bg-gray-100"
                                        >
                                            <img
                                                src={photo.url}
                                                alt={`Memory ${index + 1}`}
                                                className="w-full h-40 md:h-52 object-cover"
                                            />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <p className="text-center text-xs text-muted-text mt-6">
                            This is a preview of your personalized {occasion.title || 'special'} gift.
                        </p>

                    </div>



                    {/* RIGHT SIDE - PAYMENT SUMMARY */}
                    <div className="bg-white rounded-3xl p-5 md:p-8 shadow-sm border border-border lg:sticky lg:top-8">

                        <h2 className="text-xl font-bold text-secondary mb-6">
                            Order Summary
                        </h2>



                        {/* Gift Details */}
                        <div className="flex items-center gap-4 pb-6 border-b border-border">

                            <div className="w-28 h-24 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                {templateThumbnail ? (
                                    <img
                                        src={templateThumbnail}
                                        alt={templateTitle}
                                        className="w-full h-full object-cover"
                                    />
                                ) : photos.length > 0 ? (
                                    <img
                                        src={photos[0].url}
                                        alt="Gift"
                                        className="w-full h-full object-cover"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-3xl">
                                        🎁
                                    </div>
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <h3 className="font-semibold text-secondary wrap-break-word">
                                    Personalized {templateTitle}
                                </h3>

                                <p className="text-sm text-muted-text mt-1">
                                    For {recipientName}
                                </p>

                                <p className="text-xs text-primary mt-1">
                                    Digital Gift
                                </p>
                            </div>

                        </div>


                        {/* Price Details */}
                        <div className="py-6 space-y-4">

                            <div className="flex justify-between text-muted-text">
                                <span>Gift Price</span>
                                <span>₹{giftPrice}</span>
                            </div>

                            <div className="flex justify-between text-muted-text">
                                <span>Delivery</span>
                                <span className="text-green-600">Free</span>
                            </div>

                            <div className="border-t border-border pt-4 flex justify-between items-center">
                                <span className="font-bold text-secondary">
                                    Total Amount
                                </span>

                                <span className="text-2xl font-bold text-primary">
                                    ₹{giftPrice}
                                </span>
                            </div>

                        </div>

                        {/* Payment Button */}
                        <button
                            onClick={handlePayment}
                            disabled={paymentLoading || paymentSuccess}
                            className="w-full bg-primary hover:bg-primary-dark disabled:opacity-60 text-white font-semibold py-4 rounded-xl transition-all duration-200 shadow-md"
                        >
                            {paymentLoading
                                ? 'Processing...'
                                : paymentSuccess
                                    ? 'Payment Completed ✓'
                                    : `Pay ₹${giftPrice} Now`}
                        </button>

                        {paymentSuccess && shareUrl && (
                            <div className="mt-5 bg-soft-rose/50 rounded-xl p-5">
                                <h3 className="font-bold text-secondary">
                                    🎉 Your Gift Is Ready!
                                </h3>

                                <p className="text-sm text-muted-text mt-2">
                                    Share this unique link with your loved one.
                                </p>

                                <div className="mt-4 break-all bg-white rounded-lg p-3 text-sm text-secondary">
                                    {shareUrl}
                                </div>

                                <button
                                    onClick={async () => {
                                        try {
                                            await navigator.clipboard.writeText(shareUrl)
                                            alert('Share link copied!')
                                        } catch {
                                            alert('Unable to copy link. Please copy it manually.')
                                        }
                                    }}
                                    className="w-full mt-3 bg-primary text-white py-3 rounded-xl font-semibold hover:bg-primary-dark transition"
                                >
                                    Copy Share Link
                                </button>
                            </div>
                        )}

                        <p className="text-center text-xs text-muted-text mt-4">
                            🔒 Your payment will be securely processed.
                        </p>

                        <div className="mt-6 bg-soft-rose/50 rounded-xl p-4">
                            <p className="text-sm text-secondary font-medium">
                                🎁 What happens next?
                            </p>

                            <p className="text-xs text-muted-text mt-2 leading-6">
                                After successful payment, your gift will be activated
                                and you will receive a unique shareable link.
                            </p>
                        </div>

                        <button
                            onClick={() => navigate(-1)}
                            className="w-full mt-5 text-sm text-muted-text hover:text-primary transition"
                        >
                            ← Go Back
                        </button>

                    </div>

                </div>

            </div>
        </div>
    )
}

export default GiftCheckout
