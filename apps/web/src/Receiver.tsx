import React, { useState, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

export const Receiver: React.FC = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [status, setStatus] = useState('Disconnected');
  const socketRef = useRef<Socket | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  
  const mediaSourceRef = useRef<MediaSource | null>(null);
  const sourceBufferRef = useRef<SourceBuffer | null>(null);
  const queueRef = useRef<ArrayBuffer[]>([]);
  const isUpdatingRef = useRef(false);

  useEffect(() => {
    socketRef.current = io(`http://${window.location.hostname}:3001`);
    
    socketRef.current.on('connect', () => {
      setStatus('Ready to Join');
    });

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const appendNextChunk = () => {
    if (!sourceBufferRef.current || isUpdatingRef.current || queueRef.current.length === 0) return;
    try {
      const chunk = queueRef.current.shift();
      if (chunk) {
        isUpdatingRef.current = true;
        sourceBufferRef.current.appendBuffer(chunk);
      }
    } catch (e) {
      console.error('Error appending buffer', e);
    }
  };

  const startListening = () => {
    if (!socketRef.current || !audioRef.current) return;

    mediaSourceRef.current = new MediaSource();
    audioRef.current.src = URL.createObjectURL(mediaSourceRef.current);
    audioRef.current.play().catch(e => console.error("Autoplay prevented:", e));
    
    mediaSourceRef.current.addEventListener('sourceopen', () => {
      if (mediaSourceRef.current?.readyState === 'open') {
        sourceBufferRef.current = mediaSourceRef.current.addSourceBuffer('audio/webm; codecs="opus"');
        
        sourceBufferRef.current.addEventListener('updateend', () => {
          isUpdatingRef.current = false;
          appendNextChunk();
        });

        socketRef.current?.emit('receiver-join');
        setStatus('Receiving Stream');
        setIsPlaying(true);

        socketRef.current?.on('audio-chunk', (chunk: ArrayBuffer) => {
          queueRef.current.push(chunk);
          appendNextChunk();
        });
      }
    });
  };

  return (
    <div className="player-card">
      <img src="/cover.jpg" alt="Cover Art" className="player-art" />
      <h2 style={{ margin: '0 0 0.5rem 0' }}>Live Stream</h2>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem', color: 'var(--text-muted)' }}>
        {isPlaying && <span className="status-indicator status-receiving"></span>}
        <span>{status}</span>
      </div>
      
      <audio ref={audioRef} />
      
      {!isPlaying && (
        <button className="btn btn-primary" onClick={startListening} disabled={status === 'Disconnected'}>
          Tap to Listen
        </button>
      )}
    </div>
  );
};
