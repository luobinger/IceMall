<template>
  <el-select v-model="locale" @change="changeLang" style="width: 120px">
    <el-option label="中文" value="zh" />
    <el-option label="English" value="en" />
  </el-select>
</template>
<script setup lang="ts">
import { useI18n } from 'vue-i18n'
const { locale } = useI18n()
const changeLang = (val: string) => {
  locale.value = val
  localStorage.setItem('locale', val)
}
</script>
