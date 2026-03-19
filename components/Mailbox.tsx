
import React, { useState } from 'react';
import { Message } from '../types';

const Mailbox: React.FC<{ messages: Message[]; onClose: () => void; onAdd: (msg: Message) => void }> = ({ messages, onClose, onAdd }) => {
  const [inputText, setInputText] = useState('');

  const handleSubmit = () => {
    if (!inputText.trim()) return;
    onAdd({
      id: Date.now().toString(),
      name: '我',
      text: inputText,
      time: '刚刚'
    });
    setInputText('');
  };

  return (
    <div className="absolute inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-end justify-center">
      <div className="bg-[#fdf6e3] w-full max-w-md h-[80vh] rounded-t-[3rem] shadow-2xl flex flex-col overflow-hidden border-t-8 border-red-800">
        <div className="p-6 border-b border-red-100 flex justify-between items-center">
          <h2 className="text-2xl font-black text-red-950">惠寒邮筒</h2>
          <button onClick={onClose} className="w-10 h-10 rounded-full bg-red-50 text-red-900 flex items-center justify-center"><i className="fas fa-times"></i></button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map(msg => (
            <div key={msg.id} className="bg-white p-4 rounded-2xl shadow-sm border border-red-50">
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs font-black text-red-800">{msg.name}</span>
                <span className="text-[10px] text-gray-400">{msg.time}</span>
              </div>
              <p className="text-sm text-gray-700 leading-relaxed font-medium">{msg.text}</p>
            </div>
          ))}
        </div>

        <div className="p-6 bg-white border-t border-red-100 flex gap-2">
          <input 
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="在此留下你的正气感言..."
            className="flex-1 bg-gray-50 border-none rounded-xl px-4 text-sm focus:ring-2 focus:ring-red-800 outline-none"
          />
          <button 
            onClick={handleSubmit}
            className="w-12 h-12 bg-red-800 text-white rounded-xl flex items-center justify-center active:scale-95 transition-transform"
          >
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Mailbox;
