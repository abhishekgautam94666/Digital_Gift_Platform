
import { useState } from 'react'

import Hero from '../components/Hero'
import Categories from '../components/Categories'
import PopularGifts from '../components/PopularGifts'
import HowItWorks from '../components/HowItWorks'

function Home() {
    const [search, setSearch] = useState('')
    const [selectedCategory, setSelectedCategory] = useState('All')

    return (
        <>
            <Hero />

            <Categories
                search={search}
                setSearch={setSearch}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
            />

            <PopularGifts
                search={search}
                selectedCategory={selectedCategory}
            />

            <HowItWorks />
        </>
    )
}

export default Home