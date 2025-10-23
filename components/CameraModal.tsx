import React, { useState, useRef, useEffect, useCallback } from 'react';
import { XMarkIcon, CheckIcon as UseIcon, SpinnerIcon, ExclamationTriangleIcon } from './icons/Icons';
import { recognizeFoodFromImage } from '../services/geminiService';

interface CameraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRecognitionComplete: (text: string) => void;
}

export const CameraModal: React.FC<CameraModalProps> = ({ isOpen, onClose, onRecognitionComplete }) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const cleanup = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    setStream(null);
    setCapturedImage(null);
    setIsLoading(false);
    setError(null);
  }, [stream]);
  
  const startCamera = useCallback(async () => {
      cleanup();
      try {
          const mediaStream = await navigator.mediaDevices.getUserMedia({ 
              video: { facingMode: "environment" } 
          });
          setStream(mediaStream);
          if (videoRef.current) {
              videoRef.current.srcObject = mediaStream;
          }
      } catch (err) {
          console.error("Error accessing camera:", err);
          setError("無法存取相機。請檢查您的瀏覽器權限設定。");
      }
  }, [cleanup]);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      cleanup();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        setCapturedImage(canvas.toDataURL('image/jpeg', 0.9));
      }
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    setError(null);
  };

  const handleUsePhoto = async () => {
    if (!capturedImage) return;
    setIsLoading(true);
    setError(null);
    try {
      const base64Data = capturedImage.split(',')[1];
      const resultText = await recognizeFoodFromImage(base64Data);
      onRecognitionComplete(resultText);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "發生未知錯誤。");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div 
        className="fixed inset-0 bg-black bg-opacity-80 z-50 flex justify-center items-center p-4 transition-opacity duration-300" 
        aria-modal="true" 
        role="dialog"
    >
        <div className="relative w-full max-w-2xl h-[85vh] bg-black rounded-2xl overflow-hidden flex flex-col justify-center items-center shadow-2xl">
            {/* Close Button */}
            <button onClick={onClose} className="absolute top-4 right-4 z-20 p-2 bg-black/50 text-white rounded-full hover:bg-black/70 transition-colors" aria-label="關閉相機">
                <XMarkIcon className="w-7 h-7" />
            </button>
            
            {error && (
                <div className="text-center text-white p-4 z-20 bg-red-900/80 rounded-lg">
                    <ExclamationTriangleIcon className="w-12 h-12 mx-auto mb-2 text-red-400" />
                    <p className="font-semibold text-lg">{error}</p>
                    <button onClick={startCamera} className="mt-4 px-4 py-2 bg-blue-600 rounded-lg hover:bg-blue-700">重試</button>
                </div>
            )}

            {!error && (
                <>
                    <video ref={videoRef} autoPlay playsInline className={`w-full h-full object-cover transition-opacity duration-300 ${capturedImage ? 'opacity-0' : 'opacity-100'}`} />
                    <canvas ref={canvasRef} className={`absolute top-0 left-0 w-full h-full object-cover transition-opacity duration-300 ${capturedImage ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />

                    {isLoading && (
                        <div className="absolute inset-0 bg-black/70 flex flex-col justify-center items-center gap-4 z-30">
                            <SpinnerIcon className="w-16 h-16 text-white" />
                            <p className="text-white text-2xl font-semibold">正在辨識中...</p>
                        </div>
                    )}
                
                    {/* Controls */}
                    <div className="absolute bottom-6 left-0 right-0 flex justify-center items-center gap-12 z-20">
                        {capturedImage ? (
                            <>
                                <button onClick={handleRetake} disabled={isLoading} className="flex flex-col items-center gap-2 text-white disabled:opacity-50">
                                    <div className="w-16 h-16 bg-white/30 rounded-full backdrop-blur-sm flex items-center justify-center">
                                        <span className="text-3xl" role="img" aria-label="重拍">🔄</span>
                                    </div>
                                    <span className="font-semibold">重拍</span>
                                </button>
                                <button onClick={handleUsePhoto} disabled={isLoading} className="flex flex-col items-center gap-2 text-white disabled:opacity-50">
                                    <div className="p-4 bg-green-500 rounded-full backdrop-blur-sm ring-4 ring-green-500/50">
                                        <UseIcon className="w-8 h-8"/>
                                    </div>
                                    <span className="font-semibold">使用照片</span>
                                </button>
                            </>
                        ) : (
                            <button onClick={handleCapture} className="w-20 h-20 bg-white rounded-full flex justify-center items-center ring-4 ring-white/50 ring-offset-4 ring-offset-black/20" aria-label="拍照">
                                <div className="w-16 h-16 bg-white rounded-full border-4 border-black"></div>
                            </button>
                        )}
                    </div>
                </>
            )}
        </div>
    </div>
  );
};
