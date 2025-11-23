import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Goods } from '../types/goods'

interface CartItem extends Goods {
  count: number
}

export const useCartStore = defineStore('cart', () => {
    const items = ref<CartItem[]>([])
    
    function addToCart(goods: Goods) {
        const exist = items.value.find(i => i.id === goods.id)
        if (exist) {
            exist.count++
        } else {
            items.value.push({ ...goods, count: 1 })
        }
    }
    
    function removeFromCart(goodsId: number) {
        items.value = items.value.filter(i => i.id !== goodsId)
    }
    
    function updateQuantity(goodsId: number, quantity: number, increment: boolean = false) {
        const item = items.value.find(i => i.id === goodsId)
        if (item) {
            if (increment) {
                item.count += quantity
            } else {
                if (quantity <= 0) {
                    removeFromCart(goodsId)
                } else {
                    item.count = quantity
                }
            }
        }
    }
    
    function clearCart() {
        items.value = []
    }
    
    const totalCount = computed(() => items.value.reduce((sum, i) => sum + i.count, 0))
    const totalPrice = computed(() => items.value.reduce((sum, i) => sum + i.price * i.count, 0))
    
    return { items, addToCart, removeFromCart, updateQuantity, clearCart, totalCount, totalPrice }
}, {
    persist: true
})