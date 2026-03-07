import dayjs from 'dayjs'
import { Form, Input, Modal, Select, FormInstance } from 'antd'

import { RESOURCE_TYPE_OPTIONS } from '../../constants'

interface LearningPathModalsProps {
  resourceModalOpen: boolean
  sessionModalOpen: boolean
  resourceForm: FormInstance
  sessionForm: FormInstance
  onCloseResourceModal: () => void
  onCloseSessionModal: () => void
  onAddResource: () => void
  onAddSession: () => void
  saving: boolean
}

function LearningPathModals({
  resourceModalOpen,
  sessionModalOpen,
  resourceForm,
  sessionForm,
  onCloseResourceModal,
  onCloseSessionModal,
  onAddResource,
  onAddSession,
  saving,
}: LearningPathModalsProps) {
  return (
    <>
      <Modal
        title="添加学习资料"
        open={resourceModalOpen}
        onCancel={onCloseResourceModal}
        onOk={onAddResource}
        okText="保存"
        confirmLoading={saving}
        destroyOnClose
      >
        <Form form={resourceForm} layout="vertical">
          <Form.Item name="title" label="资料标题" rules={[{ required: true, message: '请输入资料标题' }]}>
            <Input placeholder="例如：OpenAI 官方文档 - Responses API" />
          </Form.Item>
          <Form.Item name="type" label="资料类型" rules={[{ required: true, message: '请选择资料类型' }]}>
            <Select options={RESOURCE_TYPE_OPTIONS} />
          </Form.Item>
          <Form.Item name="url" label="链接">
            <Input placeholder="https://..." />
          </Form.Item>
          <Form.Item name="note" label="备注">
            <Input.TextArea rows={4} placeholder="写一下这份资料为什么值得看、你学到了什么。" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="记录本次学习"
        open={sessionModalOpen}
        onCancel={onCloseSessionModal}
        onOk={onAddSession}
        okText="保存"
        confirmLoading={saving}
        destroyOnClose
      >
        <Form
          form={sessionForm}
          layout="vertical"
          initialValues={{
            studiedAt: dayjs().format('YYYY-MM-DD'),
            durationMinutes: 45,
          }}
        >
          <Form.Item name="studiedAt" label="学习日期" rules={[{ required: true, message: '请选择学习日期' }]}>
            <Input type="date" />
          </Form.Item>
          <Form.Item
            name="durationMinutes"
            label="学习时长（分钟）"
            rules={[{ required: true, message: '请输入学习时长' }]}
          >
            <Input type="number" min={5} max={600} />
          </Form.Item>
          <Form.Item name="note" label="本次学习摘要">
            <Input.TextArea
              rows={4}
              placeholder="例如：看完了 Prompt 评估部分，理解了 few-shot 与格式约束的差异，还需要补一个小 demo。"
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  )
}

export default LearningPathModals
