import React, { useState } from 'react';
import { Host } from './Host';
import { Receiver } from './Receiver';
import './index.css';

interface StreamCardProps {
  title: string;
  subtitle: string;
  image: string;
  onClick: () => void;
}

const StreamCard: React.FC<StreamCardProps> = ({ title, subtitle, image, onClick }) => (
  <div className="stream-card" onClick={onClick}>
    <div className="card-image-container">
      <img src={image} alt={title} className="card-image" />
    </div>
    <div className="card-title">{title}</div>
    <div className="card-subtitle">{subtitle}</div>
  </div>
);

function App() {
  const [mode, setMode] = useState<'selection' | 'host' | 'receiver'>('selection');

  return (
    <>
      {mode === 'selection' && (
        <div className="section-container">
          <h1 style={{textTransform: 'none', letterSpacing: 'normal'}}>audio.com PoC</h1>
          
          <h2>Streams</h2>
          <div className="grid-layout">
            <StreamCard 
              title="Host a Stream" 
              subtitle="Broadcast your microphone" 
              image="/cover.jpg" 
              onClick={() => setMode('host')} 
            />
            <StreamCard 
              title="Join Stream" 
              subtitle="Listen to a broadcast" 
              image="/cover.jpg" 
              onClick={() => setMode('receiver')} 
            />
            <StreamCard 
              title="Neon Nights" 
              subtitle="Synthwave & Future" 
              image="/cover.jpg" 
              onClick={() => {}} 
            />
            <StreamCard 
              title="Lo-fi Rap" 
              subtitle="Audio.Daily" 
              image="/cover.jpg" 
              onClick={() => {}} 
            />
          </div>

          <h2>Podcasts</h2>
          <div className="grid-layout">
            <StreamCard 
              title="Podcast Spotlight" 
              subtitle="audio.com" 
              image="/cover.jpg" 
              onClick={() => {}} 
            />
            <StreamCard 
              title="Voice Over Showreels" 
              subtitle="audio.com" 
              image="/cover.jpg" 
              onClick={() => {}} 
            />
            <StreamCard 
              title="From The Archives" 
              subtitle="audio.com" 
              image="/cover.jpg" 
              onClick={() => {}} 
            />
          </div>
        </div>
      )}

      {mode === 'host' && (
         <div className="player-container">
            <Host />
            <button className="btn" onClick={() => setMode('selection')} style={{ marginTop: '2rem' }}>Back to Home</button>
         </div>
      )}

      {mode === 'receiver' && (
         <div className="player-container">
            <Receiver />
            <button className="btn" onClick={() => setMode('selection')} style={{ marginTop: '2rem' }}>Back to Home</button>
         </div>
      )}
    </>
  );
}

export default App;
