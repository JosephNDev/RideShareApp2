import { useState, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, MessageCircle } from "lucide-react";
import ChatMessage from './ChatMessage';

interface Message {
  id: string;
  sender: {
    name: string;
    avatar?: string;
    isDriver?: boolean;
  };
  text: string;
  timestamp: Date;
  isMine: boolean;
}

interface ChatPanelProps {
  driver?: {
    name: string;
    avatar?: string;
  };
  onSendMessage?: (text: string) => void;
}

export default function ChatPanel({ driver, onSendMessage }: ChatPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: { name: driver?.name || 'Driver', isDriver: true },
      text: "I'm on my way! Should be there in 5 minutes.",
      timestamp: new Date(Date.now() - 300000),
      isMine: false
    }
  ]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      sender: { name: 'You' },
      text: inputText,
      timestamp: new Date(),
      isMine: true
    };

    console.log('Sending message:', inputText);
    setMessages(prev => [...prev, newMessage]);
    setInputText('');
    onSendMessage?.(inputText);
  };

  return (
    <Card className="flex h-full flex-col border-border/40 bg-card/50 backdrop-blur-md overflow-hidden">
      <div className="flex items-center gap-3 border-b border-border/40 bg-card/80 backdrop-blur-lg px-4 py-3">
        <MessageCircle className="h-5 w-5 text-primary" />
        <h3 className="font-semibold">Chat with {driver?.name || 'Driver'}</h3>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4">
        {messages.map(message => (
          <ChatMessage key={message.id} message={message} />
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="border-t border-border/40 bg-card/80 backdrop-blur-lg p-4">
        <div className="flex gap-2">
          <Input
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
            data-testid="input-message"
          />
          <Button
            type="submit"
            size="icon"
            disabled={!inputText.trim()}
            data-testid="button-send-message"
          >
            <Send className="h-5 w-5" />
          </Button>
        </div>
      </form>
    </Card>
  );
}
