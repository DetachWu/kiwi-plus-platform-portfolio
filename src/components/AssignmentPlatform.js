import React, { useState, useEffect } from 'react';
import CodeEditor from './CodeEditor';
import AIHelper from './AIHelper';
import './AssignmentPlatform.css';

const AssignmentPlatform = () => {
    const [questions, setQuestions] = useState([]);
    const [selectedId, setSelectedId] = useState(1);
    const [codeContent, setCodeContent] = useState('');

    useEffect(() => {
        const fetchHomework = async () => {
            try {
                const res = await fetch('http://localhost:5000/get_homework');
                const data = await res.json();
                setQuestions(data.homework || []);
            } catch (error) {
                console.error('拉取作业失败', error);
            }
        };

        fetchHomework();
    }, []);

    const currentQuestion = questions.find(q => q.id === selectedId) || {};

    const handleCodeChange = (code, language) => {
        setCodeContent(code);
    };

    const handleTestCode = async () => {
        if (!currentQuestion.answer) {
            alert('当前题目没有正确答案，无法测试！');
            return;
        }

        try {
            const res = await fetch('http://localhost:5000/test_code', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    student_code: codeContent,
                    correct_code: currentQuestion.answer
                })
            });
            const result = await res.json();
            alert(result.feedback || '测试成功');
        } catch (err) {
            console.error(err);
            alert('测试失败');
        }
    };

    return (
        <div className="assignment-container">
            <div className="question-list">
                <h2>题目列表</h2>
                {questions.map(q => (
                    <div
                        key={q.id}
                        className={`question-item ${q.id === selectedId ? 'active' : ''}`}
                        onClick={() => setSelectedId(q.id)}
                    >
                        第 {q.id} 题
                    </div>
                ))}
            </div>

            <div className="middle-section">
                <div className="question-display">
                    <h3>{currentQuestion.title}</h3>
                    <p>{currentQuestion.description}</p>
                </div>

                <div className="ide-section">
                    <CodeEditor onCodeChange={handleCodeChange} />
                    <button className="test-button" onClick={handleTestCode}>Test</button>
                </div>
            </div>

            <div className="assistant-panel">
                <AIHelper question={currentQuestion} code={codeContent} />
            </div>
        </div>
    );
};

export default AssignmentPlatform;
