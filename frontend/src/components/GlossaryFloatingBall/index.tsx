import { useEffect, useMemo, useRef, useState } from 'react'
import { App as AntdApp, FloatButton, Modal } from 'antd'
import { ReadOutlined } from '@ant-design/icons'

import { TAG_OPTIONS } from '../../constants/glossary'
import GlossaryForm from '../GlossaryForm'
import type { GlossaryFormData } from '../../types'
import styles from './index.module.css'

const STORAGE_KEY = 'glossary-floating-ball-position'
const DEFAULT_OFFSET_X = 104
const DEFAULT_OFFSET_Y = 132

interface Position {
  x: number
  y: number
}

function getDefaultPosition(): Position {
  return {
    x: window.innerWidth - DEFAULT_OFFSET_X,
    y: window.innerHeight - DEFAULT_OFFSET_Y,
  }
}

function clampPosition(x: number, y: number): Position {
  const nextX = Math.min(Math.max(16, x), window.innerWidth - 80)
  const nextY = Math.min(Math.max(88, y), window.innerHeight - 80)
  return { x: nextX, y: nextY }
}

function getInitialPosition(): Position {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return getDefaultPosition()
    const parsed = JSON.parse(raw)
    return clampPosition(parsed.x, parsed.y)
  } catch {
    return getDefaultPosition()
  }
}

interface GlossaryFloatingBallProps {
  loading: boolean
  onCreate: (values: GlossaryFormData) => Promise<void>
}

function GlossaryFloatingBall({ loading, onCreate }: GlossaryFloatingBallProps) {
  const { message } = AntdApp.useApp()
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<Position>(getInitialPosition)
  const dragRef = useRef<{
    dragging: boolean
    startX: number
    startY: number
    originX: number
    originY: number
    moved: boolean
  }>({
    dragging: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    moved: false,
  })

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(position))
  }, [position])

  useEffect(() => {
    const handleResize = () => {
      setPosition((prev) => clampPosition(prev.x, prev.y))
    }

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  useEffect(() => {
    const handleMove = (event: MouseEvent) => {
      if (!dragRef.current.dragging) return

      const deltaX = event.clientX - dragRef.current.startX
      const deltaY = event.clientY - dragRef.current.startY
      if (Math.abs(deltaX) > 4 || Math.abs(deltaY) > 4) {
        dragRef.current.moved = true
      }

      setPosition(clampPosition(dragRef.current.originX + deltaX, dragRef.current.originY + deltaY))
    }

    const handleUp = () => {
      dragRef.current.dragging = false
    }

    window.addEventListener('mousemove', handleMove)
    window.addEventListener('mouseup', handleUp)

    return () => {
      window.removeEventListener('mousemove', handleMove)
      window.removeEventListener('mouseup', handleUp)
    }
  }, [])

  const wrapperStyle = useMemo(
    () => ({
      left: position.x,
      top: position.y,
      cursor: dragRef.current.dragging ? 'grabbing' : 'grab',
    }),
    [position],
  )

  const handleMouseDown = (event: React.MouseEvent) => {
    dragRef.current = {
      dragging: true,
      startX: event.clientX,
      startY: event.clientY,
      originX: position.x,
      originY: position.y,
      moved: false,
    }
  }

  const handleClick = () => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false
      return
    }

    setOpen(true)
  }

  const handleCreate = async (values: GlossaryFormData) => {
    await onCreate(values)
    message.success(`术语"${values.term}"已添加到词云`)
    setOpen(false)
  }

  return (
    <>
      <div
        className={styles.wrapper}
        style={wrapperStyle}
        onMouseDown={handleMouseDown}
        onClick={handleClick}
        role="presentation"
      >
        <FloatButton
          icon={<ReadOutlined />}
          type="primary"
          tooltip="快速记录术语"
          className={styles.button}
        />
      </div>

      <Modal
        title="快速添加术语"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        destroyOnClose
        width={760}
      >
        <GlossaryForm
          tagOptions={TAG_OPTIONS}
          onCancel={() => setOpen(false)}
          onSave={handleCreate}
          initialValues={null}
          loading={loading}
        />
      </Modal>
    </>
  )
}

export default GlossaryFloatingBall
