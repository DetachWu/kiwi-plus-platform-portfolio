import React from 'react';
import { Link } from 'react-router-dom';
import './Home.css';
import kiwiLogo from '../assets/kiwi-logo.png.png';

const Home = () => {
    return (
        <div className="home-container">
            <img src={kiwiLogo} alt="Kiwi Logo" className="home-logo" />
            <h1 className="home-title">欢迎来到 Kiwi Plus 平台</h1>
            <p className="home-slogan">探索 · 学习 · 成长</p>
            <div className="home-buttons">
                <Link to="/student">
                    <button className="home-button student-button">进入学生端</button>
                </Link>
                <Link to="/teacher">
                    <button className="home-button teacher-button">进入教师端</button>
                </Link>
            </div>
        </div>
    );
};

export default Home;
