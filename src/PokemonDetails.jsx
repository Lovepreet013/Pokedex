import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useLocation, useParams, NavLink } from "react-router";

/** Max stat value for visual scaling */
const MAX_STAT_VALUE = 150;

/** Helper: type color mapping */
const getTypeColor = (type) => {
  switch (type.toLowerCase()) {
    case "grass": return "bg-green-600";
    case "fire": return "bg-red-600";
    case "water": return "bg-blue-600";
    case "bug": return "bg-lime-600";
    case "normal": return "bg-gray-400";
    case "poison": return "bg-purple-600";
    case "electric": return "bg-yellow-500";
    case "ground": return "bg-yellow-800";
    case "fairy": return "bg-pink-400";
    case "fighting": return "bg-orange-700";
    case "psychic": return "bg-fuchsia-600";
    case "rock": return "bg-stone-500";
    case "ghost": return "bg-indigo-600";
    case "ice": return "bg-cyan-400";
    case "dragon": return "bg-indigo-800";
    case "steel": return "bg-slate-500";
    case "dark": return "bg-gray-700";
    case "flying": return "bg-sky-400";
    default: return "bg-gray-500";
  }
};

/** Stat progress bar */
const StatBar = ({ statName, value }) => {
  const percentage = Math.min((value / MAX_STAT_VALUE) * 100, 100);
  let color = "bg-yellow-500";
  if (value >= 120) color = "bg-green-500";
  else if (value >= 80) color = "bg-cyan-500";
  else if (value <= 50) color = "bg-red-500";

  return (
    <div className="mb-2 text-xs font-mono text-red-300">
      <div className="flex justify-between mb-1 items-center">
        <span className="uppercase font-bold w-1/4 text-left">
          {statName.substring(0, 3)}:
        </span>
        <span className="font-bold w-1/12 text-right">{value}</span>
        <div className="w-8/12 bg-gray-900 rounded-full h-2.5 ml-3 border border-red-500 shadow-inner">
          <div
            className={`h-2.5 rounded-full transition-all duration-700 ${color}`}
            style={{ width: `${percentage}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};

/** Fetch evolution chain */
const fetchEvolutionChain = async (id) => {
  // Step 1: Get Pokémon species data (contains evolution chain URL)
  const speciesResponse = await fetch(`https://pokeapi.co/api/v2/pokemon-species/${id}/`);
  const speciesData = await speciesResponse.json();
  const evoUrl = speciesData.evolution_chain.url;

  // Step 2: Get evolution chain data
  const evoResponse = await fetch(evoUrl);
  const evoData = await evoResponse.json();

  // Step 3: Parse evolution chain into list of species names
  const chain = [];
  let current = evoData.chain;
  while (current) {
    chain.push(current.species.name);
    current = current.evolves_to[0];
  }

  // Step 4: Fetch details for each species to get their images
  const detailedData = await Promise.all(
    chain.map(async (name) => {
      const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${name}`);
      const data = await res.json();
      return {
        name: data.name,
        id: data.id,
        image: data.sprites.other["official-artwork"].front_default,
      };
    })
  );

  return detailedData;
};

const PokemonDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const page = location.state?.page;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const queryClient = useQueryClient();

  // Retrieve Pokémon data from cached page
  let pokemon;
  if (page) {
    const cachedPageData = queryClient.getQueryData(["pokemon", page]);
    pokemon = cachedPageData?.find((p) => p.id === Number(id));
  }

  /** Evolution chain query — cached per Pokémon ID */
  const { data: evolutionData, isLoading: evoLoading } = useQuery({
    queryKey: ["evolution", id],
    queryFn: () => fetchEvolutionChain(id),
    staleTime: 1000 * 60 * 10,
    enabled: !!pokemon, // Only run after Pokémon data is ready
  });

  if (!pokemon) {
    return (
      <div className="min-h-screen bg-gray-900 flex flex-col items-center justify-center">
        <div className="text-center p-10 bg-gray-800 rounded-xl border-4 border-red-700 shadow-2xl">
          <p className="text-2xl font-mono text-red-300 mb-8">
            POKÉMON DATA NOT FOUND OR LOADING...
          </p>
          <div className="mx-auto w-12 h-12 border-4 border-t-4 border-t-red-500 border-red-200 rounded-full animate-spin"></div>
          <NavLink
            to="/"
            className="mt-6 text-red-400 text-sm font-bold uppercase py-2 px-4 bg-gray-700 rounded-lg border-2 border-red-600 hover:bg-gray-600 transition duration-150 shadow-md inline-block"
          >
            ← BACK TO POKÉDEX
          </NavLink>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900 p-4 font-sans flex flex-col items-center">
      <NavLink
        to={`/?page=${page}`}
        className="self-start text-red-400 text-sm font-bold uppercase mb-4 py-1 px-3 bg-gray-700 rounded-lg border-2 border-red-600 hover:bg-gray-600 transition duration-150 shadow-md inline-block"
      >
        <span className="text-xl mr-1">&lt;</span> BACK
      </NavLink>

      <div className="w-full max-w-4xl bg-gray-800 rounded-2xl p-6 sm:p-8 shadow-[0_20px_50px_rgba(0,0,0,0.8)] border-8 border-red-700">
        <h1 className="text-5xl font-extrabold text-red-400 capitalize text-center border-b border-red-600 pb-3 mb-6 tracking-wide">
          {pokemon.name}
        </h1>
        <p className="text-2xl font-mono text-center text-white mb-8">
          <span className="text-red-500">No.</span> {id}
        </p>

        <div className="flex flex-col md:flex-row gap-8">
          {/* LEFT PANEL */}
          <div className="md:w-1/2 flex flex-col items-center bg-gray-700 rounded-xl p-4 border-4 border-red-600 shadow-inner">
            <div className="w-full max-w-xs h-64 flex items-center justify-center bg-gray-900 rounded-lg p-2 mb-4 border border-red-400 shadow-lg">
              <img
                src={pokemon.sprites.other["official-artwork"].front_default}
                alt={pokemon.name}
                className="object-contain max-h-full w-full transform hover:scale-105 transition duration-300 filter drop-shadow-[0_0_10px_rgba(255,100,100,0.8)]"
              />
            </div>
            <div className="flex justify-around w-full text-center font-mono text-red-300 text-sm">
              <div>
                <p className="font-bold text-white">HEIGHT</p>
                <p>{(pokemon.height / 10).toFixed(1)} m</p>
              </div>
              <div>
                <p className="font-bold text-white">WEIGHT</p>
                <p>{(pokemon.weight / 10).toFixed(1)} kg</p>
              </div>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <div className="md:w-1/2 flex flex-col gap-6">
            {/* TYPES */}
            <div className="bg-gray-700 p-4 rounded-xl border-4 border-red-600 shadow-inner">
              <h2 className="text-2xl font-bold text-red-400 mb-3 border-b border-red-500 pb-1">
                TYPE CLASSIFICATION
              </h2>
              <div className="flex flex-wrap gap-3 mt-3">
                {pokemon.types.map((type) => (
                  <span
                    key={type.type.name}
                    className={`px-4 py-1 text-sm font-extrabold text-white uppercase rounded-full shadow-lg ${getTypeColor(
                      type.type.name
                    )} border-2 border-red-400`}
                  >
                    {type.type.name}
                  </span>
                ))}
              </div>
            </div>

            {/* STATS */}
            <div className="bg-gray-700 p-4 rounded-xl border-4 border-red-600 shadow-inner">
              <h2 className="text-2xl font-bold text-red-400 mb-4 border-b border-red-500 pb-1">
                BASE STATS
              </h2>
              <div className="space-y-3">
                {pokemon.stats.map((stat) => (
                  <StatBar
                    key={stat.stat.name}
                    statName={stat.stat.name}
                    value={stat.base_stat}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* EVOLUTION CHAIN */}
        <div className="bg-gray-700 p-6 mt-10 rounded-xl border-4 border-red-600 shadow-inner">
            <h2 className="text-2xl font-bold text-red-400 mb-6 border-b border-red-500 pb-1">
                EVOLUTION CHAIN
            </h2>

            {evoLoading ? (
                <p className="text-center text-red-300">Loading evolution data...</p>
            ) : evolutionData ? (
                <div className="flex flex-wrap justify-center items-center gap-8">
                {evolutionData.map((p, index) => (
                    <div key={p.id} className="flex items-center">
                    {/* Pokémon Image + Name */}
                    <div className="flex flex-col items-center">
                        <img
                        src={p.image}
                        alt={p.name}
                        className="w-36 h-36 object-contain drop-shadow-lg"
                        />
                        <p className="capitalize text-white font-bold mt-2">{p.name}</p>
                    </div>

                    {/* Arrow between evolutions */}
                    {index < evolutionData.length - 1 && (
                        <span className="text-red-400 font-bold text-3xl mx-4">→</span>
                    )}
                    </div>
                ))}
                </div>
            ) : (
                <p className="text-center text-red-300">No evolution data available.</p>
            )}
            </div>
      </div>
    </div>
  );
};

export default PokemonDetails;
