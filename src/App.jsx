import React, { useState, useRef, useMemo, useEffect, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Calendar, Clock, Shirt, Send, Palette } from 'lucide-react';

// --- Configuration ---
const HEART_COUNT = 30;
const MESSAGES = [
  "Meni I love you ❤️",
  "Meni I miss u 🥺",
  "Be my Valentine? 🌹",
  "You're the cutest person in the world 🥰",
  "Forever yours ♾️",
  "XOXO 💋",
  "you are my Moon 💋",
  "my Sunshine 💋",
  "my Apple 💋",
  "you are my Sunflower 💋"
];

function HeartShape({ position, scale, onPop, message, color }) {
  const mesh = useRef();
  const [hovered, setHovered] = useState(false);

  const heartShape = useMemo(() => {
    const x = 0, y = 0;
    const shape = new THREE.Shape();
    shape.moveTo(x, y);
    shape.bezierCurveTo(x, y, x - 0.5, y - 2.5, x - 2.5, y - 2.5);
    shape.bezierCurveTo(x - 5.5, y - 2.5, x - 5.5, y + 1.5, x - 5.5, y + 1.5);
    shape.bezierCurveTo(x - 5.5, y + 4.5, x - 3.5, y + 7.2, x, y + 9.5);
    shape.bezierCurveTo(x + 3.5, y + 7.2, x + 5.5, y + 4.5, x + 5.5, y + 1.5);
    shape.bezierCurveTo(x + 5.5, y + 1.5, x + 5.5, y - 2.5, x + 2.5, y - 2.5);
    shape.bezierCurveTo(x + 0.5, y - 2.5, x, y, x, y);
    return shape;
  }, []);

  const extrudeSettings = {
    depth: 2,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 2,
    bevelSize: 0.3,
    bevelThickness: 0.3,
    curveSegments: 12,
  };

  const handleClick = (e) => {
    e.stopPropagation();
    onPop(message, e.clientX, e.clientY);
  };

  return (
    <Float 
      speed={2 + Math.random() * 2} 
      rotationIntensity={1 + Math.random()} 
      floatIntensity={1 + Math.random() * 2}
      position={position}
    >
      <mesh 
        ref={mesh} 
        rotation={[Math.PI, 0, 0]} 
        scale={hovered ? scale * 1.2 : scale}
        onClick={handleClick}
        onPointerOver={() => setHovered(true)}
        onPointerOut={() => setHovered(false)}
      >
        <extrudeGeometry args={[heartShape, extrudeSettings]} />
        <meshPhysicalMaterial 
          color={hovered ? "#ff69b4" : color}
          roughness={0.4}
          metalness={0.1}
          clearcoat={0.1}
          clearcoatRoughness={0.2}
        />
      </mesh>
    </Float>
  );
}

