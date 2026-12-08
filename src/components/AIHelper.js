import React, { useState } from 'react';
import axios from 'axios';
import './AIHelper.css';

const AIHelper = ({ question, code }) => {
    const [userInput, setUserInput] = useState('');
    const [aiResponse, setAiResponse] = useState('');
    const [loading, setLoading] = useState(false);
    const [lastScore, setLastScore] = useState(null);

    const analyzeCode = async (mode) => {
        if (!code.trim() || !question.answer) {
            alert('请先完成作答，或教师端还未上传正确答案！');
            return;
        }

        setLoading(true);

        try {
            const requestBody = {
                student_code: code,
                correct_code: question.answer,
                question_detail: question.description || '',
                user_question: (mode === 'ask' && userInput.trim()) ? userInput.trim() : ''
            };

            const res = await axios.post('http://localhost:5000/analyze_code', requestBody);
            const data = res.data;
            setAiResponseData(data, mode);
        } catch (err) {
            console.error(err);
            setAiResponse('请求失败: ' + (err.response?.data?.error || err.message));
        } finally {
            setLoading(false);
        }
    };

    const setAiResponseData = (data, mode) => {
        requestAnimationFrame(() => {
            setLastScore(data.match_score);
            let responseText = '';
            if (data.reply) {
                responseText = (mode === 'ask' ? "【回答】\n" : "【测试提示】\n") + data.reply;
            }
            if (data.recommendations) {
                responseText += (responseText ? "\n\n" : "") + "【推荐学习资料】\n" + data.recommendations.join('\n');
            }
            setAiResponse(responseText);
        });
    };

    const handleAutoTest = () => {
        analyzeCode('test');
    };

    const handleAskQuestion = () => {
        if (!userInput.trim()) {
            alert('请输入你的问题！');
            return;
        }
        analyzeCode('ask');
    };

    return (
        <div className="ai-helper-container">
            <h2>AI助手</h2>

            <div className="ai-controls">
                <button onClick={handleAutoTest} disabled={loading}>
                    {loading ? '检测中...' : '自动提示'}
                </button>
            </div>

            <textarea
                placeholder="有问题？请输入你的问题..."
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
            />
            <button onClick={handleAskQuestion} disabled={loading}>
                {loading ? '请稍等...' : '发送问题'}
            </button>

            <div className="ai-response">
                {lastScore !== null && (
                    <p><strong>当前匹配度：</strong> {lastScore}%</p>
                )}
                <pre>{aiResponse}</pre>
            </div>
        </div>
    );
};

export default AIHelper;
