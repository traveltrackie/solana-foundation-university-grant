import React, { useState, useEffect, useRef } from 'react';
import { useGame } from '../../context/GameContext';
import { EnhancedButton } from './AdventureComponents';

const GameChat = () => {
  const { gameState, submitPuzzleAnswer, addMessage } = useGame(); // Or a more generic submitUserMessage
  const [chatInput, setChatInput] = useState('');
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(scrollToBottom, [gameState.messages]);

  const getMessageIcon = (role) => {
    if (role === 'user') return "person";
    // Add more role-to-icon mappings if needed later
    return "smart_toy";
  };

  const getMessageBubbleStyle = (role) => {
    if (role === 'user') return "user-message";
    return "assistant-message";
  };

  const handleSendMessage = () => {
    if (chatInput.trim() === '') return;

    // For now, assuming chat input is primarily for puzzle answers when in solving_puzzle step
    // This logic might need to be more sophisticated based on current_step
    if (gameState.current_step === 'solving_puzzle') {
        // The submitPuzzleAnswer in context should handle adding user & assistant messages
        submitPuzzleAnswer(chatInput);
    } else {
        // For other steps, or if chat is used for general commands (not implemented yet)
        addMessage({ role: 'user', content: chatInput });
        // And then potentially a generic handler:
        // handleGenericCommand(chatInput);
        addMessage({ role: 'assistant', content: "I can only process puzzle answers right now."});
    }
    setChatInput('');
  };

  const latestMessage = gameState.messages.length > 0 ? gameState.messages[gameState.messages.length - 1] : null;
  const olderMessages = gameState.messages.slice(0, -1);

  return (
    <div className="game-chat-container">
      <div className="game-chat-header">
        <h5>Game Chat</h5>
        <Button
          variant="icon"
          icon={isHistoryOpen ? 'expand_less' : 'expand_more'}
          onClick={() => setIsHistoryOpen(!isHistoryOpen)}
          title={isHistoryOpen ? "Hide History" : "Show History"}
          aria-label={isHistoryOpen ? "Hide chat history" : "Show chat history"}
          style={{ color: 'var(--color-tan)' }}
          className="toggle-chat-button-override" // For potential minor layout adjustments
        />
      </div>

      <div className="messages-area">
        {isHistoryOpen && olderMessages.map((msg, index) => (
          <div key={`hist-${index}`} className={`message-container ${getMessageBubbleStyle(msg.role)}`}>
            <span className="material-icons-round message-avatar">{getMessageIcon(msg.role)}</span>
            <div className="message-content">{msg.content}</div>
          </div>
        ))}
        {latestMessage && (
             <div key="latest" className={`message-container ${getMessageBubbleStyle(latestMessage.role)}`}>
                <span className="material-icons-round message-avatar">{getMessageIcon(latestMessage.role)}</span>
                <div className="message-content">{latestMessage.content}</div>
            </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-container">
        <input
          type="text"
          className="chat-input"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
          placeholder="Type your answer or command..."
        />
        <Button
          variant="icon"
          icon="send"
          onClick={handleSendMessage}
          title="Send Message"
          aria-label="Send Message"
          style={{ backgroundColor: 'var(--color-tan)', color: 'var(--color-dark-brown)' }}
          className="send-button-override" // For potential minor layout adjustments
        />
      </div>
    </div>
  );
};

export default GameChat;
