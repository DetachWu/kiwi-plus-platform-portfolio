import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './LectureAIHelper.css';

const LectureAIHelper = () => {
    const [conversation, setConversation] = useState([]);
    const [userInput, setUserInput] = useState('');
    const [loading, setLoading] = useState(false);
    const [pdfContent, setPdfContent] = useState('');

    useEffect(() => {
        const init = async () => {
            try {
                const res = await axios.get('http://localhost:5000/readpdf');
                setPdfContent(res.data.content || '');

                const startMessage = {
                    role: 'assistant',
                    content: '你好！我是讲义 AI 助手。如果你对这篇讲义内容有任何问题，我可以帮你解答或补充相关资料。'
                };
                setConversation([startMessage]);
            } catch (err) {
                console.error('加载讲义失败', err);
            }
        };

        init();
    }, []);

    const handleSend = async () => {
        if (!userInput.trim()) return;

        const newConversation = [...conversation, { role: 'user', content: userInput.trim() }];
        setConversation(newConversation);
        setLoading(true);

        try {
            const res = await axios.post('http://localhost:5000/ask_lecture_ai', {
                question: userInput.trim(),
                history: newConversation,
                lecture: pdfContent
            });

            const reply = res.data.reply;
            setConversation(prev => [...prev, { role: 'assistant', content: reply }]);
        } catch (err) {
            console.error(err);
            setConversation(prev => [...prev, { role: 'assistant', content: '抱歉，我暂时无法获取回答，请稍后再试。' }]);
        } finally {
            setLoading(false);
            setUserInput('');
        }
    };

    return (
        <div className="lecture-ai-container">
            <h3>讲义 AI 助手</h3>
            <div className="chat-box">
                {conversation.map((msg, idx) => (
                    <div key={idx} className={`chat-message ${msg.role}`}>
                        <strong>{msg.role === 'user' ? '你' : 'AI'}：</strong>
                        <pre>{msg.content}</pre>
                    </div>
                ))}
                {loading && <div className="loading">AI正在思考中...</div>}
            </div>

            <textarea
                placeholder="请输入你的问题..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                disabled={loading}
            />
            <button onClick={handleSend} disabled={loading || !userInput.trim()}>
                {loading ? '请稍候...' : '发送问题'}
            </button>
        </div>
    );
};

export default LectureAIHelper;
