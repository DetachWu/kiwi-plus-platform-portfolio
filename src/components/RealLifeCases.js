import React, { useState, useEffect } from 'react';
import CodeEditor from './CodeEditor';
import RealLifeCaseAgent from './RealLifeCaseAgent';
import './RealLifeCases.css';

const STORAGE_KEY = 'realLifeCaseRecords';

const caseList = [
    { id: 1, title: "智能垃圾分类系统设计", description: "设计一个程序，根据输入的垃圾描述，自动将垃圾分类为可回收物、湿垃圾、干垃圾、有害垃圾。" },
    { id: 2, title: "城市交通信号灯优化", description: "设计一个系统，优化城市主要路口的交通信号灯切换顺序，以减少高峰期拥堵。" },
    { id: 3, title: "环境数据异常检测", description: "处理环境传感器数据，检测并标记可能的异常值，比如PM2.5浓度突增等情况。" },
];

const RealLifeCases = () => {
    const [selectedCaseId, setSelectedCaseId] = useState(1);
    const [codeContent, setCodeContent] = useState('');
    const [conversationRecords, setConversationRecords] = useState({});

    const currentCase = caseList.find(c => c.id === selectedCaseId);

    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            setConversationRecords(JSON.parse(saved));
        }
    }, []);

    useEffect(() => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(conversationRecords));
    }, [conversationRecords]);

    const handleCodeChange = (code, language) => {
        setCodeContent(code);
    };

    const updateConversationRecord = (caseId, conversation) => {
        setConversationRecords(prev => ({
            ...prev,
            [caseId]: conversation
        }));
    };

    return (
        <div className="real-life-cases-container">
            <div className="case-list">
                <h2>案例列表</h2>
                {caseList.map(c => (
                    <div
                        key={c.id}
                        className={`case-item ${c.id === selectedCaseId ? 'active' : ''}`}
                        onClick={() => setSelectedCaseId(c.id)}
                    >
                        {c.title}
                    </div>
                ))}
            </div>

            <div className="case-detail">
                <div className="case-description">
                    <h3>{currentCase.title}</h3>
                    <p>{currentCase.description}</p>
                </div>

                <div className="code-section">
                    <CodeEditor onCodeChange={handleCodeChange} />
                </div>
            </div>

            <div className="case-assistant">
                <RealLifeCaseAgent
                    currentCase={currentCase}
                    codeSnapshot={codeContent}
                    conversationRecords={conversationRecords}
                    updateConversationRecord={updateConversationRecord}
                />
            </div>
        </div>
    );
};

export default RealLifeCases;
