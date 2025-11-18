import ChatPanel from '../ChatPanel';

export default function ChatPanelExample() {
  return (
    <div className="h-96">
      <ChatPanel
        driver={{ name: 'Michael Chen' }}
        onSendMessage={(text) => console.log('Message sent:', text)}
      />
    </div>
  );
}
