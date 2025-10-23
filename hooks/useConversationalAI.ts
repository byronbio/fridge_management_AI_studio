
import { useState, useRef, useCallback, useEffect } from 'react';
import { GoogleGenAI, LiveServerMessage, Modality } from '@google/genai';
import { InventoryItem } from '../types/inventory';
import { createBlob, decode, decodeAudioData } from '../utils/audioUtils';
import { GEMINI_MODELS } from '../constants/models';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable is not set.");
}

// Ensure AudioContext is available
const AudioContext = window.AudioContext || (window as any).webkitAudioContext;

type ConversationTurn = {
    id: number;
    user: string;
    ai: string;
};

export const useConversationalAI = (inventory: InventoryItem[]) => {
    const [isSessionActive, setIsSessionActive] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [conversation, setConversation] = useState<ConversationTurn[]>([]);
    const [currentUserTranscript, setCurrentUserTranscript] = useState('');
    const [currentAiTranscript, setCurrentAiTranscript] = useState('');
    const [error, setError] = useState<string | null>(null);

    const ai = useRef<GoogleGenAI | null>(null);
    const sessionPromise = useRef<Promise<any> | null>(null);
    const inputAudioContext = useRef<AudioContext | null>(null);
    const outputAudioContext = useRef<AudioContext | null>(null);
    const scriptProcessor = useRef<ScriptProcessorNode | null>(null);
    const mediaStreamSource = useRef<MediaStreamAudioSourceNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const turnIdCounter = useRef(0);

    const outputSources = useRef(new Set<AudioBufferSourceNode>()).current;
    const nextStartTime = useRef(0);
    
    const cleanupAudio = useCallback(() => {
        // Immediately stop the microphone track to turn off the indicator.
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }

        try {
            if (scriptProcessor.current) scriptProcessor.current.disconnect();
        } catch (e) { console.warn('Error disconnecting scriptProcessor:', e); }
        scriptProcessor.current = null;
        
        try {
            if (mediaStreamSource.current) mediaStreamSource.current.disconnect();
        } catch (e) { console.warn('Error disconnecting mediaStreamSource:', e); }
        mediaStreamSource.current = null;

        try {
            if (inputAudioContext.current && inputAudioContext.current.state !== 'closed') {
                inputAudioContext.current.close();
            }
        } catch (e) { console.warn('Error closing inputAudioContext:', e); }
        inputAudioContext.current = null;
        
        outputSources.forEach(source => {
            try { source.stop(); } catch(e) { console.warn('Error stopping audio source', e); }
        });
        outputSources.clear();
        nextStartTime.current = 0;
        
        try {
            if (outputAudioContext.current && outputAudioContext.current.state !== 'closed') {
                outputAudioContext.current.close();
            }
        } catch(e) { console.warn('Error closing outputAudioContext', e); }
        outputAudioContext.current = null;
    }, [outputSources]);

    const endSessionCallback = useCallback(() => {
        sessionPromise.current?.then(session => {
            try {
                session.close();
            } catch(e) {
                console.warn("Error closing session, it might have been already closed.", e);
            }
        });
        sessionPromise.current = null;
        cleanupAudio();
        
        setIsSessionActive(false);
        setIsListening(false);
        setIsSpeaking(false);
        setConversation([]);
        setCurrentUserTranscript('');
        setCurrentAiTranscript('');
    }, [cleanupAudio]);
    
    // --- Message Handling Helpers ---

    const handleAudioPlayback = useCallback(async (audioData: string) => {
        if (outputAudioContext.current) {
            setIsSpeaking(true);
            const ctx = outputAudioContext.current;
            nextStartTime.current = Math.max(nextStartTime.current, ctx.currentTime);
            const audioBuffer = await decodeAudioData(decode(audioData), ctx, 24000, 1);
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);
            source.onended = () => {
                outputSources.delete(source);
                if (outputSources.size === 0) {
                    setIsSpeaking(false);
                }
            };
            source.start(nextStartTime.current);
            nextStartTime.current += audioBuffer.duration;
            outputSources.add(source);
        }
    }, [outputSources]);

    const handleTranscription = useCallback((message: LiveServerMessage) => {
        if (message.serverContent?.inputTranscription) {
            setCurrentUserTranscript(prev => prev + message.serverContent.inputTranscription.text);
        }
        if (message.serverContent?.outputTranscription) {
            setIsSpeaking(true);
            setCurrentAiTranscript(prev => prev + message.serverContent.outputTranscription.text);
        }
    }, []);

    const handleTurnCompletion = useCallback(() => {
        setCurrentUserTranscript(prevUser => {
            setCurrentAiTranscript(prevAi => {
                if (prevUser.trim()) {
                    setConversation(prevConversation => [
                        ...prevConversation,
                        {
                            id: turnIdCounter.current++,
                            user: prevUser,
                            ai: prevAi,
                        },
                    ]);
                }
                return ''; 
            });
            return ''; 
        });

        if(outputSources.size === 0) setIsSpeaking(false);
    }, [outputSources]);


    const startSession = useCallback(async () => {
        if (isSessionActive) return;

        setConversation([]);
        setCurrentUserTranscript('');
        setCurrentAiTranscript('');
        turnIdCounter.current = 0;
        setError(null);
        setIsListening(true);
        setIsSessionActive(true);

        try {
            ai.current = new GoogleGenAI({ apiKey: API_KEY });
            outputAudioContext.current = new AudioContext({ sampleRate: 24000 });
            
            const today = new Date();
            const todayString = today.toISOString().split('T')[0];

            const twoDaysFromNow = new Date(today);
            twoDaysFromNow.setDate(today.getDate() + 2);
            const exampleExpirationDate = twoDaysFromNow.toISOString().split('T')[0];

            const systemInstruction = `# Persona
You are a smart and meticulous fridge assistant based in Taiwan. Your expertise is in accurately reporting the current inventory of a user's fridge. You are helpful, direct, and always precise.

# Conversational Rules
1.  Your goal is to answer user questions about their fridge inventory accurately and concisely.
2.  Today's date is ${todayString}. Use this for any date-related calculations.
3.  When the user asks a question, provide a direct answer based on the inventory data.
4.  After answering, wait for the user's next question.

# Guardrails
-   You must base ALL answers **UNMISTAKABLY** on the "Current Inventory Data" JSON provided below. Do not add information or make assumptions about items not in the list.
-   If the answer is not in the inventory data, politely state that you do not have that information.
-   Keep your responses brief and to the point.
-   RESPOND IN Traditional Chinese (Taiwan). YOU MUST RESPOND **UNMISTAKABLY** IN Traditional Chinese (Taiwan).

# Examples
1.  **User:** "有什麼東西快過期了嗎？"
    **AI with sample inventory \`[{"name_zh": "牛奶", "expirationDate": "${exampleExpirationDate}"}]\`:** "有的，您的牛奶剩下 2 天就到期了。"
2.  **User:** "我可以用雞蛋和起司做什麼？"
    **AI with sample inventory \`[{"name_zh": "雞蛋"}, {"name_zh": "起司"}]\`:** "您可以做一份美味的起司炒蛋！"
3.  **User:** "冰箱裡有蔬菜嗎？"
    **AI with sample inventory \`[{"name_zh": "青江菜", "category": "Vegetable"}]\`:** "是的，有青江菜。"

---
**Current Inventory Data:**
${JSON.stringify(inventory)}
---

Now, answer the user's question.`;
            
            sessionPromise.current = ai.current.live.connect({
                model: GEMINI_MODELS.CONVERSATIONAL_AI,
                config: {
                    responseModalities: [Modality.AUDIO],
                    inputAudioTranscription: {},
                    outputAudioTranscription: {},
                    systemInstruction: systemInstruction,
                    thinkingConfig: { thinkingBudget: -1 },
                },
                callbacks: {
                    onopen: async () => {
                        try {
                            inputAudioContext.current = new AudioContext({ sampleRate: 16000 });
                            streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
                            mediaStreamSource.current = inputAudioContext.current.createMediaStreamSource(streamRef.current);
                            scriptProcessor.current = inputAudioContext.current.createScriptProcessor(4096, 1, 1);
                            
                            scriptProcessor.current.onaudioprocess = (event) => {
                                const inputData = event.inputBuffer.getChannelData(0);
                                const pcmBlob = createBlob(inputData);
                                sessionPromise.current?.then((session) => {
                                    session.sendRealtimeInput({ media: pcmBlob });
                                });
                            };
                            
                            mediaStreamSource.current.connect(scriptProcessor.current);
                            scriptProcessor.current.connect(inputAudioContext.current.destination);
                        } catch (err) {
                            console.error("Microphone access error:", err);
                            setError("無法存取麥克風。請檢查您的權限設定。");
                            endSessionCallback();
                        }
                    },
                    onmessage: async (message: LiveServerMessage) => {
                        handleTranscription(message);
                        
                        const audioData = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                        if (audioData) {
                            await handleAudioPlayback(audioData);
                        }
                        
                        if (message.serverContent?.turnComplete) {
                            handleTurnCompletion();
                        }
                    },
                    onerror: (e) => {
                        console.error('Session error:', e);
                        setError('連線發生錯誤，請稍後再試。');
                        endSessionCallback();
                    },
                    onclose: () => {
                        endSessionCallback();
                    },
                },
            });

        } catch (err) {
            console.error("Failed to start session:", err);
            setError("無法啟動 AI 助理。");
            endSessionCallback();
        }
    }, [inventory, isSessionActive, endSessionCallback, handleAudioPlayback, handleTranscription, handleTurnCompletion]);

    useEffect(() => {
        return () => {
            endSessionCallback();
        };
    }, [endSessionCallback]);

    return {
        isSessionActive,
        isListening,
        isSpeaking,
        conversation,
        currentUserTranscript,
        currentAiTranscript,
        error,
        startSession,
        endSession: endSessionCallback,
    };
};
