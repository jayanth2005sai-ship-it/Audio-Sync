import React, { useState, useRef, useEffect } from 'react';
import { io, Socket } from 'socket.io-client';

export const Host: React.FC = () => {
  const [isRecording, setIsRecording] = useState(false);
  const [status, setStatus] = useState('Disconnected');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    socketRef.current = io(`http://${window.location.hostname}:3001`);
    
    socketRef.current.on('connect', () => {
      setStatus('Ready to Broadcast');
      socketRef.current?.emit('host-join');
    });

    socketRef.current.on('disconnect', () => {
      setStatus('Disconnected');
      stopRecording();
    });

    return () => {
      socketRef.current?.disconnect();
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm;codecs=opus' });
      
      mediaRecorder.ondataavailable = async (e) => {
        if (e.data.size > 0 && socketRef.current) {
          const arrayBuffer = await e.data.arrayBuffer();
          socketRef.current.emit('audio-chunk', arrayBuffer);
        }
      };
      
      mediaRecorder.start(100);
      mediaRecorderRef.current = mediaRecorder;
      setIsRecording(true);
      setStatus('Live');
    } catch (err) {
      console.error('Error accessing microphone', err);
      setStatus('Microphone Error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
    }
    setIsRecording(false);
    setStatus('Ready to Broadcast');
  };

  return (
    <div className="player-card">
      <img src="/cover.jpg" alt="Cover Art" className="player-art" />
      <h2 style={{ margin: '0 0 0.5rem 0' }}>Your Stream</h2>
      
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '2rem', color: 'var(--text-muted)' }}>
        {isRecording && <span className="status-indicator status-live"></span>}
        <span>{status}</span>
      </div>
      
      {isRecording ? (
        <button className="btn" onClick={stopRecording}>
          Stop Broadcasting
        </button>
      ) : (
        <button className="btn btn-primary" onClick={startRecording} disabled={status === 'Disconnected'}>
          Start Broadcast
        </button>
      )}
    </div>
  );
};
