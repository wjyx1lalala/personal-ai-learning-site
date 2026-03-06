import { useMemo, useState } from 'react'
import { Empty, Modal, Spin } from 'antd'

import { TAG_OPTIONS } from '../../constants/glossary'
import GlossaryCard from '../GlossaryCard'
import GlossaryForm from '../GlossaryForm'
import GlossaryTagFilter from './components/GlossaryTagFilter'
import GlossaryToolbar from './components/GlossaryToolbar'
import styles from './index.module.css'
import { filterGlossaryItems } from './utils'

function GlossaryManager({ items, loading, onCreate, onUpdate, onDelete }) {
  const [searchText, setSearchText] = useState('')
  const [selectedTag, setSelectedTag] = useState(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState(null)

  const filteredItems = useMemo(
    () => filterGlossaryItems(items, searchText, selectedTag),
    [items, searchText, selectedTag],
  )

  const handleAdd = () => {
    setEditingItem(null)
    setIsModalOpen(true)
  }

  const handleEdit = (item) => {
    setEditingItem(item)
    setIsModalOpen(true)
  }

  const handleDelete = (id) => {
    Modal.confirm({
      title: '确认删除',
      content: '确定要删除这个术语吗？',
      onOk: async () => {
        await onDelete(id)
      },
    })
  }

  const handleSave = async (formData) => {
    if (editingItem) {
      await onUpdate(editingItem.id, formData)
    } else {
      await onCreate(formData)
    }

    setIsModalOpen(false)
    setEditingItem(null)
  }

  const handleCancel = () => {
    setIsModalOpen(false)
    setEditingItem(null)
  }

  return (
    <div className={styles.container}>
      <GlossaryToolbar searchText={searchText} setSearchText={setSearchText} onAdd={handleAdd} />
      <GlossaryTagFilter
        items={items}
        selectedTag={selectedTag}
        setSelectedTag={setSelectedTag}
        tagOptions={TAG_OPTIONS}
      />

      <div className={styles.list}>
        {loading ? (
          <div className={styles.loading}>
            <Spin size="large" />
          </div>
        ) : filteredItems.length === 0 ? (
          <Empty
            description={items.length === 0 ? '还没有添加任何术语，点击上方按钮开始吧！' : '没有找到匹配的术语'}
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        ) : (
          <div className={styles.grid}>
            {filteredItems.map((item) => (
              <GlossaryCard
                key={item.id}
                item={item}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      <Modal
        title={editingItem ? '编辑术语' : '添加新术语'}
        open={isModalOpen}
        onCancel={handleCancel}
        footer={null}
        width={800}
        destroyOnClose
      >
        <GlossaryForm
          initialValues={editingItem}
          onSave={handleSave}
          onCancel={handleCancel}
          tagOptions={TAG_OPTIONS}
        />
      </Modal>
    </div>
  )
}

export default GlossaryManager
