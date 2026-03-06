import { useEffect } from 'react'
import { Form, Input, Select, Button, Space } from 'antd'
import styles from './index.module.css'

const { TextArea } = Input
const { Option } = Select

function GlossaryForm({ initialValues, onSave, onCancel, tagOptions }) {
  const [form] = Form.useForm()

  useEffect(() => {
    if (initialValues) {
      form.setFieldsValue({
        ...initialValues,
        relatedConcepts: initialValues.relatedConcepts || [],
        tags: initialValues.tags || [],
      })
    } else {
      form.resetFields()
    }
  }, [initialValues, form])

  const handleSubmit = async () => {
    const values = await form.validateFields()
    await onSave(values)
    form.resetFields()
  }

  return (
    <Form
      form={form}
      layout="vertical"
      className={styles.form}
      initialValues={{
        tags: [],
      }}
    >
      <Form.Item
        name="term"
        label="术语名称"
        rules={[{ required: true, message: '请输入术语名称' }]}
      >
        <Input placeholder="例如：Embedding" size="large" />
      </Form.Item>

      <Form.Item
        name="tags"
        label="标签分类"
        rules={[{ required: true, message: '请至少选择一个标签' }]}
      >
        <Select
          mode="multiple"
          placeholder="选择标签（可多选）"
          size="large"
        >
          {tagOptions.map(tag => (
            <Option key={tag.value} value={tag.value}>
              {tag.label}
            </Option>
          ))}
        </Select>
      </Form.Item>

      <Form.Item
        name="definition"
        label="一句话定义"
        rules={[{ required: true, message: '请输入定义' }]}
      >
        <TextArea
          placeholder="用一句话解释这个术语是什么"
          rows={2}
          showCount
          maxLength={200}
        />
      </Form.Item>

      <Form.Item
        name="analogy"
        label="通俗比喻"
      >
        <TextArea
          placeholder="用一个生活中的例子来类比，帮助理解（可选）"
          rows={2}
          showCount
          maxLength={200}
        />
      </Form.Item>

      <Form.Item
        name="usage"
        label="用途/应用场景"
      >
        <TextArea
          placeholder="这个术语在什么场景下会用到？（可选）"
          rows={3}
          showCount
          maxLength={300}
        />
      </Form.Item>

      <Form.Item
        name="relatedConcepts"
        label="相关概念"
      >
        <Select
          mode="tags"
          placeholder="输入相关概念，按回车添加（可选）"
          size="large"
          tokenSeparators={[',']}
        />
      </Form.Item>

      <Form.Item
        name="questions"
        label="我的困惑"
      >
        <TextArea
          placeholder="关于这个概念，你还有哪些疑问？（可选）"
          rows={2}
          showCount
          maxLength={200}
        />
      </Form.Item>

      <Form.Item>
        <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
          <Button onClick={onCancel}>
            取消
          </Button>
          <Button type="primary" onClick={handleSubmit}>
            {initialValues ? '保存' : '添加'}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  )
}

export default GlossaryForm
