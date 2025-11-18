import ChatMessage from '../ChatMessage';

export default function ChatMessageExample() {
  const messages = [
    {
      id: '1',
      sender: { name: 'Michael Chen', isDriver: true },
      text: "I'm on my way! Should be there in 5 minutes.",
      timestamp: new Date(Date.now() - 300000),
      isMine: false
    },
    {
      id: '2',
      sender: { name: 'You' },
      text: "Great! I'll be waiting outside.",
      timestamp: new Date(Date.now() - 180000),
      isMine: true
    },
    {
      id: '3',
      sender: { name: 'Michael Chen', isDriver: true },
      text: "I see you! Silver Toyota Camry.",
      timestamp: new Date(),
      isMine: false
    }
  ];

  return (
    <div className="flex flex-col gap-4 p-4 max-w-md mx-auto">
      {messages.map(msg => (
        <ChatMessage key={msg.id} message={msg} />
      ))}
    </div>
  );
}
