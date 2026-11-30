<script setup lang="ts">
import { ProDescriptions, type ProDescriptionsColumn } from '@banmao/procomponent'
import { ref } from 'vue'

const data = ref({
  orderNo: 'BM-20261130-001',
  customer: '张三',
  phone: '138****8000',
  amount: '¥1,280.00',
  status: '已支付',
  address: '杭州市西湖区文三路 90 号 3 幢 501 室',
})

const columns: ProDescriptionsColumn[] = [
  { title: '订单号', key: 'orderNo' },
  { title: '客户', key: 'customer' },
  { title: '联系电话', key: 'phone' },
  { title: '订单金额', key: 'amount' },
  { title: '订单状态', key: 'status' },
  { title: '备注', key: 'remark' },
  { title: '收货地址', key: 'address', span: 2 },
]
</script>

<template>
  <ProDescriptions
    title="订单详情"
    :column="2"
    size="medium"
    label-placement="left"
    :label-width="96"
    :columns="columns"
    :data="data"
  />
</template>
