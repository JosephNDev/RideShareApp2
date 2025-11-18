import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ChatMessageProps {
  message: {
    id: string;
    sender: {
      name: string;
      avatar?: string;
      isDriver?: boolean;
    };
    text: string;
    timestamp: Date;
    isMine: boolean;
  };
}

export default function ChatMessage({ message }: ChatMessageProps) {
  return (
    <div
      className={`flex gap-3 ${message.isMine ? 'flex-row-reverse' : 'flex-row'}`}
      data-testid={`message-${message.id}`}
    >
      {!message.isMine && (
        <Avatar className="h-8 w-8 ring-2 ring-border/40">
          <AvatarImage src={message.sender.avatar} alt={message.sender.name} />
          <AvatarFallback className="bg-primary/10 text-primary text-xs">
            {message.sender.name.charAt(0)}
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={`flex flex-col gap-1 ${message.isMine ? 'items-end' : 'items-start'}`}>
        {!message.isMine && (
          <span className="text-xs font-medium text-muted-foreground">
            {message.sender.name}
          </span>
        )}
        <div
          className={`max-w-[70%] rounded-2xl px-4 py-2 ${
            message.isMine
              ? 'bg-primary text-primary-foreground rounded-br-sm'
              : 'bg-muted text-foreground rounded-bl-sm'
          }`}
        >
          <p className="text-sm">{message.text}</p>
        </div>
        <span className="text-xs text-muted-foreground">
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </span>
      </div>
    </div>
  );
}
