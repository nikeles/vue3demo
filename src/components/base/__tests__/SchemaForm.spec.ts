import { mount } from '@vue/test-utils'
import ElementPlus from 'element-plus'
import { describe, expect, it } from 'vitest'
import SchemaForm, { type SchemaField } from '../SchemaForm.vue'

const schema: SchemaField[] = [
  { key: 'name', label: '账号', type: 'input', required: true },
  {
    key: 'role',
    label: '角色',
    type: 'select',
    options: [{ label: '管理员', value: 'admin' }],
  },
  { key: 'enabled', label: '启用', type: 'switch' },
]

function mountForm(
  modelValue: Record<string, unknown> = { name: '', role: 'admin', enabled: true },
) {
  return mount(SchemaForm, {
    props: { schema, modelValue },
    global: { plugins: [ElementPlus] },
  })
}

describe('SchemaForm', () => {
  it('按 schema 渲染字段标签', () => {
    const wrapper = mountForm()
    const text = wrapper.text()
    expect(text).toContain('账号')
    expect(text).toContain('角色')
    expect(text).toContain('启用')
  })

  it('渲染输入控件', () => {
    const wrapper = mountForm()
    expect(wrapper.findAll('input').length).toBeGreaterThanOrEqual(1)
  })

  it('validate 返回布尔值', async () => {
    const wrapper = mountForm()
    const valid = await (wrapper.vm as unknown as { validate: () => Promise<boolean> }).validate()
    expect(typeof valid).toBe('boolean')
  })
})
