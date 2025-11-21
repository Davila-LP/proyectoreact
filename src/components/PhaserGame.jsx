import React, { useEffect, useRef } from 'react'
import Phaser from 'phaser'

export default function PhaserGame(){
  const containerRef = useRef(null)
  const gameRef = useRef(null)

  useEffect(()=>{
    if (gameRef.current) return 
  
    let score = 0
    let scoreText

    const preload = function(){
      this.load.image('coin','https://labs.phaser.io/assets/sprites/coin.png')
      this.load.image('obstacle','https://labs.phaser.io/assets/sprites/asteroid.png')
      this.load.image('space','https://labs.phaser.io/assets/skies/deep-space.jpg')
    }

    const create = function(){
      // fondo
      this.add.image(400,300,'space').setDisplaySize(800,600).setOrigin(0.5)

      // physics groups
      const coins = this.physics.add.group({ key: 'coin', repeat: 10, setXY: { x: 50, y: 50, stepX: 70 } })
      coins.children.iterate((coin)=>{
        coin.setBounce(1)
        coin.setVelocity(Phaser.Math.Between(-200,200), Phaser.Math.Between(-200,200))
        coin.setCollideWorldBounds(true)
        coin.setInteractive()
        coin.setScale(0.25)
      })

      const obstacles = this.physics.add.group({ key: 'obstacle', repeat: 8, setXY: { x: 120, y: 100, stepX: 150 } })
      obstacles.children.iterate((item)=>{
        item.setBounce(1)
        item.setVelocity(Phaser.Math.Between(-200,200), Phaser.Math.Between(-200,200))
        item.setCollideWorldBounds(true)
        item.setInteractive()
        item.setScale(0.25)
      })

      // collider optional
      this.physics.add.collider(coins, obstacles)

      // score
      scoreText = this.add.text(16,16, 'Score: 0', { fontSize: '28px', fill: '#fff' })

      // input
      this.input.on('gameobjectdown', (pointer, gameObject)=>{
        if (gameObject.texture.key === 'coin'){
          gameObject.destroy()
          score += 10
        } else if (gameObject.texture.key === 'obstacle'){
          gameObject.destroy()
          score -= 5
        }
        scoreText.setText(`Score: ${score}`)
      })

      // timer end game after 30s
      this.time.addEvent({ delay: 30000, callback: ()=>{
        const style = { fontSize: '48px', color: '#ff0' }
        this.add.text(200,260,'Game Over', style)
        this.scene.pause()
      }, callbackScope: this })
    }

    const update = function(){
      // por ahora no hay lógica adicional
    }

    const config = {
      type: Phaser.AUTO,
      width: 800,
      height: 600,
      parent: containerRef.current,
      physics: {
        default: 'arcade',
        arcade: { gravity: { y: 0 }, debug: false }
      },
      scene: { preload, create, update }
    }

    gameRef.current = new Phaser.Game(config)

    return ()=>{
      if (gameRef.current){
        gameRef.current.destroy(true)
        gameRef.current = null
      }
    }
  }, [])

  return (
    <div className="game-wrapper">
      <div ref={containerRef} id="game-container"></div>
    </div>
  )
}
