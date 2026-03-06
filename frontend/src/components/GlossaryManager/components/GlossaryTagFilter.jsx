import { Space, Tag } from 'antd'
import { TagOutlined } from '@ant-design/icons'

import styles from '../index.module.css'
import { countTagItems } from '../utils'

function GlossaryTagFilter({ items, selectedTag, setSelectedTag, tagOptions }) {
  return (
    <div className={styles.tagFilter}>
      <Space wrap>
        <TagOutlined className={styles.tagIcon} />
        <Tag
          color={selectedTag ? 'default' : 'blue'}
          className={styles.filterTag}
          onClick={() => setSelectedTag(null)}
        >
          全部 ({items.length})
        </Tag>
        {tagOptions.map((tag) => {
          const count = countTagItems(items, tag.value)
          if (count === 0) return null

          return (
            <Tag
              key={tag.value}
              color={selectedTag === tag.value ? tag.color : 'default'}
              className={styles.filterTag}
              onClick={() => setSelectedTag(selectedTag === tag.value ? null : tag.value)}
            >
              {tag.label} ({count})
            </Tag>
          )
        })}
      </Space>
    </div>
  )
}

export default GlossaryTagFilter
