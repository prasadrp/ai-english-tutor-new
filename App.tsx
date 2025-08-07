
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Message, Sender } from './types';
import { useSpeech } from './hooks/useSpeech';
import { streamChatResponse } from './services/geminiService';
import { MicrophoneIcon, SendIcon, SettingsIcon, LoadingSpinner, VolumeUpIcon, VolumeOffIcon } from './components/icons';
import ChatMessage from './components/ChatMessage';
import SettingsPanel from './components/SettingsPanel';

const App: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        { id: 'init', text: "Hello! I'm Alex, your AI English tutor. Let's start a conversation. You can type or use the microphone to talk.", sender: Sender.AI, isSpoken: true }
    ]);
    const [currentInput, setCurrentInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    
    const { 
      isListening, 
      transcript,
      setTranscript,
      startListening, 
      stopListening, 
      speak,
      voices,
      selectedVoiceURI,
      setSelectedVoiceURI,
      isSpeechSupported 
    } = useSpeech();

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const wasListening = useRef(isListening);

    useEffect(() => {
      if (transcript) {
        setCurrentInput(transcript);
      }
    }, [transcript]);

    useEffect(() => {
      chatContainerRef.current?.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: 'smooth'
      });
    }, [messages]);

    const handleMuteToggle = () => {
        const newMutedState = !isMuted;
        setIsMuted(newMutedState);
        if (newMutedState) {
            window.speechSynthesis.cancel(); // Stop any current speech when muting
        } else {
            // When unmuting, find the last unspoken AI message and play it.
            const lastUnspokenAiMessage = [...messages].reverse().find(
                (msg) => msg.sender === Sender.AI && !msg.isSpoken && msg.text
            );
            if (lastUnspokenAiMessage) {
                speak(lastUnspokenAiMessage.text);
                setMessages((prevMessages) =>
                    prevMessages.map((msg) =>
                        msg.id === lastUnspokenAiMessage.id ? { ...msg, isSpoken: true } : msg
                    )
                );
            }
        }
    };

    const handleSendMessage = useCallback(async (messageText: string) => {
        const text = messageText.trim();
        if (!text || isLoading) return;

        const newUserMessage: Message = { id: Date.now().toString(), text, sender: Sender.User };
        setMessages(prev => [...prev, newUserMessage]);
        setCurrentInput('');
        setTranscript('');
        setIsLoading(true);

        try {
            const stream = await streamChatResponse(text);
            let fullResponse = '';
            const aiMessageId = (Date.now() + 1).toString();

            setMessages(prev => [...prev, { id: aiMessageId, text: '', sender: Sender.AI, isSpoken: false }]);
            
            for await (const chunk of stream) {
                const chunkText = chunk.text;
                fullResponse += chunkText;
                setMessages(prev => prev.map(m => m.id === aiMessageId ? { ...m, text: fullResponse } : m));
            }
            
            const willSpeak = !isMuted;
            if (willSpeak) {
                speak(fullResponse);
            }
            setMessages(prev => prev.map(m => m.id === aiMessageId ? { ...m, isSpoken: willSpeak } : m));

        } catch (error) {
            console.error("Error fetching AI response:", error);
            const errorId = (Date.now() + 1).toString();
            const errorMessageText = "Sorry, I'm having a little trouble right now. Please try again in a moment.";
            const willSpeak = !isMuted;
            
            const errorMessage: Message = { 
                id: errorId, 
                text: errorMessageText, 
                sender: Sender.AI,
                isSpoken: willSpeak
            };
            setMessages(prev => [...prev, errorMessage]);
            
            if (willSpeak) {
                speak(errorMessageText);
            }
        } finally {
            setIsLoading(false);
        }
    }, [isLoading, speak, setTranscript, isMuted]);

    useEffect(() => {
        if (wasListening.current && !isListening && transcript.trim()) {
            handleSendMessage(transcript);
        }
        wasListening.current = isListening;
    }, [isListening, transcript, handleSendMessage]);



    const handleMicClick = () => {
        if (isListening) {
            stopListening();
        } else {
            startListening();
        }
    };

    return (
        <div className="h-screen w-screen bg-slate-900 text-white flex flex-col font-sans">
            <header className="flex justify-between items-center p-4 border-b border-slate-700 bg-slate-800/50 backdrop-blur-sm">
                <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-sky-400 to-cyan-300">
                    AI English Tutor
                </h1>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={handleMuteToggle}
                        className="p-2 rounded-full hover:bg-slate-700 transition-colors"
                        aria-label={isMuted ? "Unmute" : "Mute"}
                    >
                        {isMuted ? (
                            <VolumeOffIcon className="w-6 h-6 text-slate-300" />
                        ) : (
                            <VolumeUpIcon className="w-6 h-6 text-slate-300" />
                        )}
                    </button>
                    <button 
                        onClick={() => setIsSettingsOpen(true)}
                        className="p-2 rounded-full hover:bg-slate-700 transition-colors"
                        aria-label="Open voice settings"
                    >
                        <SettingsIcon className="w-6 h-6 text-slate-300"/>
                    </button>
                </div>
            </header>

            <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
                {messages.map(msg => <ChatMessage key={msg.id} message={msg} />)}
                {isLoading && (
                    <div className="flex justify-start">
                         <div className="bg-slate-700 self-start rounded-bl-none max-w-xl p-4 rounded-2xl">
                             <LoadingSpinner className="w-6 h-6 animate-spin text-sky-400" />
                         </div>
                    </div>
                )}
            </main>

            <footer className="p-4 border-t border-slate-700 bg-slate-900">
                <div className="max-w-3xl mx-auto flex items-center gap-2">
                    {isSpeechSupported && (
                        <button
                            onClick={handleMicClick}
                            className={`p-3 rounded-full transition-colors duration-200 flex-shrink-0 ${
                                isListening ? 'bg-red-600 hover:bg-red-700 animate-pulse' : 'bg-sky-600 hover:bg-sky-700'
                            }`}
                            aria-label={isListening ? 'Stop listening' : 'Start listening'}
                        >
                            <MicrophoneIcon className="w-6 h-6 text-white" />
                        </button>
                    )}
                    <input
                        type="text"
                        value={currentInput}
                        onChange={(e) => setCurrentInput(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSendMessage(currentInput)}
                        placeholder={isListening ? 'Listening...' : 'Type or say something...'}
                        className="w-full bg-slate-800 border border-slate-700 rounded-full py-3 px-5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500 transition-all"
                        disabled={isLoading}
                    />
                    <button
                        onClick={() => handleSendMessage(currentInput)}
                        disabled={!currentInput.trim() || isLoading}
                        className="p-3 rounded-full bg-sky-600 hover:bg-sky-700 disabled:bg-slate-700 disabled:cursor-not-allowed transition-colors duration-200 flex-shrink-0"
                        aria-label="Send message"
                    >
                        <SendIcon className="w-6 h-6 text-white" />
                    </button>
                </div>
            </footer>
            
            <SettingsPanel 
                isOpen={isSettingsOpen}
                onClose={() => setIsSettingsOpen(false)}
                voices={voices}
                selectedVoiceURI={selectedVoiceURI}
                onSelectVoice={setSelectedVoiceURI}
            />
        </div>
    );
};

export default App;