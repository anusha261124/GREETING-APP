import { useState, useCallback, useEffect, useRef } from 'react'
import './App.css'

type AnimationType = 'confetti' | 'partyPopper' | 'glowingBurst' | null;

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  speedX: number;
  speedY: number;
  rotation: number;
  rotationSpeed: number;
  opacity: number;
}

interface BurstRing {
  id: number;
  scale: number;
  opacity: number;
}

function App() {
  const [name, setName] = useState('')
  const [greeting, setGreeting] = useState('')
  const [, setCurrentAnimation] = useState<AnimationType>(null)
  const [particles, setParticles] = useState<Particle[]>([])
  const [burstRings, setBurstRings] = useState<BurstRing[]>([])
  const animationRef = useRef<number | null>(null)
  const particleIdRef = useRef(0)
  const burstIdRef = useRef(0)

  // Clear all animations
  const clearAnimations = useCallback(() => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
    setParticles([])
    setBurstRings([])
    setCurrentAnimation(null)
  }, [])

  // Generate random color
  const getRandomColor = () => {
    const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2']
    return colors[Math.floor(Math.random() * colors.length)]
  }

  // Create confetti particles
  const createConfettiParticles = () => {
    const newParticles: Particle[] = []
    for (let i = 0; i < 100; i++) {
      newParticles.push({
        id: particleIdRef.current++,
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * 100,
        color: getRandomColor(),
        size: 5 + Math.random() * 10,
        speedX: (Math.random() - 0.5) * 4,
        speedY: 2 + Math.random() * 4,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 10,
        opacity: 1
      })
    }
    return newParticles
  }

  // Create party popper particles
  const createPartyPopperParticles = () => {
    const newParticles: Particle[] = []
    const centerX = window.innerWidth / 2
    const centerY = window.innerHeight / 2
    
    for (let i = 0; i < 80; i++) {
      const angle = (Math.PI * 2 * i) / 80 + Math.random() * 0.5
      const velocity = 5 + Math.random() * 10
      newParticles.push({
        id: particleIdRef.current++,
        x: centerX,
        y: centerY,
        color: getRandomColor(),
        size: 6 + Math.random() * 8,
        speedX: Math.cos(angle) * velocity,
        speedY: Math.sin(angle) * velocity,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 15,
        opacity: 1
      })
    }
    return newParticles
  }

  // Create glowing burst rings
  const createGlowingBurstRings = () => {
    const newRings: BurstRing[] = []
    for (let i = 0; i < 5; i++) {
      newRings.push({
        id: burstIdRef.current++,
        scale: 0.1 + i * 0.3,
        opacity: 1 - i * 0.15
      })
    }
    return newRings
  }

  // Animation loop
  const animate = useCallback(() => {
    setParticles(prevParticles => {
      if (prevParticles.length === 0) return prevParticles
      
      return prevParticles
        .map(p => ({
          ...p,
          x: p.x + p.speedX,
          y: p.y + p.speedY,
          rotation: p.rotation + p.rotationSpeed,
          speedY: p.speedY + 0.1, // gravity
          opacity: p.opacity - 0.005
        }))
        .filter(p => p.opacity > 0 && p.y < window.innerHeight + 50)
    })

    setBurstRings(prevRings => {
      if (prevRings.length === 0) return prevRings
      
      return prevRings
        .map(r => ({
          ...r,
          scale: r.scale + 0.03,
          opacity: r.opacity - 0.015
        }))
        .filter(r => r.opacity > 0)
    })

    animationRef.current = requestAnimationFrame(animate)
  }, [])

  // Start animation loop when particles or rings exist
  useEffect(() => {
    if ((particles.length > 0 || burstRings.length > 0) && !animationRef.current) {
      animationRef.current = requestAnimationFrame(animate)
    }
    
    // Stop animation when no particles or rings
    if (particles.length === 0 && burstRings.length === 0 && animationRef.current) {
      cancelAnimationFrame(animationRef.current)
      animationRef.current = null
    }
  }, [particles, burstRings, animate])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current)
      }
    }
  }, [])

  const handleGreet = () => {
    // Clear any existing animation first
    clearAnimations()
    
    // Set greeting
    if (name.trim()) {
      setGreeting(`Hello ${name.trim()}`)
    } else {
      setGreeting('Hello!')
    }

    // Randomly select animation
    const animations: AnimationType[] = ['confetti', 'partyPopper', 'glowingBurst']
    const selectedAnimation = animations[Math.floor(Math.random() * animations.length)]
    
    setCurrentAnimation(selectedAnimation)

    // Trigger selected animation
    setTimeout(() => {
      switch (selectedAnimation) {
        case 'confetti':
          setParticles(createConfettiParticles())
          break
        case 'partyPopper':
          setParticles(createPartyPopperParticles())
          break
        case 'glowingBurst':
          setBurstRings(createGlowingBurstRings())
          break
      }
    }, 10)
  }

  return (
    <div className="app-container">
      {/* Animation Layer */}
      <div className="animation-layer">
        {/* Confetti and Party Popper Particles */}
        {particles.map(particle => (
          <div
            key={particle.id}
            className="particle"
            style={{
              left: `${particle.x}px`,
              top: `${particle.y}px`,
              width: `${particle.size}px`,
              height: `${particle.size}px`,
              backgroundColor: particle.color,
              transform: `rotate(${particle.rotation}deg)`,
              opacity: particle.opacity
            }}
          />
        ))}
        
        {/* Glowing Burst Rings */}
        {burstRings.map(ring => (
          <div
            key={ring.id}
            className="burst-ring"
            style={{
              transform: `translate(-50%, -50%) scale(${ring.scale})`,
              opacity: ring.opacity
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="content">
        <h1 className="title">Enter Your Name</h1>
        
        <div className="input-container">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Type your name here"
            className="name-input"
            onKeyDown={(e) => e.key === 'Enter' && handleGreet()}
          />
        </div>

        <button onClick={handleGreet} className="greet-button">
          Greet
        </button>

        {greeting && (
          <div className="greeting-display">
            {greeting}
          </div>
        )}
      </div>
    </div>
  )
}

export default App
