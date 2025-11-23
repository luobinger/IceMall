<template>
  <el-card header="商品管理">
    <el-button type="primary" style="margin-bottom: 20px" @click="$router.push('/goods-add')">新增商品</el-button>
    <el-table :data="list" border>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="商品名称" />
        <el-table-column prop="price" label="价格" />
        <el-table-column label="操作">
            <template #default>
                <el-button link type="primary">编辑</el-button>
                <el-button link type="danger">删除</el-button>
            </template>
        </el-table-column>
    </el-table>
  </el-card>
</template>
<script setup lang="ts">
import { ref, onMounted } from 'vue'
// @ts-ignore
import Mock from 'mockjs'
import { getGoodsListApi } from '../../api/goods'

const list = ref<any[]>([])

// 获取商品列表
const fetchGoodsList = async () => {
  const res: any = await getGoodsListApi({ page: 1, pageSize: 10 })
  list.value = res.data.list
}

onMounted(() => {
  fetchGoodsList()
})
</script>