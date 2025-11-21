import React, { useState } from 'react'
import PhaserGame from './components/PhaserGame'
import Pokemon from './components/Pokemon'
import Cards from './components/Cards'

export default function App(){
  const [view, setView] = useState('inicio')

  return (
    <div className="app-root">
      <aside className="sidebar">
        <h1 className="brand">React</h1>
        <nav>
          <button onClick={()=>setView('inicio')}>Inicio</button>
          <button onClick={()=>setView('formulario')}>Formulario</button>
          <button onClick={()=>setView('juego')}>Juego</button>
          <button onClick={()=>setView('pokemon')}>Pokemon</button>
          <button onClick={()=>setView('cartas')}>Cartas</button>
        </nav>
      </aside>
      <main className="main-area">
        {view === 'inicio' && <div className="center">Bienvenido - Selecciona una opción del menú.</div>}
        {view === 'formulario' && <div className="center">Aquí iría un formulario ejemplo.</div>}
        {view === 'juego' && <PhaserGame />}
          {view === 'pokemon' && <Pokemon />}
          {view === 'cartas' && <Cards onGoToPokemon={()=>setView('pokemon')} />}
      </main>
    </div>
  )
}
