<script setup>
import { detailGoodReceipt } from '@/services/PenerimaanBarangApi';
import { getProducts } from '@/services/ProductApi';
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const goodReceipt = ref({});
const loading = ref(false);

const getData = async () => {
    loading.value = true;

    try {
        const response = await detailGoodReceipt(route.params.id);

        console.log(response.data.data);

        goodReceipt.value = response.data.data;
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
}

const totalQtyPO = computed(() => {
    return goodReceipt.value.items?.reduce((total, item) => {
        return total + Number(item.purchaseOrderItem?.quantity || 0);
    }, 0) || 0;
});


const totalQtyDiterima = computed(() => {
    return goodReceipt.value.items?.reduce((total, item) => {
        return total + Number(item.quantity || 0);
    }, 0) || 0;
});

const sisaBelumDiterima = computed(() => {
    return totalQtyPO.value - totalQtyDiterima.value
});

const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value || 0);
}

onMounted(() => {
    getData();
})

</script>

<template>
    <div class="container-fluid" style="margin-bottom: 8rem;">
        <div class="card">
            <div class="card-header p-3">
                <div class="card-title d-flex justify-content-between">
                    <div class="title mb-3">
                        <h4>Detail Penerimaan Barang</h4>
                    </div>
                    <div class="title-tools">
                        <RouterLink :to="{ name: 'penerimaan-barang' }" class="btn btn-warning"><i
                                class="fas fa-arrow-left"></i> Kembali</RouterLink>
                    </div>
                </div>
            </div>
            <div class="card-body">
                <div class="card p-3">
                    <div class="row">
                        <div class="col-md-3 border-end">
                            <div class="icons">
                                <i class="fas fa-truck-fast"></i>
                            </div>
                        </div>
                        <div class="col-md-9 p-3">
                            <div class="row">
                                <div class="col-md-4 border-end">
                                    <div class="content">
                                        <span>No. Penerimaan Barang</span>
                                        <h4 class="mt-2"><b>{{ goodReceipt.code }}</b></h4>
                                    </div>
                                    <div class="content mt-4">
                                        <span>No. Purchase Order</span>
                                        <h4 class="mt-2"><b>{{ goodReceipt.purchaseOrder?.code }}</b></h4>
                                    </div>
                                </div>
                                <div class="col-md-4 border-end">
                                    <div class="content mb-4">
                                        <span>Tanggal Penerimaan</span>
                                        <h4 class="mt-2"><b>{{ goodReceipt.date }}</b></h4>
                                    </div>
                                    <div class="content">
                                        <span>Diterima Oleh</span>
                                        <h4 class="mt-2"><b>{{ goodReceipt.user?.name }}</b></h4>
                                    </div>
                                </div>
                                <div class="col-md-4">
                                    <div class="content mb-4">
                                        <span>Kode Supplier</span>
                                        <h4 class="mt-2"><b>{{ goodReceipt.purchaseOrder?.supplier?.code }}</b></h4>
                                    </div>
                                    <div class="content">
                                        <span>Nama Supplier</span>
                                        <h4 class="mt-2"><b>{{ goodReceipt.purchaseOrder?.supplier?.name }}</b></h4>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <div class="card p-3">
                    <div class="title">
                        <h4 style="color: #4169E1;"><i class="fas fa-cube"></i> Detail Barang</h4>
                    </div>
                    <div class="table-scroll">
                        <table class="table table-bordered">
                            <thead>
                                <tr>
                                    <th>No</th>
                                    <th>Kode/Barcode</th>
                                    <th>Nama Product</th>
                                    <th class="text-end">Harga Satuan</th>
                                    <th class="text-center">Qty PO</th>
                                    <th class="text-center">Qty Diterima</th>
                                    <th class="text-end">Subotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(item, index) in goodReceipt.items" :key="item.id">
                                    <td>{{ index + 1 }}</td>
                                    <td>{{ item.purchaseOrderItem?.product?.code }}</td>
                                    <td>{{ item.purchaseOrderItem?.product?.name }}</td>
                                    <td class="text-end">{{ formatRupiah(item.purchaseOrderItem.unit_price) }}</td>
                                    <td class="text-center">{{ item.purchaseOrderItem.quantity }}</td>
                                    <td class="text-center">{{ item.quantity }}</td>
                                    <td class="text-end">{{ formatRupiah(item.quantity *
                                        item.purchaseOrderItem.unit_price) }}
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="row d-flex gap-3 p-3 align-items-center justify-content-between">
                        <div class="card p-4" style="width: 22rem; background:#E0FFFF ;">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="content">
                                    <h6>Total Qty PO</h6>
                                    <h3>{{ totalQtyPO }} <span style="font-size: 14px;">PCS</span></h3>
                                </div>
                                <div class="icon">
                                    <i class="fas fa-shopping-cart fa-3x" style="color: #4169E1;"></i>
                                </div>
                            </div>
                        </div>
                        <div class="card p-4" style="width: 22rem; background: 	#F0FFF0;">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="content">
                                    <h6>Total Qty Diterima</h6>
                                    <h3>{{ totalQtyDiterima }} <span style="font-size: 14px;">PCS</span></h3>
                                </div>
                                <div class="icon">
                                    <i class="fas fa-check-circle text-success fa-3x"></i>
                                </div>
                            </div>
                        </div>
                        <div class="card p-4" style="width: 22rem; background: #D8BFD8;">
                            <div class="d-flex align-items-center justify-content-between">
                                <div class="content">
                                    <h6>Sisa Belum Diterima</h6>
                                    <h3>{{
                                        sisaBelumDiterima
                                    }} <span style="font-size: 14px;">PCS</span></h3>
                                </div>
                                <div class="icon">
                                    <i class="fas fa-cube fa-3x" style="color: #6A5ACD;"></i>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div class="form-group">
                    <label class="mb-2" style="font-size: 1rem;"><i class="fas fa-file-lines"
                            style="color: #4169E1;"></i>
                        Catatan</label>
                    <textarea rows="3rem" class="form-control" :value="goodReceipt.notes" disabled></textarea>
                </div>
            </div>
        </div>
    </div>
</template>

<style scoped>
.icons {
    width: 75%;
    height: 11rem;
    align-items: center;
    justify-content: center;
    margin-left: 2.5rem;
    border-radius: 50%;
    background: #E0FFFF;
}

.icons i {
    align-items: center;
    justify-content: center;
    padding: 3.3rem 3.8rem;
    font-size: 4rem;
    color: #4169E1;
}
</style>