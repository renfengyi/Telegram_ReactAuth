import React, { useState, useEffect } from 'react';
import { TelegramAuth, TelegramAuthData } from './telegramAuth';
import './App.css';

function App() {
  const [authData, setAuthData] = useState<TelegramAuthData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  
  const botUsername = import.meta.env.VITE_BOT_USERNAME || "your bot username";

  // 监听 localStorage 兜底回传
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === 'telegram_auth_result' && e.newValue) {
        try {
          const payload = JSON.parse(e.newValue);
          if (payload && payload.type === 'telegram_auth_success') {
            handleAuthCallback(payload.auth_data);
            localStorage.removeItem('telegram_auth_result');
          }
        } catch {}
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  // 创建 Telegram 登录按钮
  useEffect(() => {
    const widgetContainer = document.getElementById('telegram-login-widget');
    if (widgetContainer) {
      widgetContainer.innerHTML = '';
      
      const buttonContainer = document.createElement('div');
      buttonContainer.className = 'telegram-login-button';
      
      buttonContainer.style.cssText = `
        background: #0088cc;
        color: white;
        border: none;
        border-radius: 8px;
        padding: 12px 24px;
        font-size: 16px;
        font-weight: 500;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 8px;
        transition: background-color 0.2s;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      `;
      
      const icon = document.createElement('span');
      icon.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      `;
      const text = document.createElement('span');
      text.textContent = '使用 Telegram 登录';
      buttonContainer.appendChild(icon);
      buttonContainer.appendChild(text);
      
      buttonContainer.onclick = () => {
        initiateTelegramLogin();
      };
      
      buttonContainer.onmouseenter = () => { buttonContainer.style.background = '#0077b3'; };
      buttonContainer.onmouseleave = () => { buttonContainer.style.background = '#0088cc'; };
      widgetContainer.appendChild(buttonContainer);
    }
  }, [botUsername]);

  const handleAuthCallback = async (data: TelegramAuthData) => {
    setIsLoading(true);
    try {
      await simulateBackendValidation(data);
      setAuthData(data);
      alert('授权成功！');
    } catch (error) {
      console.error('授权失败:', error);
      alert('授权失败，请重试');
    } finally {
      setIsLoading(false);
    }
  };

  const simulateBackendValidation = async (data: TelegramAuthData): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    if (!data || !data.id || !data.first_name || !data.hash) {
      throw new Error('无效的授权数据');
    }
  };

  const handleLogout = () => {
    setAuthData(null);
    alert('已退出登录');
  };

  const initiateTelegramLogin = async () => {
    try {
      setIsLoading(true);
      localStorage.removeItem('telegram_auth_result');

      const telegramAuth = new TelegramAuth({
        botUsername: botUsername,
        botId: import.meta.env.VITE_BOT_ID,
        origin: window.location.origin,
        returnTo: window.location.origin + '/telegram-auth-callback.html',
        requestAccess: 'write'
      });
      
      const authData = await telegramAuth.login();
      await handleAuthCallback(authData);
    } catch (error) {
      console.error('Telegram 登录失败:', error);
      alert('登录失败: ' + (error instanceof Error ? error.message : '未知错误'));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>TG授权登录测试</h1>
        <p>测试Telegram授权登录功能</p>
      </header>
      
      <main className="App-main">
        {!authData ? (
          <div className="auth-section">
            <h2>请使用Telegram登录</h2>
            <p>点击下方按钮使用您的Telegram账号登录</p>
            <p style={{ fontSize: '12px', color: '#666', marginBottom: '20px' }}>
              当前配置的 Bot: <strong>{botUsername}</strong>
            </p>
            
            <div id="telegram-login-widget"></div>
            
            {isLoading && (
              <div className="loading">
                <p>正在验证授权...</p>
              </div>
            )}
          </div>
        ) : (
          <div className="user-info">
            <h2>登录成功！</h2>
            <div className="user-card">
              {authData.photo_url && (
                <img 
                  src={authData.photo_url} 
                  alt="用户头像" 
                  className="user-avatar"
                />
              )}
              <div className="user-details">
                <h3>{authData.first_name} {authData.last_name || ''}</h3>
                {authData.username && <p>用户名: @{authData.username}</p>}
                <p>用户ID: {authData.id}</p>
                <p>授权时间: {new Date(authData.auth_date * 1000).toLocaleString()}</p>
              </div>
            </div>
            <button onClick={handleLogout} className="logout-btn">
              退出登录
            </button>
          </div>
        )}
      </main>
      
      <footer className="App-footer">
        <p>这是一个测试项目，用于验证Telegram授权登录功能</p>
      </footer>
    </div>
  );
}

export default App; 