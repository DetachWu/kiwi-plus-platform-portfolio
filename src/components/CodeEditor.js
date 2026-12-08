import React, { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import './CodeEditor.css';

function CodeEditor({ onCodeChange }) {
    const [code, setCode] = useState('print("Hello, world!")');
    const [language, setLanguage] = useState('python');
    const [output, setOutput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const editorRef = useRef(null);
    const editorWrapperRef = useRef(null);
    const resizeTimeoutRef = useRef(null);

    function handleEditorDidMount(editor, monaco) {
        editorRef.current = editor;
        requestAnimationFrame(() => {
            if (editorRef.current) {
                console.log('Triggering initial editor layout.');
                editorRef.current.layout();
            }
        });
    }

    useEffect(() => {
        if (!editorRef.current || !editorWrapperRef.current) {
            return;
        }

        const wrapper = editorWrapperRef.current;

        const resizeObserver = new ResizeObserver(() => {
            if (resizeTimeoutRef.current) {
                clearTimeout(resizeTimeoutRef.current);
            }
            resizeTimeoutRef.current = setTimeout(() => {
                if (editorRef.current) {
                    console.log('Triggering editor layout due to resize.');
                    editorRef.current.layout();
                }
            }, 150);
        });

        resizeObserver.observe(wrapper);

        return () => {
            if (resizeTimeoutRef.current) {
                clearTimeout(resizeTimeoutRef.current);
            }
            if (wrapper) {
                resizeObserver.unobserve(wrapper);
            }
            resizeObserver.disconnect();
        };
    }, []);

    useEffect(() => {
        if (onCodeChange) {
            onCodeChange(code, language);
        }
    }, [code, language, onCodeChange]);

    const handleEditorChange = (value) => {
        setCode(value);
    };

    const handleLanguageChange = (e) => {
        const newLanguage = e.target.value;
        setLanguage(newLanguage);
    };

    const runCode = async () => {
        setIsLoading(true);
        setOutput('正在运行代码...');

        try {
            const response = await axios.post('http://127.0.0.1:5000/execute', {
                code,
                language
            });
            setOutput(response.data.output || '代码执行成功，无输出。');
        } catch (error) {
            setOutput(`错误: ${error.response?.data?.error || error.message}`);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="code-editor-container">
            <div className="editor-controls">
                <select
                    value={language}
                    onChange={handleLanguageChange}
                    className="language-selector"
                >
                    <option value="python">Python</option>
                    <option value="c">C</option>
                    <option value="cpp">C++</option>
                </select>
                <button
                    onClick={runCode}
                    disabled={isLoading}
                    className="run-button"
                >
                    {isLoading ? '运行中...' : '运行代码'}
                </button>
            </div>

            {/* Assign ref to the wrapper */}
            <div className="editor-wrapper" ref={editorWrapperRef}>
                <Editor
                    height="100%"
                    language={language === 'cpp' ? 'cpp' : language}
                    value={code}
                    onChange={handleEditorChange}
                    theme="vs-dark"
                    onMount={handleEditorDidMount}
                    options={{
                        minimap: { enabled: false },
                        scrollBeyondLastLine: false,
                        fontSize: 14,
                        automaticLayout: true
                    }}
                />
            </div>

            <div className="output-container">
                <div className="output-header">控制台输出</div>
                <pre className="output-content">{output}</pre>
            </div>
        </div>
    );
}

export default CodeEditor;
