import React from 'react'
import ReactDOM from 'react-dom/client'
import { App as AntdApp, ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './index.css'

const { darkAlgorithm } = theme

const rootElement = document.getElementById('root')
if (!rootElement) {
  throw new Error('Root element not found')
}

ReactDOM.createRoot(rootElement).render(
  <React.StrictMode>
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: darkAlgorithm,
        token: {
          colorPrimary: '#6ea8ff',
          colorInfo: '#6ea8ff',
          colorSuccess: '#42d392',
          colorWarning: '#f6c453',
          colorError: '#ff7b72',
          colorText: '#edf4ff',
          colorTextSecondary: 'rgba(220, 232, 255, 0.72)',
          colorTextTertiary: 'rgba(220, 232, 255, 0.52)',
          colorBgBase: '#07111f',
          colorBgContainer: '#0f1a2b',
          colorBgElevated: '#111f33',
          colorBorder: 'rgba(120, 160, 255, 0.18)',
          colorBorderSecondary: 'rgba(120, 160, 255, 0.12)',
          borderRadius: 18,
          borderRadiusLG: 22,
          boxShadowSecondary: '0 18px 48px rgba(2, 10, 23, 0.42)',
          fontSize: 14,
        },
        components: {
          Layout: {
            bodyBg: 'transparent',
            siderBg: 'transparent',
            headerBg: 'transparent',
          },
          Menu: {
            darkItemBg: 'transparent',
            darkSubMenuItemBg: 'transparent',
            darkItemColor: 'rgba(233, 242, 255, 0.72)',
            darkItemHoverBg: 'rgba(86, 124, 255, 0.12)',
            darkItemSelectedBg: 'linear-gradient(135deg, rgba(76, 128, 255, 0.28), rgba(0, 212, 255, 0.14))',
            darkItemSelectedColor: '#ffffff',
            itemBorderRadius: 14,
          },
          Card: {
            colorBgContainer: 'rgba(13, 23, 38, 0.78)',
            headerBg: 'transparent',
          },
          Modal: {
            contentBg: 'rgba(11, 20, 33, 0.96)',
            headerBg: 'transparent',
          },
          Table: {
            headerBg: 'rgba(18, 31, 52, 0.86)',
            rowHoverBg: 'rgba(88, 123, 255, 0.08)',
          },
          Input: {
            colorBgContainer: 'rgba(12, 24, 40, 0.9)',
            activeBg: 'rgba(12, 24, 40, 0.96)',
            hoverBg: 'rgba(12, 24, 40, 0.96)',
          },
          Select: {
            colorBgContainer: 'rgba(12, 24, 40, 0.9)',
            optionSelectedBg: 'rgba(94, 141, 255, 0.16)',
          },
          Button: {
            defaultBg: 'rgba(16, 27, 43, 0.92)',
            defaultBorderColor: 'rgba(120, 160, 255, 0.18)',
            defaultColor: '#edf4ff',
          },
        },
      }}
    >
      <AntdApp>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  </React.StrictMode>,
)
