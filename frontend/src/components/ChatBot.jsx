import React, { useState, useRef, useEffect } from 'react';

/**
 * ChatBot.jsx — Assistant IA Blockchain
 * Powered by Hugging Face Inference API (Zephyr-7B-Beta, open-source)
 * Pas besoin de GPU local — tout tourne sur les serveurs HF !
 */

const HF_API_URL = "https://api-inference.huggingface.co/models/HuggingFaceH4/zephyr-7b-beta";

const SYSTEM_PROMPT = "Tu es un assistant expert en blockchain et Web3. " +
    "Tu aides les développeurs à comprendre les smart contracts Solidity, " +
    "les transactions Ethereum, la sécurité et l'architecture microservices. " +
    "Réponds de manière concise et technique. En français.";

const styles = {
    bubble: {
        position: 'fixed', bottom: '20px', right: '20px', width: '56px', height: '56px',
        borderRadius: '50%', backgroundColor: '#7c3aed', color: 'white', border: 'none',
        fontSize: '24px', cursor: 'pointer', boxShadow: '0 4px 15px rgba(124,58,237,0.4)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        transition: 'transform 0.2s', zIndex: 1000,
    },
    container: {
        position: 'fixed', bottom: '90px', right: '20px', width: '380px', height: '500px',
        backgroundColor: '#1a1a2e', borderRadius: '16px', display: 'flex', flexDirection: 'column',
        boxShadow: '0 10px 40px rgba(0,0,0,0.5)', border: '1px solid #333',
        overflow: 'hidden', zIndex: 999,
    },
    header: {
        padding: '14px 18px', background: 'linear-gradient(135deg, #7c3aed, #6d28d9)',
        color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    },
    messages: {
        flex: 1, overflowY: 'auto', padding: '14px',
        display: 'flex', flexDirection: 'column', gap: '10px',
    },
    userMsg: {
        alignSelf: 'flex-end', backgroundColor: '#7c3aed', color: 'white',
        padding: '10px 14px', borderRadius: '14px 14px 4px 14px', maxWidth: '80%',
        fontSize: '13px', lineHeight: '1.4',
    },
    botMsg: {
        alignSelf: 'flex-start', backgroundColor: '#2a2a4a', color: '#e2e8f0',
        padding: '10px 14px', borderRadius: '14px 14px 14px 4px', maxWidth: '80%',
        fontSize: '13px', lineHeight: '1.4', whiteSpace: 'pre-wrap',
    },
    inputArea: {
        display: 'flex', padding: '10px', borderTop: '1px solid #333', gap: '8px',
    },
    input: {
        flex: 1, padding: '10px 14px', borderRadius: '20px', border: '1px solid #444',
        backgroundColor: '#16162a', color: 'white', fontSize: '13px', outline: 'none',
    },
    sendBtn: {
        padding: '10px 16px', borderRadius: '20px', border: 'none',
        backgroundColor: '#7c3aed', color: 'white', cursor: 'pointer', fontSize: '14px',
    },
};

const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: "Salut ! \u{1F44B} Je suis ton assistant blockchain IA (Zephyr-7B). Pose-moi une question sur Solidity, les transactions, ou la s\u00e9cu !" }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const buildPrompt = (allMessages) => {
        // Format Zephyr chat template
        let prompt = "<|system|>\n" + SYSTEM_PROMPT + "\n";
        allMessages.forEach((m) => {
            if (m.role === 'user') {
                prompt += "<|user|>\n" + m.content + "\n";
            } else {
                prompt += "<|assistant|>\n" + m.content + "\n";
            }
        });
        prompt += "<|assistant|>\n";
        return prompt;
    };

    const sendMessage = async () => {
        if (!input.trim() || loading) return;

        const userMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setLoading(true);

        try {
            const prompt = buildPrompt(messages.concat(userMessage));

            const response = await fetch(HF_API_URL, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${import.meta.env.VITE_HF_TOKEN}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    inputs: prompt,
                    parameters: {
                        max_new_tokens: 250,
                        temperature: 0.7,
                        top_p: 0.9,
                        repetition_penalty: 1.1,
                        return_full_text: false,
                    },
                }),
            });

            if (!response.ok) {
                throw new Error(`HF API error: ${response.status}`);
            }

            const data = await response.json();

            // Handle different response formats
            let botText = "";
            if (Array.isArray(data) && data.length > 0) {
                botText = data[0].generated_text || "";
            } else if (data.generated_text) {
                botText = data.generated_text;
            } else {
                botText = JSON.stringify(data);
            }

            // Clean up response (remove trailing prompt if model repeats it)
            if (botText.includes("<|user|>")) {
                botText = botText.split("<|user|>")[0].trim();
            }

            setMessages(prev => [...prev, { role: 'assistant', content: botText }]);
        } catch (error) {
            console.error("ChatBot error:", error);
            setMessages(prev => [...prev, {
                role: 'assistant',
                content: `Erreur: ${error.message}. Vérifie ton token HF ou essaie plus tard.`
            }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {/* Bouton flottant */}
            <button
                style={styles.bubble}
                onClick={() => setIsOpen(!isOpen)}
                title="Assistant IA Blockchain"
            >
                {isOpen ? '✕' : '🤖'}
            </button>

            {/* Fenêtre du chat */}
            {isOpen && (
                <div style={styles.container}>
                    <div style={styles.header}>
                        <span>🤖 Assistant IA Blockchain</span>
                        <span style={{ fontSize: '12px', opacity: 0.8 }}>Zephyr-7B</span>
                    </div>

                    <div style={styles.messages}>
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                style={msg.role === 'user' ? styles.userMsg : styles.botMsg}
                            >
                                {msg.content}
                            </div>
                        ))}
                        {loading && (
                            <div style={styles.botMsg}>
                                <span>Typing...</span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <div style={styles.inputArea}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                            placeholder="Pose une question..."
                            style={styles.input}
                            disabled={loading}
                        />
                        <button
                            style={{ ...styles.sendBtn, opacity: loading ? 0.5 : 1 }}
                            onClick={sendMessage}
                            disabled={loading}

                        >
                            ➤
                        </button>
                    </div>
                </div>
            )}
        </>
    );
};

export default ChatBot;
