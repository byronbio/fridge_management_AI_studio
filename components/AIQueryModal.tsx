import React, { useEffect, useRef } from 'react';
import { InventoryItem } from '../types/inventory';
import { useConversationalAI } from '../hooks/useConversationalAI';
import { XMarkIcon, MicrophoneIcon, SparklesIcon, StopCircleIcon } from './icons/Icons';

interface AIQueryModalProps {
    isOpen: boolean;
    onClose: () => void;
    inventory: InventoryItem[];
}

const SpeakerIcon: React.FC<{isSpeaking: boolean}> = ({ isSpeaking }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={`w-6 h-6 ${isSpeaking ? 'animate-pulse' : ''}`}>
      <path fillRule="evenodd" d="M8.25 4.5a.75.75 0 01.75.75v13.5a.75.75 0 01-1.5 0V5.25a.75.75 0 01.75-.75zM12 4.5a.75.75 0 01.75.75v13.5a.75.75 0 01-1.5 0V5.25a.75.75 0 01.75-.75zM4.5 7.5a.75.75 0 000 1.5h.75v6H4.5a.75.75 0 000 1.5H6a.75.75 0 00.75-.75v-7.5A.75.75 0 006 6.75H5.25a.75.75 0 00-.75.75zM18.75 6.75a.75.75 0 00-.75.75v7.5a.75.75 0 00.75.75H19.5a.75.75 0 000-1.5h-.75V7.5h.75a.75.75 0 000-1.5h-1.5z" clipRule="evenodd" />
      <path d="M15.75 4.5a.75.75 0 01.75.75v13.5a.75.75 0 01-1.5 0V5.25a.75.75 0 01.75-.75z" />
    </svg>
);

const ThinkingDots: React.FC = () => (
    <div className="flex items-center gap-1">
        <span>正在思考</span>
        <span className="animate-bounce [animation-delay:-0.3s]">.</span>
        <span className="animate-bounce [animation-delay:-0.15s]">.</span>
        <span className="animate-bounce">.</span>
    </div>
);


