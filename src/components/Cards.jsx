import React, { useEffect, useState } from 'react'

const generateCards = (pokemons) => {
  // pokemons: array of {name, url, image?}
  const duplicated = [...pokemons, ...pokemons]
  const shuffled = duplicated
    .map(p => ({...p, _rand: Math.random()}))
    .sort((a,b)=> a._rand - b._rand)
    .map((p, idx) => ({...p, id: idx, flipped:false, matched:false}))
  return shuffled
}

export default function Cards({ onGoToPokemon }){
  const [cards, setCards] = useState([])
  const [flippedCards, setFlippedCards] = useState([])
  const [matchedCards, setMatchedCards] = useState([])
  const [moves, setMoves] = useState(0)
  const [isBusy, setIsBusy] = useState(false)

  useEffect(()=>{
    try{
      const stored = localStorage.getItem('selectedPokemons')
      if (stored){
        const parsed = JSON.parse(stored)
        if (parsed.length > 0){
          setCards(generateCards(parsed))
        }
      }
    }catch(e){ console.warn('failed to load selected pokemons', e) }
  }, [])

  const handleCardClick = (card) => {
    if (isBusy) return
    if (card.flipped || card.matched) return
    if (flippedCards.length === 2) return
    const newCards = cards.map(c => c.id === card.id ? {...c, flipped:true} : c)
    setCards(newCards)
    const newFlipped = [...flippedCards, {...card, flipped:true}]
    setFlippedCards(newFlipped)
    if (newFlipped.length === 2){
      const [first, second] = newFlipped
      setMoves(m => m + 1)
      if (first.name === second.name){
        // matched
        setCards(prev => prev.map(c => (c.name === first.name ? {...c, matched:true} : c)))
        setMatchedCards(prev => {
          const updated = [...prev, first.name]
          return updated
        })
        setFlippedCards([])
      } else {
        // flip back after timeout and block further clicks
        setIsBusy(true)
        setTimeout(()=>{
          setCards(prev => prev.map(c => (c.flipped && !c.matched ? {...c, flipped:false} : c)))
          setFlippedCards([])
          setIsBusy(false)
        }, 800)
      }
    }
  }

  const resetGame = () => {
    try{
      const stored = localStorage.getItem('selectedPokemons')
      if (stored){
        const parsed = JSON.parse(stored)
        if (parsed.length > 0){
          setCards(generateCards(parsed))
          setFlippedCards([])
          setMatchedCards([])
          setMoves(0)
          setIsBusy(false)
        }
      }
    }catch(e){ console.warn('failed to reset', e) }
  }

  if (!cards || cards.length === 0) return (
    <div className="cards-empty">
      <p>No hay pokémones seleccionados. Ve a la sección <strong>Pokemon</strong> y selecciona algunos para jugar.</p>
      <div style={{marginTop:10}}>
        <button onClick={() => onGoToPokemon ? onGoToPokemon() : null} className="btn-primary">Ir a Pokemon</button>
      </div>
    </div>
  )

  const uniques = Array.from(new Set(cards.map(c => c.name)))
  const won = matchedCards.length > 0 && matchedCards.length === uniques.length

  return (
    <div className="cards-page">
      <h1 className="cards-title">Juego de Cartas - Encuentra los pares</h1>
      <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
        <div>Movimientos: <strong>{moves}</strong></div>
        <button onClick={resetGame} style={{padding:'6px 10px',borderRadius:6,cursor:'pointer'}}>Reiniciar</button>
      </div>

      <div className="cards-grid">
        {cards.map(card => (
          <div key={card.id} className={`card-item ${card.flipped || card.matched ? 'flipped' : ''}`} onClick={()=>handleCardClick(card)}>
            <div className="card-inner">
              <div className="card-front">
                { (card.image) ? (
                  <img src={card.image} alt={card.name} className="card-front-img" onError={(e)=>{e.target.style.display='none'}} />
                ) : (
                  <div className="card-front-placeholder">{card.name}</div>
                ) }
              </div>
              <div className="card-back">
                <div className="card-back-oval" />
              </div>
            </div>
          </div>
        ))}
      </div>

      {won && (
        <div className="cards-win">
          <div className="cards-win-inner">
            <h2>¡Has ganado!</h2>
            <p>Movimientos: <strong>{moves}</strong></p>
            <button onClick={resetGame} style={{padding:'8px 12px',borderRadius:6,cursor:'pointer'}}>Jugar otra vez</button>
          </div>
        </div>
      )}
    </div>
  )
}
