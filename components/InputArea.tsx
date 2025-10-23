import React, { useState, useEffect, useRef } from 'react';
import { PlusIcon, MicrophoneIcon, StopCircleIcon, SpinnerIcon, XMarkIcon, CameraIcon } from './icons/Icons';
import { useSpeechRecognition } from '../hooks/useSpeechRecognition';
import { CameraModal } from './CameraModal';

interface InputAreaProps {
  onSubmit: (prompt: string) => void;
  isProcessing: boolean;
  view: 'inventory' | 'shopping';
}

export const InputArea: React.FC<InputAreaProps> = ({ onSubmit, isProcessing, view }) => {
  const [inputValue, setInputValue] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const { 
    isRecording, 
    transcript, 
    isSupported, 
    startRecording, 
    stopRecording, 
    setTranscript 
  } = useSpeechRecognition();
  
  const isInventoryView = view === 'inventory';

  useEffect(() => {
    if (transcript) {
      setInputValue(transcript);
    }
  }, [transcript]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [inputValue]);

  const isCurrentlyProcessing = isProcessing;

  const submitInput = () => {
    if (inputValue.trim() && !isCurrentlyProcessing) {
      onSubmit(inputValue);
      setInputValue('');
      setTranscript('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitInput();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        submitInput();
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const clearInput = () => {
    setInputValue('');
    setTranscript('');
    textareaRef.current?.focus();
  };

  const handleRecognitionComplete = (text: string) => {
    if (text) {
        setInputValue(prev => prev ? `${prev}、${text}` : text);
    }
    setIsCameraOpen(false);
    textareaRef.current?.focus();
  };
  
  const placeholderText = isInventoryView
    ? "試著輸入：2 瓶牛奶 3 天後到期、一把蔥..."
    : "試著輸入：牛奶、雞蛋和麵包...";

  const submitButtonText = isInventoryView ? "新增物品" : "新增至清單";
  
  const micButtonClasses = isRecording
    ? 'bg-red-500 text-white'
    : isInventoryView
      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
      : 'bg-gray-900 text-gray-300 hover:bg-gray-700';

  const submitButtonClasses = isInventoryView
    ? 'bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300'
    : 'bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300';
  
  return (
    <>
      <div className="bg-white p-6 rounded-2xl shadow-lg w-full max-w-3xl mx-auto mb-8">
        <form onSubmit={handleSubmit} className="flex items-end gap-3">
          <div className="relative flex-grow">
            <textarea
              ref={textareaRef}
              rows={1}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholderText}
              className="w-full pl-4 pr-12 py-3 border-2 bg-gray-800 text-white placeholder-gray-400 border-gray-700 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-200 resize-none overflow-hidden"
              disabled={isCurrentlyProcessing || isRecording}
            />
            {inputValue && !isCurrentlyProcessing && !isRecording && (
              <button
                type="button"
                onClick={clearInput}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 bg-gray-600 text-gray-300 hover:bg-gray-500 rounded-full transition-colors"
                aria-label="清除輸入"
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            )}
          </div>
          
          <button
            type="button"
            onClick={() => setIsCameraOpen(true)}
            disabled={isCurrentlyProcessing || isRecording}
            className={`p-3 rounded-xl transition-colors duration-200 ${micButtonClasses} disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0`}
            aria-label="使用相機辨識"
          >
            <CameraIcon className="w-7 h-7" />
          </button>

          {isSupported && (
              <button
              type="button"
              onClick={toggleRecording}
              disabled={isCurrentlyProcessing}
              className={`p-3 rounded-xl transition-colors duration-200 ${micButtonClasses} disabled:opacity-50 disabled:cursor-not-allowed flex-shrink-0`}
              aria-label={isRecording ? '停止錄音' : '開始錄音'}
              >
              {isRecording ? <StopCircleIcon className="w-7 h-7" /> : <MicrophoneIcon className="w-7 h-7" />}
              </button>
          )}
          
          <button
            type="submit"
            disabled={isCurrentlyProcessing || isRecording || !inputValue.trim()}
            className={`flex justify-center items-center gap-2 px-3 sm:px-6 py-3 text-white font-semibold rounded-xl disabled:cursor-not-allowed transition duration-200 flex-shrink-0 ${submitButtonClasses}`}
          >
            {isCurrentlyProcessing ? (
              <>
                <SpinnerIcon className="w-7 h-7" />
                <span className="hidden sm:inline">{'處理中...'}</span>
              </>
            ) : (
              <>
                <PlusIcon className="w-7 h-7" />
                <span className="hidden sm:inline">{submitButtonText}</span>
              </>
            )}
          </button>
        </form>
        <style>{`
          @keyframes fade-in {
            from { opacity: 0; }
            to { opacity: 1; }
          }
          .animate-fade-in { animation: fade-in 0.3s ease-out forwards; }
        `}</style>
      </div>
      <CameraModal 
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onRecognitionComplete={handleRecognitionComplete}
      />
    </>
  );
};