export const AIQueryModal: React.FC<AIQueryModalProps> = ({ isOpen, onClose, inventory }) => {
    const {
        isSessionActive,
        isListening,
        isSpeaking,
        conversation,
        currentUserTranscript,
        currentAiTranscript,
        error,
        startSession,
        endSession,
    } = useConversationalAI(inventory);
    
    const chatContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (isOpen) {
            startSession();
        } else {
            endSession();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);

    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [conversation, currentUserTranscript, currentAiTranscript, error]);

    if (!isOpen) return null;
    
    const getStatusText = () => {
        if (error) return "發生錯誤";
        if (isSpeaking && !currentAiTranscript && conversation.length === 0 && !currentUserTranscript) return <ThinkingDots />;
        if (isSpeaking) return "正在回答...";
        if (isListening) return "正在聆聽...";
        if (!isSessionActive) return "準備就緒";
        return "請說出您的問題";
    };

    const WelcomeMessage = () => (
        <div className="flex flex-col items-center justify-center h-full text-center text-gray-400">
            <SparklesIcon className="w-16 h-16 mb-4 text-blue-500" />
            <h3 className="text-2xl font-bold text-white mb-2">我能為您做什麼？</h3>
            <p className="mb-6">您可以問我關於冰箱裡食材的問題。</p>
            <div className="space-y-2 text-left bg-gray-700/50 p-4 rounded-lg">
                <p className="text-base font-bold">例如：</p>
                <p className="font-mono text-base font-bold">"哪些東西快過期了？"</p>
                <p className="font-mono text-base font-bold">"我可以用雞蛋和牛奶做什麼？"</p>
                <p className="font-mono text-base font-bold">"冰箱裡有多少水果？"</p>
            </div>
        </div>
    );

    const hasContent = conversation.length > 0 || currentUserTranscript || currentAiTranscript || error;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4 transition-opacity duration-300" 
            aria-modal="true" 
            role="dialog"
            onClick={onClose}
        >
            <div 
                className="bg-gray-800 text-white rounded-2xl shadow-xl w-full max-w-lg p-6 transform transition-all duration-300 scale-95 opacity-0 animate-fade-in-scale flex flex-col h-[80vh] max-h-[700px]" 
                onClick={(e) => e.stopPropagation()}
                style={{ animationFillMode: 'forwards' }}
            >
                <div className="flex justify-between items-center mb-4 flex-shrink-0">
                    <div className="flex items-center gap-3">
                        <SparklesIcon className="w-7 h-7 text-blue-400" />
                        <h2 className="text-2xl font-bold">AI 助理</h2>
                    </div>
                    <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-700 transition-colors" aria-label="關閉">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </div>
                
                <div ref={chatContainerRef} className="flex-grow overflow-y-auto pr-2 space-y-6 py-4">
                     {!hasContent ? (
                        <WelcomeMessage />
                    ) : (
                        <>
                            {conversation.map(turn => (
                                <React.Fragment key={turn.id}>
                                    {turn.user && (
                                        <div className="flex justify-end items-end gap-3 animate-fade-in-up">
                                            <p className="bg-blue-600 rounded-2xl rounded-br-lg px-5 py-3 max-w-sm text-xl">{turn.user}</p>
                                            <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center flex-shrink-0">
                                                <span className="text-2xl" role="img" aria-label="使用者">🍳</span>
                                            </div>
                                        </div>
                                    )}
                                    {turn.ai && (
                                        <div className="flex justify-start items-end gap-3 animate-fade-in-up">
                                            <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0">
                                                <SparklesIcon className="w-6 h-6 text-blue-300" />
                                            </div>
                                            <p className="bg-gray-700 rounded-2xl rounded-bl-lg px-5 py-3 max-w-sm text-xl">{turn.ai}</p>
                                        </div>
                                    )}
                                </React.Fragment>
                            ))}
                            {currentUserTranscript && (
                                <div className="flex justify-end items-end gap-3 animate-fade-in-up">
                                    <p className="bg-blue-600 rounded-2xl rounded-br-lg px-5 py-3 max-w-sm text-xl">{currentUserTranscript}</p>
                                    <div className="w-10 h-10 rounded-full bg-gray-600 flex items-center justify-center flex-shrink-0">
                                        <span className="text-2xl" role="img" aria-label="使用者">🍳</span>
                                    </div>
                                </div>
                            )}
                            {currentAiTranscript && (
                                <div className="flex justify-start items-end gap-3 animate-fade-in-up">
                                     <div className={`w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center flex-shrink-0 transition-colors ${isSpeaking ? 'bg-blue-500/50' : ''}`}>
                                        <SparklesIcon className="w-6 h-6 text-blue-300" />
                                    </div>
                                     <p className="bg-gray-700 rounded-2xl rounded-bl-lg px-5 py-3 max-w-sm text-xl">{currentAiTranscript}</p>
                                </div>
                            )}
                        </>
                    )}
                    {error && (
                         <div className="text-center p-4 bg-red-900/50 text-red-300 rounded-lg animate-fade-in-up">{error}</div>
                    )}
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-700 flex flex-col items-center flex-shrink-0">
                    <div className="h-8 mb-4 text-center text-gray-400 font-medium flex items-center gap-2">
                        {isSpeaking && <SpeakerIcon isSpeaking={isSpeaking} />}
                        <div>{getStatusText()}</div>
                    </div>
                    <button
                        onClick={isSessionActive ? endSession : startSession}
                        className={`relative p-5 rounded-full transition-all duration-200 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-gray-800 ${
                            isListening ? 'bg-red-500 hover:bg-red-600 ring-red-400' 
                                        : 'bg-blue-600 hover:bg-blue-700 ring-blue-500'
                        }`}
                        aria-label={isSessionActive ? '停止對話' : '開始對話'}
                    >
                        {isListening && <span className="absolute inset-0 rounded-full bg-red-400 animate-ping"></span>}
                        {isListening ? <StopCircleIcon className="w-8 h-8 relative z-10"/> : <MicrophoneIcon className="w-8 h-8 relative z-10" />}
                    </button>
                </div>

            </div>
            <style>{`
                @keyframes fade-in-scale {
                    from { transform: scale(0.95); opacity: 0; }
                    to { transform: scale(1); opacity: 1; }
                }
                .animate-fade-in-scale { animation: fade-in-scale 0.2s ease-out forwards; }

                @keyframes fade-in-up {
                    from { opacity: 0; transform: translateY(10px); }
                    to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in-up { animation: fade-in-up 0.3s ease-out forwards; }
            `}</style>
        </div>
    );
};