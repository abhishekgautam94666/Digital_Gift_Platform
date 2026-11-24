
import { useEffect, useState } from 'react'



import Hero from '../components/Hero'
import Categories from '../components/Categories'
import PopularGifts from '../components/PopularGifts'
import HowItWorks from '../components/HowItWorks'
import api from '../services/api'

function Home() {
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

    const [templates, setTemplates] = useState([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')

    useEffect(() => {
        const fetchTemplates = async () => {
            try {
                setLoading(true)
                setError('')

                const response = await api.get('/api/templates')

                console.log('Templates API Response:', response.data)

                if (response.data?.success) {
                    setTemplates(response.data.templates || [])
                } else {
                    setError('Unable to load gift templates.')
                }
            } catch (error) {
                console.error('Templates fetch error:', error)

                setError(
                    error.response?.data?.message ||
                    'Unable to load gifts. Please try again later.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchTemplates()
    }, [])

    return (
        <>
            <Hero />

            <Categories
                templates={templates}
                search={search}
                setSearch={setSearch}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
            />

            <PopularGifts
                templates={templates}
                search={search}
                selectedCategory={selectedCategory}
                loading={loading}
                setSelectedCategory={setSelectedCategory}
                error={error}
            />

            <HowItWorks />
        </>
    )
}

export default Home
