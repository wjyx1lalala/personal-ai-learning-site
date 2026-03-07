import { Button, Card, Input, Space } from 'antd'
import { PlusOutlined, SearchOutlined } from '@ant-design/icons'

import styles from '../index.module.css'

const { Search } = Input

interface GlossaryToolbarProps {
  searchText: string
  setSearchText: (text: string) => void
  onAdd: () => void
}

function GlossaryToolbar({ searchText, setSearchText, onAdd }: GlossaryToolbarProps) {
  return (
    <Card className={styles.toolbar}>
      <Space direction="vertical" size="middle" className={styles.fullWidth}>
        <Space wrap>
          <Button type="primary" icon={<PlusOutlined />} onClick={onAdd} size="large">
            添加新术语
          </Button>
          <Search
            placeholder="搜索术语、定义或比喻..."
            allowClear
            enterButton={<SearchOutlined />}
            size="large"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className={styles.search}
          />
        </Space>
      </Space>
    </Card>
  )
}

export default GlossaryToolbar
