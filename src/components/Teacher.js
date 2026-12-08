import React, { useState } from 'react';
import './Teacher.css';
import LectureUpload from './LectureUpload';
import HomeworkUpload from './HomeworkUpload';

const Teacher = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activePage, setActivePage] = useState('lecture');

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const renderContent = () => {
        switch (activePage) {
            case 'lecture':
                return <LectureUpload />;
            case 'homework':
                return <HomeworkUpload />;
            default:
                return null;
        }
    };

    return (
        <div className="teacher-container">
            <div className="teacher-main-content">
                <button
                    onClick={toggleSidebar}
                    className="teacher-toggle-button"
                >
                    {isSidebarOpen ? '关闭导航栏' : '展开导航栏'}
                </button>
                {renderContent()}
            </div>

            {isSidebarOpen && (
                <>
                    <div className="teacher-overlay" onClick={toggleSidebar}></div>
                    <div className="teacher-sidebar">
                        <button className="teacher-sidebar-button" onClick={() => { setActivePage('lecture'); toggleSidebar(); }}>
                            Lecture upload
                        </button>
                        <button className="teacher-sidebar-button" onClick={() => { setActivePage('homework'); toggleSidebar(); }}>
                            Homework upload
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default Teacher;
