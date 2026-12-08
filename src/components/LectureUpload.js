import React, { useState } from 'react';
import './LectureUpload.css';

const LectureUpload = () => {
    const [file, setFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        setFile(selectedFile);

        if (selectedFile && selectedFile.type === 'application/pdf') {
            setPreviewUrl(URL.createObjectURL(selectedFile));
        } else {
            setPreviewUrl(null);
        }
    };

    const handleSubmit = async () => {
        if (!file) return alert("请先选择一个文件！");

        const formData = new FormData();
        formData.append('lecture', file);

        try {
            const res = await fetch('http://localhost:5000/upload', {
                method: 'POST',
                body: formData
            });
            const result = await res.json();
            alert(result.message || '提交成功');
        } catch (err) {
            console.error(err);
            alert('上传失败');
        }
    };

    return (
        <div className="lecture-upload-container">
            <div className="upload-section">
                <h3>上传PPT或PDF</h3>
                <input type="file" accept=".pdf,.ppt,.pptx" onChange={handleFileChange} />
                {file && <p>已选择文件：{file.name}</p>}
            </div>

            <div className="preview-section">
                {previewUrl ? (
                    <iframe src={previewUrl} title="Lecture Preview" width="100%" height="500px" />
                ) : (
                    <p>请上传 PDF 文件以进行预览。</p>
                )}
                <button onClick={handleSubmit}>Submit</button>
            </div>
        </div>
    );
};

export default LectureUpload;