const HeartRain = React.memo(function HeartRain() {
  const count = 500; // Optimized count for "flood" effect
  const meshRef = useRef();
  const { viewport } = useThree();
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const { geometry, material } = useMemo(() => {
    const x = 0, y = 0;
    const shape = new THREE.Shape();
    shape.moveTo(x, y);
    shape.bezierCurveTo(x, y, x - 0.5, y - 2.5, x - 2.5, y - 2.5);
    shape.bezierCurveTo(x - 5.5, y - 2.5, x - 5.5, y + 1.5, x - 5.5, y + 1.5);
    shape.bezierCurveTo(x - 5.5, y + 4.5, x - 3.5, y + 7.2, x, y + 9.5);
    shape.bezierCurveTo(x + 3.5, y + 7.2, x + 5.5, y + 4.5, x + 5.5, y + 1.5);
    shape.bezierCurveTo(x + 5.5, y + 1.5, x + 5.5, y - 2.5, x + 2.5, y - 2.5);
    shape.bezierCurveTo(x + 0.5, y - 2.5, x, y, x, y);
    
    const extrudeSettings = {
      depth: 1,
      bevelEnabled: false,
      steps: 1,
      curveSegments: 8,
    };
    
    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.center();
    
    const mat = new THREE.MeshPhysicalMaterial({
      color: "#ff1493",
      roughness: 0.2,
      metalness: 0.1,
      clearcoat: 0.5,
    });
    
    return { geometry: geo, material: mat };
  }, []);

  const particles = useMemo(() => {
    return new Array(count).fill(0).map(() => ({
      x: (Math.random() - 0.5) * viewport.width * 3,
      y: viewport.height / 2 + Math.random() * 20,
      z: (Math.random() - 0.5) * 10 - 5,
      rotX: Math.random() * Math.PI,
      rotY: Math.random() * Math.PI,
      rotZ: Math.random() * Math.PI,
      scale: 0.05 + Math.random() * 0.05,
      speed: 0.05 + Math.random() * 0.1,
      rotSpeed: (Math.random() - 0.5) * 0.05
    }));
  }, [viewport.width, viewport.height]);

  useFrame((state, delta) => {
    if (!meshRef.current) return;
    
    particles.forEach((p, i) => {
      p.y -= p.speed * 60 * delta;
      p.rotX += p.rotSpeed;
      p.rotY += p.rotSpeed;
      
      // Loop indefinitely
      if (p.y < -viewport.height / 2 - 2) {
        p.y = viewport.height / 2 + 2 + Math.random() * 5;
        p.x = (Math.random() - 0.5) * viewport.width * 3;
      }

      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rotX, p.rotY, p.rotZ);
      dummy.scale.set(p.scale, p.scale, p.scale);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
});

function FloatingHearts({ onPop }) {
  const [hearts, setHearts] = useState([]);
  const { viewport } = useThree();
  const viewportRef = useRef(viewport);

  useEffect(() => {
    viewportRef.current = viewport;
  }, [viewport]);

  useEffect(() => {
    // Initial population
    const initial = new Array(15).fill(0).map((_, i) => createHeart());
    setHearts(initial);

    // Keep populating
    const interval = setInterval(() => {
      setHearts(prev => {
        if (prev.length > 30) return prev; // Limit max hearts to prevent lag
        return [...prev, createHeart()];
      });
    }, 800);

    return () => clearInterval(interval);
  }, []);

  const createHeart = () => ({
    id: Math.random().toString(36).substr(2, 9),
    position: [
      (Math.random() - 0.5) * viewportRef.current.width * 2,
      (Math.random() - 0.5) * viewportRef.current.height,
      (Math.random() - 0.5) * 10 - 2
    ],
    scale: 0.1 + Math.random() * 0.1,
    message: MESSAGES[Math.floor(Math.random() * MESSAGES.length)],
    color: Math.random() > 0.5 ? "#ff1493" : "#ffc0cb" // Deep Pink or Light Pink
  });

  const removeHeart = (id) => {
    setHearts(prev => prev.filter(h => h.id !== id));
  };

  return (
    <>
      {hearts.map((h) => (
        <HeartShape 
          key={h.id} 
          position={h.position} 
          scale={h.scale} 
          message={h.message}
          color={h.color}
          onPop={(msg, x, y) => {
            onPop(msg, x, y);
            removeHeart(h.id);
          }}
        />
      ))}
    </>
  );
}

// --- Main App Component ---
export default function App() {
  const [page, setPage] = useState('invite'); // 'invite' | 'appointment'
  const [noBtnPosition, setNoBtnPosition] = useState({ top: '60%', left: '60%' });
  const [popMessages, setPopMessages] = useState([]);
  
  // Form State
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    dressCode: 'Casual',
    dressColor: 'Pink'
  });

  // Logic to move the "No" button away
  const moveNoButton = () => {
    const x = Math.random() * 80 + 10; // Keep within 10-90% of screen width
    const y = Math.random() * 80 + 10; // Keep within 10-90% of screen height
    setNoBtnPosition({ top: `${y}%`, left: `${x}%` });
  };

  // Handle Email Sending
  const handleSendEmail = (e) => {
    e.preventDefault();
    const subject = "Date Night Details ❤️";
    const body = `I said YES!\n\nHere are the details:\nDate: ${formData.date}\nTime: ${formData.time}\nDress Code: ${formData.dressCode}\nDress Color: ${formData.dressColor}\n\nSee you there!`;
    
    // Opens user's default mail client
    window.location.href = `mailto:your-shyamyobel"gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handleHeartPop = useCallback((msg, x, y) => {
    const id = Date.now() + Math.random();
    setPopMessages(prev => [...prev, { id, msg, x, y }]);
    setTimeout(() => setPopMessages(prev => prev.filter(m => m.id !== id)), 3000);
  }, []);

  return (
    <div className="app-container">
      {/* 3D Background Layer */}
      <div className="canvas-container">
        <Canvas camera={{ position: [0, 0, 8], fov: 50 }}>
          <ambientLight intensity={0.5} />
          <pointLight position={[10, 10, 10]} intensity={1.5} color="#ffe6ea" />
          <pointLight position={[-10, -10, -10]} intensity={0.5} color="#ff1493" />
          
          <HeartRain />
          <FloatingHearts onPop={handleHeartPop} />
          
          <Environment preset="city" />
          <ContactShadows position={[0, -4, 0]} opacity={0.5} scale={10} blur={2.5} far={4} />
        </Canvas>
      </div>

      {/* UI Overlay Layer */}
      <div className="ui-layer">
        
        {/* Pop-up Message Toast */}
        <AnimatePresence>
          {popMessages.map(m => (
            <motion.div 
              key={m.id}
              initial={{ opacity: 0, y: -50, scale: 0.5 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="pop-message"
              style={{ left: m.x, top: m.y }}
            >
              {m.msg}
            </motion.div>
          ))}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          
          {/* --- PAGE 1: The Question --- */}
          {page === 'invite' && (
            <motion.div 
              key="invite"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="card glass-panel"
            >
              <h1 className="title">Will you be my Valentine?</h1>
              <p className="subtitle">I've got a special plan for us...</p>
              
              <div className="button-group">
                <button 
                  className="btn btn-yes"
                  onClick={() => setPage('appointment')}
                >
                  Yes, absolutely! 💖
                </button>
                
                <button 
                  className="btn btn-no"
                  style={{ position: 'absolute', top: noBtnPosition.top, left: noBtnPosition.left }}
                  onMouseEnter={moveNoButton}
                  onTouchStart={moveNoButton}
                >
                  No 😢
                </button>
              </div>
            </motion.div>
          )}

          {/* --- PAGE 2: Appointment Form --- */}
          {page === 'appointment' && (
            <motion.div 
              key="appointment"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="card glass-panel form-card"
            >
              <h2 className="title">It's a Date! 🥂</h2>
              <p className="subtitle">Tell me when you are free.</p>

              <form onSubmit={handleSendEmail} className="appointment-form">
                <div className="input-group">
                  <label><Calendar size={18} /> Date</label>
                  <input 
                    type="date" 
                    required 
                    value={formData.date}
                    onChange={(e) => setFormData({...formData, date: e.target.value})}
                  />
                </div>

                <div className="input-group">
                  <label><Clock size={18} /> Time</label>
                  <input 
                    type="time" 
                    required 
                    value={formData.time}
                    onChange={(e) => setFormData({...formData, time: e.target.value})}
                  />
                </div>

                <div className="input-group">
                  <label><Shirt size={18} /> Dress Code</label>
                  <select 
                    value={formData.dressCode}
                    onChange={(e) => setFormData({...formData, dressCode: e.target.value})}
                  >
                    <option>Casual</option>
                    <option>Formal</option>
                    <option>Fancy</option>
                    <option>Something Red</option>
                    <option>Surprise Me</option>
                  </select>
                </div>

                <div className="input-group">
                  <label><Palette size={18} /> Dress Color</label>
                  <input 
                    type="text" 
                    value={formData.dressColor}
                    onChange={(e) => setFormData({...formData, dressColor: e.target.value})}
                    placeholder="e.g. Pink"
                  />
                </div>

                <button type="submit" className="btn btn-submit">
                  Send Details <Send size={18} style={{marginLeft: '8px'}}/>
                </button>
              </form>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
