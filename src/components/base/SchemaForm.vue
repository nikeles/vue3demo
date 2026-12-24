<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { computed, useTemplateRef } from 'vue'

export interface SchemaField {
  key: string
  label: string
  type: 'input' | 'select' | 'date' | 'switch' | 'number'
  placeholder?: string
  required?: boolean
  options?: { label: string; value: string | number }[]
}

const props = defineProps<{ schema: SchemaField[] }>()
const model = defineModel<Record<string, unknown>>({ required: true })

const formRef = useTemplateRef<FormInstance>('form')

const rules = computed<FormRules>(() =>
  Object.fromEntries(
    props.schema
      .filter((field) => field.required)
      .map((field) => [
        field.key,
        [{ required: true, message: `${field.label}不能为空`, trigger: 'blur' }],
      ]),
  ),
)

function setField(key: string, value: unknown): void {
  model.value = { ...model.value, [key]: value }
}

function bind(key: string) {
  return { 'onUpdate:modelValue': (value: unknown) => setField(key, value) }
}

async function validate(): Promise<boolean> {
  const form = formRef.value
  if (!form) return true
  const valid = await form.validate().catch(() => false)
  return Boolean(valid)
}

defineExpose({ validate })
</script>

<template>
  <el-form ref="form" :model="model" :rules="rules" label-width="88px">
    <el-form-item v-for="item in schema" :key="item.key" :label="item.label" :prop="item.key">
      <el-input
        v-if="item.type === 'input'"
        :model-value="String(model[item.key] ?? '')"
        :placeholder="item.placeholder"
        v-bind="bind(item.key)"
      />
      <el-select
        v-else-if="item.type === 'select'"
        :model-value="model[item.key] as string | number"
        :placeholder="item.placeholder"
        class="schema-field"
        v-bind="bind(item.key)"
      >
        <el-option
          v-for="option in item.options ?? []"
          :key="option.value"
          :label="option.label"
          :value="option.value"
        />
      </el-select>
      <el-date-picker
        v-else-if="item.type === 'date'"
        :model-value="String(model[item.key] ?? '')"
        type="date"
        value-format="YYYY-MM-DD"
        :placeholder="item.placeholder"
        class="schema-field"
        v-bind="bind(item.key)"
      />
      <el-switch
        v-else-if="item.type === 'switch'"
        :model-value="Boolean(model[item.key])"
        v-bind="bind(item.key)"
      />
      <el-input-number
        v-else
        :model-value="Number(model[item.key] ?? 0)"
        :min="0"
        v-bind="bind(item.key)"
      />
    </el-form-item>
    <slot name="footer" />
  </el-form>
</template>

<style scoped>
.schema-field {
  width: 100%;
}
</style>
