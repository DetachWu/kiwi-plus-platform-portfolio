import React, { useState } from 'react';
import './HomeworkUpload.css';

const HomeworkUpload = () => {
    const [questions, setQuestions] = useState([]);
    const [activeIndex, setActiveIndex] = useState(null);

    const addNewQuestion = () => {
        setQuestions([
            ...questions,
            { detail: '', answerText: '', testCaseText: '' }
        ]);
        setActiveIndex(questions.length);
    };

    const updateCurrentQuestion = (field, value) => {
        const updated = [...questions];
        updated[activeIndex][field] = value;
        setQuestions(updated);
    };

    const handleSubmitAll = async () => {
        if (questions.length === 0) {
            alert('请至少添加一个题目');
            return;
        }

        const formData = new FormData();
        formData.append('homeworkCount', questions.length);

        questions.forEach((q, idx) => {
            formData.append(`detail_${idx}`, q.detail);
            formData.append(`answer_${idx}`, q.answerText);
            formData.append(`testcase_${idx}`, q.testCaseText);
        });

        try {
            const res = await fetch('http://localhost:5000/upload_homework', {
                method: 'POST',
                body: formData
            });
            const result = await res.json();
            alert(result.message || '上传成功！');
        } catch (err) {
            console.error(err);
            alert('上传失败');
        }
    };

    return (
        <div className="homework-upload-container">
            <div className="taskbar">
                <button className="add-btn" onClick={addNewQuestion}>＋</button>
                <div className="question-list">
                    {questions.map((q, idx) => (
                        <div
                            key={idx}
                            className={`question-item ${activeIndex === idx ? 'active' : ''}`}
                            onClick={() => setActiveIndex(idx)}
                        >
                            题目 {idx + 1}
                        </div>
                    ))}
                </div>
                <button className="submit-btn" onClick={handleSubmitAll}>提交所有题目</button>
            </div>

            <div className="edit-area">
                {activeIndex !== null ? (
                    <>
                        <div className="detail-input">
                            <textarea
                                value={questions[activeIndex].detail}
                                onChange={(e) => updateCurrentQuestion('detail', e.target.value)}
                                placeholder="请输入题目详情..."
                            />
                        </div>

                        <div className="file-upload-area">
                            <div className="file-section">
                                <h4>正确答案</h4>
                                <textarea
                                    value={questions[activeIndex].answerText}
                                    onChange={(e) => updateCurrentQuestion('answerText', e.target.value)}
                                    placeholder="请输入正确答案..."
                                />
                            </div>

                            <div className="file-section">
                                <h4>测试用例</h4>
                                <textarea
                                    value={questions[activeIndex].testCaseText}
                                    onChange={(e) => updateCurrentQuestion('testCaseText', e.target.value)}
                                    placeholder="请输入测试用例..."
                                />
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="placeholder">
                        请点击左侧题号进行编辑
                    </div>
                )}
            </div>
        </div>
    );
};

export default HomeworkUpload;
