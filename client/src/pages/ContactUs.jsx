
import { useState } from 'react'
import {
    Mail,
    Phone,
    Globe,
    Clock,
    Send,
    MessageCircle,
    Heart,
    MapPin,
} from 'lucide-react'

function ContactUs() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        subject: '',
        message: '',
    })

    const [errors, setErrors] = useState({})

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }))

        setErrors((prev) => ({
            ...prev,
            [name]: '',
        }))
    }

    const handleSubmit = (e) => {
        e.preventDefault()

        const newErrors = {}

        if (!formData.name.trim()) {
            newErrors.name = 'Please enter your name'
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Please enter your email'
        } else if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)
        ) {
            newErrors.email = 'Please enter a valid email'
        }

        if (!formData.subject.trim()) {
            newErrors.subject = 'Please enter a subject'
        }

        if (!formData.message.trim()) {
            newErrors.message = 'Please enter your message'
        }

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        alert('Contact form UI is ready. Email submission will be connected next.')
    }

    const contactDetails = [
        {
            icon: Mail,
            title: 'Email Us',
            value: 'gautamabhishek27220@gmail.com',
            description: 'Send us your questions anytime.',
        },
        {
            icon: Phone,
            title: 'Call Us',
            value: '9896693510',
            description: 'send watsapp msg/call',
        },
        {
            icon: Globe,
            title: 'Our Website',
            value: 'madewithlove.zepiq.in',
            description: 'Explore beautiful personalized gifts.',
        },
    ]

    return (
        <main className="min-h-screen bg-background">

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-soft-rose/50 px-4 py-16 md:py-24">
                <div className="absolute -top-16 -right-16 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-accent/40 blur-3xl" />

                <div className="relative max-w-4xl mx-auto text-center">
                    <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-primary shadow-sm">
                        <Heart size={16} fill="currentColor" />
                        We are here for you
                    </div>

                    <h1 className="mt-6 text-4xl md:text-6xl font-bold text-secondary">
                        Get in <span className="text-primary">Touch</span>
                    </h1>

                    <p className="mt-5 max-w-2xl mx-auto text-muted-text leading-7 text-sm md:text-base">
                        Have a question, need help with your gift, or just want
                        to say hello? We would love to hear from you.
                    </p>
                </div>
            </section>

            {/* Contact Content */}
            <section className="px-4 py-14 md:py-20">
                <div className="max-w-7xl mx-auto">

                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">

                        {/* Left Information */}
                        <div className="lg:col-span-2">

                            <p className="text-primary font-semibold text-sm uppercase tracking-widest">
                                Contact Information
                            </p>

                            <h2 className="mt-3 text-3xl font-bold text-secondary">
                                Let's make something special together.
                            </h2>

                            <p className="mt-4 text-muted-text leading-7">
                                Our team is here to make your gifting experience
                                simple, special and memorable.
                            </p>

                            <div className="mt-9 space-y-5">

                                {contactDetails.map((item, index) => {
                                    const Icon = item.icon

                                    return (
                                        <div
                                            key={index}
                                            className="flex gap-4 rounded-2xl border border-border bg-white p-5 shadow-sm"
                                        >
                                            <div className="h-12 w-12 shrink-0 rounded-xl bg-soft-rose flex items-center justify-center text-primary">
                                                <Icon size={22} />
                                            </div>

                                            <div className="min-w-0">
                                                <h3 className="font-bold text-secondary">
                                                    {item.title}
                                                </h3>

                                                <p className="mt-1 text-sm font-medium text-primary break-all">
                                                    {item.value}
                                                </p>

                                                <p className="mt-1 text-xs text-muted-text">
                                                    {item.description}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })}

                            </div>

                        </div>

        

                    </div>
                </div>
            </section>

        </main>
    )
}

export default ContactUs
