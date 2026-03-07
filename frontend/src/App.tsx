import { useMemo, useState } from 'react'
import { Button, Drawer, Grid, Layout, Menu, Space, Tag, Typography } from 'antd'
import {
  ApartmentOutlined,
  DatabaseOutlined,
  DashboardOutlined,
  MenuOutlined,
  ReadOutlined,
} from '@ant-design/icons'
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { GlossaryFloatingBall } from './components'
import {
  GlossaryPage,
  KnowledgeBasePage,
  LearningPathPage,
  ProgressPage,
} from './pages'
import { useGlossary } from './hooks/useGlossary'
import styles from './App.module.css'

const { Header, Content, Sider } = Layout
const { useBreakpoint } = Grid

type MenuKey = 'learning-path' | 'progress' | 'knowledge-base' | 'glossary'

function App() {
  const location = useLocation()
  const navigate = useNavigate()
  const screens = useBreakpoint()
  const glossary = useGlossary()
  const [menuOpen, setMenuOpen] = useState(false)
  const isMobile = !screens.lg

  const selectedKey = useMemo<MenuKey>(() => {
    if (location.pathname.startsWith('/progress')) return 'progress'
    if (location.pathname.startsWith('/glossary')) return 'glossary'
    if (location.pathname.startsWith('/knowledge-base')) return 'knowledge-base'
    return 'learning-path'
  }, [location.pathname])

  const pageMeta = useMemo(() => {
    if (selectedKey === 'progress') {
      return {
        title: '学习进度与节奏',
        desc: '从整体完成率、预计时长到优先级分布，帮助你校准学习节奏。',
      }
    }
    if (selectedKey === 'knowledge-base') {
      return {
        title: '知识库 / RAG 工作台',
        desc: '沉淀资料、检索片段、构建你后续接模型问答的资料底座。',
      }
    }
    if (selectedKey === 'glossary') {
      return {
        title: '术语词云与概念本',
        desc: '随时记录新名词，持续完善自己的定义、比喻和困惑。',
      }
    }
    return {
      title: 'AI 大模型应用开发学习系统',
      desc: '面向前端开发者的系统化学习路线、进度跟踪与个人知识沉淀。',
    }
  }, [selectedKey])

  const menuItems = [
    { key: 'learning-path', icon: <ApartmentOutlined />, label: '学习路径' },
    { key: 'progress', icon: <DashboardOutlined />, label: '学习进度' },
    { key: 'knowledge-base', icon: <DatabaseOutlined />, label: '知识库 / RAG' },
    { key: 'glossary', icon: <ReadOutlined />, label: '术语词云' },
  ]

  const handleMenuNavigate = ({ key }: { key: string }) => {
    if (key === 'learning-path') navigate('/learning-path')
    if (key === 'progress') navigate('/progress')
    if (key === 'knowledge-base') navigate('/knowledge-base')
    if (key === 'glossary') navigate('/glossary')
    if (isMobile) setMenuOpen(false)
  }

  return (
    <Layout className={styles.appShell}>
      {!isMobile && (
        <Sider width={248} className={styles.sider}>
          <div className={styles.brandBlock}>
            <div className={styles.brandIcon}>AI</div>
            <div>
              <Typography.Title level={4} className={styles.brandTitle}>
                个人 AI 学习站点
              </Typography.Title>
              <Typography.Text className={styles.brandSubtitle}>
                学习路径 + 术语词云 + 学习记录
              </Typography.Text>
            </div>
          </div>

          <Menu
            theme="dark"
            mode="inline"
            selectedKeys={[selectedKey]}
            className={styles.menu}
            onClick={handleMenuNavigate}
            items={menuItems}
          />
        </Sider>
      )}

      {isMobile && (
        <Drawer
          placement="left"
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          className={styles.mobileDrawer}
          width={280}
          title={
            <div className={styles.drawerTitle}>
              <span className={styles.drawerIcon}>AI</span>
              <span>个人 AI 学习站点</span>
            </div>
          }
        >
          <div className={styles.brandBlock}>
            <div className={styles.brandIcon}>AI</div>
            <div>
              <Typography.Title level={4} className={styles.brandTitle}>
                个人 AI 学习站点
              </Typography.Title>
              <Typography.Text className={styles.brandSubtitle}>
                学习路径 + 术语词云 + 学习记录
              </Typography.Text>
            </div>
          </div>

          <Menu
            theme="light"
            mode="inline"
            selectedKeys={[selectedKey]}
            className={styles.menu}
            onClick={handleMenuNavigate}
            items={menuItems}
          />
        </Drawer>
      )}

      <Layout className={styles.mainLayout}>
        <Header className={styles.header}>
          <div className={styles.headerMain}>
            {isMobile && (
              <Button
                type="text"
                icon={<MenuOutlined />}
                className={styles.menuButton}
                onClick={() => setMenuOpen(true)}
              />
            )}
            <div>
              <Typography.Text className={styles.headerEyebrow}>
                {selectedKey === 'learning-path'
                  ? 'Learning Map'
                  : selectedKey === 'progress'
                    ? 'Progress Dashboard'
                    : selectedKey === 'knowledge-base'
                      ? 'Knowledge Workspace'
                      : 'Glossary Hub'}
              </Typography.Text>
              <Typography.Title level={3} className={styles.headerTitle}>
                {pageMeta.title}
              </Typography.Title>
              <Typography.Text className={styles.headerDesc}>
                {pageMeta.desc}
              </Typography.Text>
            </div>
          </div>
          <Space size="middle">
            <Tag color="cyan" className={styles.headerTag}>
              React + Antd + Hooks
            </Tag>
            <Tag color="geekblue" className={styles.headerTag}>
              Node + SQLite
            </Tag>
          </Space>
        </Header>

        <Content className={styles.content}>
          <Routes>
            <Route path="/" element={<Navigate to="/learning-path" replace />} />
            <Route path="/learning-path" element={<LearningPathPage />} />
            <Route path="/learning-path/:unitId" element={<LearningPathPage />} />
            <Route path="/progress" element={<ProgressPage />} />
            <Route path="/knowledge-base" element={<KnowledgeBasePage />} />
            <Route
              path="/glossary"
              element={
                <GlossaryPage
                  items={glossary.items}
                  loading={glossary.loading}
                  onCreate={glossary.createItem}
                  onUpdate={glossary.updateItem}
                  onDelete={glossary.deleteItem}
                />
              }
            />
          </Routes>
        </Content>
      </Layout>

      <GlossaryFloatingBall
        loading={glossary.submitting}
        onCreate={glossary.createItem}
      />
    </Layout>
  )
}

export default App
