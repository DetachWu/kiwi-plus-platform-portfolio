import React, { useState } from 'react';
import AssignmentPlatform from './AssignmentPlatform';
import LectureViewer from './LectureViewer';
import RealLifeCases from './RealLifeCases';
import './Student.css';



const Student = () => {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [activePage, setActivePage] = useState('lecture');

    const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

    const handlePageChange = (page) => {
        setActivePage(page);
        setIsSidebarOpen(false);
    };

    const renderContent = () => {
        switch (activePage) {
            case 'lecture':
                return <LectureViewer />;
            case 'assignment':
                return <AssignmentPlatform />;
            case 'realcase':
                return <RealLifeCases />;
            default:
                return null;
        }
    };

    return (
        <div className="student-container">
            <div className="main-content">
                <button
                    onClick={toggleSidebar}
                    className="toggle-button"
                >
                    {isSidebarOpen ? '关闭导航栏' : '展开导航栏'}
                </button>
                {renderContent()}
            </div>

            {isSidebarOpen && (
                <>
                    <div className="overlay" onClick={toggleSidebar}></div>

                    <div className="sidebar">
                        <button className="sidebar-button" onClick={() => handlePageChange('lecture')}>
                            Lecture Viewer
                        </button>
                        <button className="sidebar-button" onClick={() => handlePageChange('assignment')}>
                            Assignment Platform
                        </button>
                        <button className="sidebar-button" onClick={() => handlePageChange('realcase')}>
                            Real-life Cases
                        </button>
                    </div>
                </>
            )}
        </div>
    );
};

export default Student;
