import React, { useState, useContext, useRef } from 'react';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';

const VoiceMessaging = () => {
  const { user } = useContext(AuthContext);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const recognitionRef = useRef(null);

  const MicIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 013-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
    </svg>
  );

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Voice Recognition.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => setIsRecording(true);
    
    recognition.onresult = (event) => {
      const current = event.resultIndex;
      const text = event.results[current][0].transcript;
      setTranscript(text);
      sendVoiceMessage(text);
    };

    recognition.onerror = (event) => {
      console.error(event.error);
      setIsRecording(false);
    };

    recognition.onend = () => setIsRecording(false);

    recognitionRef.current = recognition;
    recognition.start();
  };

  const sendVoiceMessage = async (text) => {
    try {
      await axios.post('http://localhost:5000/api/voice-message', { text }, {
        headers: { Authorization: `Bearer ${user.token}` }
      });
      alert('Voice message sent!');
      setTranscript('');
    } catch (err) {
      console.error(err);
      alert('Failed to send voice message.');
    }
  };

  return (
    <div className="glass-card p-8 flex flex-col items-center justify-center relative w-full h-full overflow-hidden group hover:shadow-float transition-all duration-300">
      <div className="absolute top-4 right-4 animate-fade-in">
        {isRecording ? (
          <span className="flex items-center text-xs font-bold text-danger-500 bg-danger-50 px-3 py-1 rounded-full ring-1 ring-danger-200 uppercase tracking-widest">
            <span className="w-2 h-2 bg-danger-500 rounded-full animate-pulse mr-2"></span> RECORDING
          </span>
        ) : (
           <span className="flex items-center text-xs font-bold text-gray-500 bg-gray-50 px-3 py-1 rounded-full ring-1 ring-gray-200 uppercase tracking-widest">
             READY
           </span>
        )}
      </div>

      <h3 className="text-2xl font-bold font-display text-gray-800 mb-6">Voice Assistant</h3>
      <button 
        onClick={startListening}
        className={`w-24 h-24 rounded-full flex items-center justify-center shadow-md transition-all duration-300 transform active:scale-90 ${isRecording ? 'bg-gradient-to-tr from-danger-500 to-danger-400 scale-110 shadow-lg ring-4 ring-danger-200' : 'bg-gradient-to-tr from-health-500 to-health-400 hover:scale-105 hover:shadow-lg'}`}
      >
        <MicIcon />
      </button>
      <p className="mt-6 text-gray-600 font-medium text-center text-lg min-h-[3rem] px-4 italic bg-white/50 py-2 rounded-xl border border-gray-100 max-w-sm w-full">
        {isRecording ? "Listening carefully..." : (transcript ? `"${transcript}"` : "Tap to speak a message to your caregiver")}
      </p>
    </div>
  );
};

export default VoiceMessaging;
