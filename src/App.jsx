import { useSearchParams, NavLink } from "react-router"
import { useQuery } from "@tanstack/react-query"

// Defines the maximum base stat value for visual scaling in the detail view (Keep this, even if not used here)
const MAX_STAT_VALUE = 150;

/**
 * Fetches a page of Pokémon data (list and detailed data).
 * @param {number} page The current page number.
 * @returns {Promise<Array>} Array of detailed Pokémon objects.
 */
const fetchPokemons = async (page) => {
    const limit = 30
    const offset = (page - 1) * limit

    // 1. Fetch list (name + url)
    const response = await fetch(`https://pokeapi.co/api/v2/pokemon?limit=${limit}&offset=${offset}`)
    if (!response.ok) throw new Error('Failed to fetch pokemon list')
    const data = await response.json()

    // 2. Fetch full details for each Pokémon concurrently
    const detailedData = await Promise.all(
        data.results.map((p) => 
            fetch(p.url).then((r) => {
                if (!r.ok) throw new Error(`Failed to fetch details for ${p.name}`);
                return r.json();
            })
        )
    )

    return detailedData
}

function App() {

    const [searchParams, setSearchParams] = useSearchParams()
    // Read the current page from the URL search params, defaulting to 1
    const currentPage = Number(searchParams.get("page")) || 1

    const {data, isPending, isFetching} = useQuery({
        queryKey : ['pokemon', currentPage], // Use currentPage in queryKey
        queryFn : () => fetchPokemons(currentPage),
        // Keep previous data visible while fetching the next page
        keepPreviousData: true,
        staleTime: 1000 * 60 * 5 // Cache for 5 minutes
    })

    // Handlers to update the URL search params for navigation
    const handlePrev = () => {
        setSearchParams({ page: Math.max(currentPage - 1, 1).toString() })
    }
    const handleNext = () => {
        setSearchParams({ page: (currentPage + 1).toString() })
    }

    // Determine if the Previous button should be disabled
    const isPrevDisabled = currentPage === 1 || isFetching;
    
    // Determine if the Next button should be disabled while fetching
    const isNextDisabled = isFetching;

    return(
        // Pokédex Outer Shell: Dark background with large, round corners
        <div className="min-h-screen bg-gray-900 p-4 font-sans flex flex-col items-center">
            
            {/* Pokédex Screen/Panel Container: The main body of the device */}
            <div className="w-full max-w-7xl bg-gray-800 rounded-[2rem] p-6 sm:p-10 shadow-[0_20px_50px_rgba(0,0,0,0.8)] border-8 border-red-700 mt-6 mb-12">

                {/* Title - Digital Display Style */}
                <h1 className="text-4xl sm:text-5xl font-extrabold text-center text-red-400 my-4 uppercase tracking-widest border-b-2 border-red-600 pb-2">
                    Pokédex v1.0
                </h1>
                
                {/* Page Indicator - Status Light Style */}
                <p className="text-xl font-mono text-center text-red-400 mb-6">
                    REGION: <span className="text-white font-bold">{currentPage}</span>
                </p>

                {/* Pagination Buttons Container - Integrated Buttons */}
                <div className="flex justify-center space-x-4 mb-10 max-w-lg mx-auto">
                    <button 
                        onClick={handlePrev} // Fixed: Removed inline comment
                        disabled={isPrevDisabled}
                        // Button styling: dark gray, red text, and a pressed effect via border-bottom
                        className="flex-1 px-4 py-2 bg-gray-700 text-red-300 font-bold rounded-lg shadow-inner shadow-gray-900 hover:bg-gray-600 transition duration-150 disabled:opacity-40 disabled:cursor-not-allowed border-b-4 border-gray-900 active:border-b-2"
                    >
                        <span className="text-2xl font-mono">&lt;</span> PREV
                    </button>
                    <button 
                        onClick={handleNext} // Fixed: Removed inline comment
                        disabled={isNextDisabled}
                        className="flex-1 px-4 py-2 bg-gray-700 text-red-300 font-bold rounded-lg shadow-inner shadow-gray-900 hover:bg-gray-600 transition duration-150 disabled:opacity-40 disabled:cursor-not-allowed border-b-4 border-gray-900 active:border-b-2"
                    >
                        NEXT <span className="text-2xl font-mono">&gt;</span>
                    </button>
                </div>

                {/* Loading State / Skeleton */}
                {(isPending || isFetching) && 
                    <div className="text-center py-10">
                        <p className="text-2xl font-mono text-red-300 mb-8">
                            {isFetching ? 'LOADING DATA...' : 'SYSTEM BOOTING...'}
                        </p>
                        {/* High-Tech Loader Animation */}
                        <div className="mx-auto w-12 h-12 border-4 border-t-4 border-t-red-500 border-red-200 rounded-full animate-spin"></div>
                    </div>
                }
                
                {/* Pokémon Grid Container - The main screen area */}
                {!isPending && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6 bg-gray-700 p-4 rounded-xl border-4 border-gray-600">
                        {data?.map((pokemon) => (
                            <NavLink 
                                to={`/${pokemon.id}`} 
                                key={pokemon.id} 
                                state={{page: currentPage}} // Fixed: Removed inline comment
                                className="block transition-transform duration-200 hover:scale-[1.05] focus:scale-[1.05] group"
                            >
                                {/* Individual Pokémon Card - Digital Slot/Display */}
                                <div className="p-3 bg-gray-900 rounded-lg shadow-inner-xl group-hover:bg-gray-600 flex flex-col items-center justify-center text-center cursor-pointer border border-red-500 h-full">
                                    {/* Image Container - Screen Background */}
                                    <div className="w-full h-24 sm:h-32 flex items-center justify-center mb-2 bg-gray-700 rounded-md border border-red-400 p-1">
                                        <img 
                                            src={pokemon.sprites.other["official-artwork"].front_default} 
                                            alt={pokemon.name}  
                                            className="object-contain max-h-full w-full filter drop-shadow-lg"
                                        />
                                    </div>
                                    {/* Pokémon ID */}
                                    <p className="text-xs font-mono text-red-400 mb-0">No. {pokemon.id}</p>
                                    {/* Pokémon Name */}
                                    <p className="text-sm font-bold text-white capitalize group-hover:text-red-300">
                                        {pokemon.name}
                                    </p>
                                </div>
                            </NavLink>
                        ))}
                    </div>
                )}
                
            </div>
            
        </div>
    )
}

export default App
