
import React, { useState, useEffect, useRef } from 'react';
import { Message } from './types';
import { sendMessageStream } from './services/geminiService';
import ChatMessage from './components/ChatMessage';
import ChatInput from './components/ChatInput';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Start the conversation with the bot's first question.
    const startConversation = async () => {
        setIsLoading(true);
        const initialBotMessage: Message = { role: 'model', content: '' };
        setMessages([initialBotMessage]);
        
        let fullResponse = '';
        try {
            const stream = sendMessageStream("Hello, start the conversation.");
            for await (const chunk of stream) {
                fullResponse += chunk;
                setMessages([{ ...initialBotMessage, content: fullResponse }]);
            }
        } catch (error) {
            console.error("Failed to start conversation:", error);
            setMessages([{ role: 'model', content: "I'm having trouble starting. Please refresh the page." }]);
        } finally {
            setIsLoading(false);
        }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
    startConversation();
  }, []);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (userInput: string) => {
    if (!userInput.trim()) return;

    const userMessage: Message = { role: 'user', content: userInput };
    const newMessages: Message[] = [...messages, userMessage];
    setMessages(newMessages);
    setIsLoading(true);

    const botMessagePlaceholder: Message = { role: 'model', content: '' };
    setMessages(prev => [...prev, botMessagePlaceholder]);
    
    let fullResponse = '';
    try {
        const stream = sendMessageStream(userInput);
        for await (const chunk of stream) {
            fullResponse += chunk;
            setMessages(prev => {
                const updatedMessages = [...prev];
                updatedMessages[updatedMessages.length - 1].content = fullResponse;
                return updatedMessages;
            });
        }
    } catch (error) {
        console.error("Streaming error:", error);
        setMessages(prev => {
            const updatedMessages = [...prev];
            updatedMessages[updatedMessages.length - 1].content = "Sorry, something went wrong.";
            return updatedMessages;
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-slate-50 font-sans">
      <header className="p-4 bg-white border-b border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-800 text-center">
          ChainMate: Supply-Chain Assistant
        </h1>
      </header>
      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6">
        <div className="max-w-4xl mx-auto">
          {messages.map((msg, index) => (
            <ChatMessage key={index} message={msg} />
          ))}
        </div>
      </main>
      <footer className="sticky bottom-0 left-0 right-0">
          <div className="max-w-4xl mx-auto">
            <ChatInput onSendMessage={handleSendMessage} isLoading={isLoading} />
          </div>
      </footer>
    </div>
  );
};

export default App;
