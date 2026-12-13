<script setup>
import { getGoodReceipt } from '@/services/PenerimaanBarangApi';
import { getProducts } from '@/services/ProductApi';
import { getSupplierOptions } from '@/services/SupplierApi';
import { detailSupplierReturn } from '@/services/SupplierReturnApi';
import { getMe } from '@/services/userApi';
import { ref, onMounted, computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const loading = ref(false);
const errors = ref({});
const message = ref('');

const supplierReturns = ref([]);

const user = ref(null);
const suppliers = ref(null);
const products = ref(null);
const goodReceipts = ref(null);

const fetchUser = async () => {
    try {
        const response = await getMe();

        console.log(response.data.data);

        user.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const fetchSupplier = async () => {
    try {
        const response = await getSupplierOptions();

        console.log(response.data.data);

        suppliers.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const fetchProduct = async () => {
    try {
        const response = await getProducts();

        console.log(response.data.data);

        products.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const fetchGoodReceipt = async () => {
    try {
        const response = await getGoodReceipt();

        console.log(response.data.data);

        goodReceipts.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const getData = async () => {
    loading.value = true;
    errors.value = {};
    message.value = '';

    try {
        const response = await detailSupplierReturn(route.params.id);

        console.log(response.data.data);

        supplierReturns.value = response.data.data;
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
}

const totalJenisProduct = computed(() => {
    return supplierReturns.value?.items?.length || 0
});

const grandTotal = computed(() => {
    return supplierReturns.value?.items?.reduce((total, item) => {
        return total + Number(item.quantity || 0) * Number(item.unit_price || 0);
    }, 0)
})

onMounted(() => {
    getData();
    fetchSupplier();
    fetchGoodReceipt();
    fetchProduct();
    fetchUser();
})

</script>

<template>
    <div class="container-fluid" style="margin-bottom: 8rem;">
        <div class="title d-flex justify-content-between mb-3">
            <h4>Detail Pengembalian Barang</h4>
            <RouterLink :to="{ name: 'supplier-return' }" class="btn text-white" style="background: green;"><i
                    class="fas fa-arrow-left"></i> Kembali</RouterLink>
        </div>
        <div class="card">
            <div class="card-header p-3">
                <div class="card-title d-flex justify-content-between">
                    <div class="d-flex gap-3 align-items-center">
                        <div class="title">
                            <h4>{{ supplierReturns.code }}</h4>
                            <span><i class="fas fa-calendar" style="color: green;"></i> Tanggal pengembalian:
                                {{ supplierReturns.return_date }}</span>
                        </div>
                    </div>
                    <span class="fw-bold mt-3 p-2" :class="supplierReturns.status === 'draft' ? 'text-warning' :
                        supplierReturns.status === 'completed' ? 'text-success' :
                            supplierReturns.status === 'cancelled' ? 'text-danger' : '-'
                        " :style="{
                            background:
                                supplierReturns.status === 'draft' ? '#FEF8E7' :
                                    supplierReturns.status === 'completed' ? '#E8F8EF' :
                                        supplierReturns.status === 'cancelled' ? '#FDECEC' : '#F5F5F5',
                            borderRadius: '10px'
                        }">
                        <i :class="supplierReturns.status === 'draft' ? 'fas fa-clock' :
                            supplierReturns.status === 'completed' ? 'fas fa-check-circle' :
                                supplierReturns.status === 'cancelled' ? 'fas fa-times-circle' : ''
                            "></i>
                        {{ supplierReturns.status === 'draft' ? 'Draft' :
                            supplierReturns.status === 'completed' ? 'Selesai' :
                                supplierReturns.status === 'cancelled' ? 'Batal' : '-' }}
                    </span>
                </div>
            </div>
            <div class="card-body">
                <h4><i class="fas fa-building" style="color: darkgreen;"></i> Informasi Supplier</h4>
                <div class="row mt-4">
                    <div class="col-md-6 border-end">
                        <table>
                            <tbody>
                                <tr>
                                    <td width="10%">Nama</td>
                                    <th width="20%"><i class="fas fa-building" style="color: green;"></i> {{
                                        supplierReturns.supplier?.name }}
                                    </th>
                                </tr>
                                <tr>
                                    <td class="py-3" width="10%">Telepon</td>
                                    <th width="20%"><i class="fas fa-phone" style="color: green;"></i> {{
                                        supplierReturns.supplier?.phone }}</th>
                                </tr>
                                <tr>
                                    <td width="10%">Alamat</td>
                                    <th width="20%"><i class="fas fa-location-dot" style="color: green;"></i>
                                        {{ supplierReturns.supplier?.address }}</th>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="col md-6 mx-3">
                        <table>
                            <tbody>
                                <tr>
                                    <td class="mb-2" width="10%">No. Good Receipt</td>
                                    <th width="20%"><i class="fas fa-file-lines" style="color: green;"></i>
                                        {{ supplierReturns.goodReceipt?.code }}</th>
                                </tr>
                                <tr>
                                    <td class="py-3" width="10%">Dibuat Oleh</td>
                                    <th width="20%"><i class="fas fa-user" style="color: green;"></i> {{
                                        supplierReturns.user?.name }}</th>
                                </tr>
                                <tr>
                                    <td width="10%">Tanggal Dibuat</td>
                                    <th width="20%"><i class="fas fa-calendar" style="color: green;"></i> {{
                                        supplierReturns.return_date }}
                                    </th>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
        <div class="card p-3">
            <h4><i class="fas fa-cube" style="color: green;"></i> Daftar Barang Dikembalikan</h4>
            <div class="table-scroll mt-3">
                <table class="table table-striped table-bordered">
                    <thead style="background: #E2E8F0;">
                        <tr>
                            <th width="5%">No</th>
                            <th>Product</th>
                            <th class="text-center">Quantity</th>
                            <th>Alasan Pengembalian</th>
                            <th class="text-end">Harga Satuan</th>
                            <th class="text-end">Subtotal</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(item, index) in supplierReturns.items" :key="item.id">
                            <td class="text-center">{{ index + 1 }}</td>
                            <td>
                                <div class="d-flex align-items center gap-4">
                                    <img :src="item.product?.image || '/images/default.avif'" :alt="item.product?.name"
                                        style="width: 48px; object-fit: cover; border-radius: 8px;">
                                    <div class="content">
                                        <h5 class="fw-semibold">{{ item.product?.name }}</h5>
                                        <small class="text-muted">Satuan : {{ item.product?.satuan?.name || '-'
                                        }}</small><br>
                                        <small class="text-muted">Category : {{ item.product?.category?.name || '-'
                                        }}</small>
                                    </div>
                                </div>
                            </td>
                            <td class="text-center">{{ item.quantity }}</td>
                            <td>{{ item.reason }}</td>
                            <td class="text-end">Rp {{ Number(item.unit_price).toLocaleString('id-ID') }}</td>
                            <td class="text-end">Rp {{ Number(item.subtotal).toLocaleString('id-ID') }}</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>
        <div class="row">
            <div class="col-md-6">
                <div class="card p-3">
                    <h4><i class="fas fa-signal" style="color: green;"></i> Ringkasan Pengembalian</h4>
                    <hr>
                    <div class="d-flex justify-content-between">
                        <h5>Total Jenis Produk</h5>
                        <h5>{{ totalJenisProduct }} Produk</h5>
                    </div>
                    <hr>
                    <div class="d-flex justify-content-between">
                        <h5>Total Quantitas</h5>
                        <h5>{{ supplierReturns.total_quantity }} PCS</h5>
                    </div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="card p-3">
                    <div class="d-flex justify-content-between">
                        <h5 class="fw-bold" style="color: green;">Total Nilai Pengembalian</h5>
                        <h5 class="fw-bold" style="color: green;">Rp.{{ Number(grandTotal).toLocaleString('id-ID') }}
                        </h5>
                    </div>
                    <hr>
                    <label class="mb-2"><i class="fas fa-file-lines" style="color: green;"></i> Catatan</label>
                    <p class="p-3" style="background: #ECFDF5;"><i class="fas fa-info-circle" style="color: green;"></i>
                        {{ supplierReturns.notes || '-' }}
                    </p>
                </div>
            </div>
        </div>
    </div>
</template>