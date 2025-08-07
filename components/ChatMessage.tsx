
import React from 'react';
import { Message, Sender } from '../types';

interface ChatMessageProps {
  message: Message;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === Sender.User;

  const bubbleClasses = isUser
    ? 'bg-sky-600 self-end rounded-br-none'
    : 'bg-slate-700 self-start rounded-bl-none';
  
  const containerClasses = isUser ? 'justify-end' : 'justify-start';

  return (
    <div className={`w-full flex ${containerClasses} mb-4`}>
        <div className={`max-w-xl p-4 rounded-2xl text-white ${bubbleClasses} transition-all duration-300`}>
            <p className="whitespace-pre-wrap">{message.text}</p>
        </div>
    </div>
  );
};

export default ChatMessage;
