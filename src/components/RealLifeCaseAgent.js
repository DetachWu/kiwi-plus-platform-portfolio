import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './RealLifeCaseAgent.css';

const RealLifeCaseAgent = ({ currentCase, codeSnapshot, conversationRecords, updateConversationRecord }) => {
    const [currentConversation, setCurrentConversation] = useState([]);
    const [userInput, setUserInput] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!currentCase) return;

        const savedConversation = conversationRecords[currentCase.id];
        if (savedConversation && savedConversation.length > 0) {
            setCurrentConversation(savedConversation);
        } else {
            autoStartConversation();
        }
    }, [currentCase, conversationRecords]);

    const autoStartConversation = async () => {
        setLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/real_life_chat', {
                case_id: currentCase.id,
                history: [],
                current_input: "请你以老师的身份，开始引导学生理解这个案例，不直接要求写代码，先提出一个思考问题。",
                code_snapshot: codeSnapshot
            });

            const reply = res.data.reply;
            const startConversation = [{ role: 'assistant', content: reply }];
            setCurrentConversation(startConversation);
            updateConversationRecord(currentCase.id, startConversation);
        } catch (err) {
            console.error(err);
            alert('AI老师暂时无法启动，请稍后重试');
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async () => {
        if (!userInput.trim()) {
            alert('请输入你的回答或问题！');
            return;
        }

        const updatedConversation = [...currentConversation, { role: 'user', content: userInput.trim() }];
        setCurrentConversation(updatedConversation);
        updateConversationRecord(currentCase.id, updatedConversation);

        setLoading(true);
        try {
            const res = await axios.post('http://localhost:5000/real_life_chat', {
                case_id: currentCase.id,
                history: updatedConversation,
                current_input: userInput.trim(),
                code_snapshot: codeSnapshot
            });

            const reply = res.data.reply;
            const finalConversation = [...updatedConversation, { role: 'assistant', content: reply }];
            setCurrentConversation(finalConversation);
            updateConversationRecord(currentCase.id, finalConversation);
        } catch (err) {
            console.error(err);
            alert('AI老师暂时无法响应，请稍后重试');
        } finally {
            setLoading(false);
            setUserInput('');
        }
    };

    return (
        <div className="case-agent-container">
            <h2>AI老师引导区</h2>

            <div className="conversation-area">
                {currentConversation.map((msg, idx) => (
                    <div key={idx} className={`message ${msg.role}`}>
                        {msg.role === 'user' ? '你：' : '老师：'}
                        <pre>{msg.content}</pre>
                    </div>
                ))}
                {loading && <div className="loading">老师正在思考中...</div>}
            </div>

            <textarea
                placeholder="请输入你的回答或问题..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={loading}
            />

            <button onClick={handleSend} disabled={loading}>
                {loading ? '发送中...' : '发送'}
            </button>
        </div>
    );
};

export default RealLifeCaseAgent;
