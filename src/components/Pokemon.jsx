import React, { useState, useEffect } from 'react'

export default function Pokemon(){
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [nextPage, setNextPage] = useState(null)
  const [previousPage, setPreviousPage] = useState(null)
  const [selectedPokemonUrl, setSelectedPokemonUrl] = useState(null)
  const [pokemonDetails, setPokemonDetails] = useState(null)
  const [selectedPokemons, setSelectedPokemons] = useState([])

  const fetchPokemons = (url) => {
    setLoading(true)
    fetch(url)
      .then((response)=>{
        if (!response.ok) throw new Error('Error  al obtener los datos de la API')
        return response.json()
      })
      .then((data)=>{
        setData(data.results)
        setNextPage(data.next)
        setPreviousPage(data.previous)
        setLoading(false)
      })
      .catch((err)=>{
        setError(err.message)
        setLoading(false)
      })
  }

  const fetchPokemonDetails = (url) => {
    setLoading(true)
    fetch(url)
      .then((response)=>{
        if (!response.ok) throw new Error('Error al obtener los detalles del Pokémon')
        return response.json()
      })
      .then((data)=>{
        setPokemonDetails(data)
        setLoading(false)
      })
      .catch((err)=>{
        setError(err.message)
        setLoading(false)
      })
  }

  useEffect(()=>{
    // Explicitly request the first 20 Pokémon to match the example list
    fetchPokemons('https://pokeapi.co/api/v2/pokemon?limit=20&offset=0')
    // load selected pokemons from localStorage
    try{
      const stored = localStorage.getItem('selectedPokemons')
      if (stored){
        setSelectedPokemons(JSON.parse(stored))
      }
    }catch(e){ console.warn('localStorage read failed', e) }
  }, [])

  const handleNextPage = () => {
    if (nextPage) fetchPokemons(nextPage)
  }
  const handlePreviousPage = () => {
    if (previousPage) fetchPokemons(previousPage)
  }

  const handlePokemonClick = (url) => {
    setSelectedPokemonUrl(url)
    fetchPokemonDetails(url)
  }

  const toggleSelectPokemon = async (pokemon) => {
    // pokemon is { name, url }
    const exists = selectedPokemons.some(p => p.name === pokemon.name)
    let updated
    if (exists) {
      updated = selectedPokemons.filter(p => p.name !== pokemon.name)
      setSelectedPokemons(updated)
      try{ localStorage.setItem('selectedPokemons', JSON.stringify(updated)) }catch(e){ console.warn('localStorage write failed', e) }
      return
    }

    // fetch details to get an image url
    try{
      const resp = await fetch(pokemon.url)
      if (!resp.ok) throw new Error('Failed to fetch pokemon details')
      const details = await resp.json()
      const image = details.sprites && details.sprites.other && details.sprites.other['dream_world'] && details.sprites.other['dream_world'].front_default
        ? details.sprites.other['dream_world'].front_default
        : (details.sprites && (details.sprites.front_default || details.sprites.other?.['official-artwork']?.front_default) ) || ''

      const entry = { name: pokemon.name, url: pokemon.url, image }
      updated = [...selectedPokemons, entry]
      setSelectedPokemons(updated)
      try{ localStorage.setItem('selectedPokemons', JSON.stringify(updated)) }catch(e){ console.warn('localStorage write failed', e) }
    }catch(err){
      console.warn('Could not fetch pokemon details for select', err)
      // fallback: just add name/url
      updated = [...selectedPokemons, { name: pokemon.name, url: pokemon.url }]
      setSelectedPokemons(updated)
      try{ localStorage.setItem('selectedPokemons', JSON.stringify(updated)) }catch(e){ console.warn('localStorage write failed', e) }
    }
  }

  if (loading) return <p style={{color:'#fff'}}>Cargando...</p>
  if (error) return <p style={{color:'#f88'}}>Error: {error}</p>

  return (
    <div className="pokemon-container">
      <div className="example-header">
        <h1>EJEMPLO PRACTICO</h1>
      </div>

      {/* selected pokemons bar */}
      <div className="selected-bar" style={{padding:'8px 20px', borderBottom:'1px solid #eee', overflowX:'auto'}}>
        {selectedPokemons.length === 0 ? (
          <div style={{color:'#666'}}>Pokémon Seleccionados (vacío)</div>
        ) : (
          selectedPokemons.map(p => (
            <div key={p.name} className="selected-card">
              {p.image ? <img src={p.image} alt={p.name} onError={(e)=>{e.target.style.display='none'}} /> : <div style={{width:34,height:34}} />}
              <div style={{textTransform:'capitalize',fontSize:12}}>{p.name}</div>
            </div>
          ))
        )}
      </div>

      <div className="pokemon-content">
        <div className="pokemon-list">
          <div className="list-header">
            <h2>Lista de Pokémon</h2>
            <div className="list-controls">
              <button onClick={handlePreviousPage} disabled={!previousPage} className="arrow">◀</button>
              <button onClick={handleNextPage} disabled={!nextPage} className="arrow">▶</button>
            </div>
          </div>

          <ul>
            {data && data.map((pokemon)=> {
              const isSelected = selectedPokemons.some(p => p.name === pokemon.name)
              return (
                <li key={pokemon.name}>
                  <div className="list-row">
                    <a href="#" onClick={(e)=>{e.preventDefault(); handlePokemonClick(pokemon.url)}} className="pokemon-link">{pokemon.name}</a>
                    <button onClick={()=>toggleSelectPokemon(pokemon)} title={isSelected? 'Deseleccionar' : 'Seleccionar'} className={`select-btn ${isSelected? 'selected': ''}`}>
                      {isSelected ? '✓' : '+'}
                    </button>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        <div className="pokemon-right">
          {pokemonDetails ? (
            <div className="details-wrap">
              <div className="details-left">
                <h3 className="details-title">{pokemonDetails.name}</h3>

                <p><strong>Altura:</strong> {pokemonDetails.height} cm.</p>
                <p><strong>Peso:</strong> {pokemonDetails.weight} gr.</p>

                <h4>Tipos:</h4>
                <ul className="badge-list">
                  {pokemonDetails.types.map((typeInfo)=> (
                    <li key={typeInfo.type.name} className="badge-item">{typeInfo.type.name}</li>
                  ))}
                </ul>

                <h4>Habilidades:</h4>
                <ul className="badge-list">
                  {pokemonDetails.abilities.map((abilityInfo)=> (
                    <li key={abilityInfo.ability.name} className="badge-item">{abilityInfo.ability.name}</li>
                  ))}
                </ul>

                <h4>Movimientos:</h4>
                <ul className="badge-list">
                  {pokemonDetails.moves.slice(0,5).map((move)=> (
                    <li key={move.move.name} className="badge-item">{move.move.name}</li>
                  ))}
                </ul>
              </div>

              <div className="details-right">
                {(pokemonDetails.sprites && pokemonDetails.sprites.other && pokemonDetails.sprites.other['dream_world'] && pokemonDetails.sprites.other['dream_world'].front_default) ? (
                  <img src={pokemonDetails.sprites.other.dream_world.front_default} alt={pokemonDetails.name} className="detail-image" />
                ) : (
                  <img src={pokemonDetails.sprites.front_default} alt={pokemonDetails.name} className="detail-image" />
                )}
              </div>
            </div>
          ) : (
            <div style={{padding:20,color:'#666'}}>Selecciona un Pokémon para ver detalles.</div>
          )}
        </div>
      </div>
    </div>
  )
}
