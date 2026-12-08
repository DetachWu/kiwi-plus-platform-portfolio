import React, { useEffect, useState } from 'react';
import './LectureViewer.css';
import LectureAIHelper from './LectureAIHelper';

const LectureViewer = () => {
    const [filename, setFilename] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchLatest = async () => {
            try {
                const res = await fetch('http://localhost:5000/latest');
                const data = await res.json();
                if (data.filename) {
                    setFilename(data.filename);
                } else {
                    setError(data.error || '暂无讲义');
                }
            } catch (err) {
                console.error(err);
                setError('无法连接后端服务器');
            }
        };

        fetchLatest();
    }, []);

    return (
        <div className="lecture-viewer-container">
            <div className="lecture-preview">
                {filename ? (
                    <iframe
                        title="Lecture"
                        src={`http://localhost:5000/uploads/${filename}`}
                        width="100%"
                        height="100%"
                    />
                ) : (
                    <p className="error">{error || '正在加载讲义...'}</p>
                )}
            </div>

            <div className="lecture-ai">
                <LectureAIHelper />
            </div>
        </div>
    );
};

export default LectureViewer;
