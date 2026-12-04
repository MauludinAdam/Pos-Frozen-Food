<script setup>
import { createGoodReceipt, getNumberGoodReceipt } from '@/services/PenerimaanBarangApi';
import { getProducts } from '@/services/ProductApi';
import { getPurchaseOrder } from '@/services/PurchaseOrderApi';
import { getSupplierOptions } from '@/services/SupplierApi';
import { getMe } from '@/services/userApi';
import Swal from 'sweetalert2';
import { ref, onMounted, computed, watch, nextTick } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();


const loading = ref(false);
const errors = ref({});
const message = ref("");

const suppliers = ref([]);
const purchaseOrders = ref([]);
const products = ref([]);
const user = ref(null);

const search = ref('');

const form = ref({
    code: '',
    purchase_order_id: '',
    date: new Date().toISOString().slice(0, 10),
    notes: '',
    items: []
});

const fetchUser = async () => {
    try {
        const response = await getMe();

        console.log(response.data.data);

        user.value = response.data.data;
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

const fetchPurchaseOrder = async () => {
    try {
        const response = await getPurchaseOrder();

        console.log(response.data.data);

        purchaseOrders.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const generateGoodReceiptNumber = async () => {
    try {
        const response = await getNumberGoodReceipt();

        form.value.code = response.data.data.code;
    } catch (error) {
        console.log(error);
    }
}

const saveData = async () => {
    loading.value = true;
    errors.value = {};
    message.value = "";

    if (!form.value.purchase_order_id) {
        errors.value.purchase_order_id = ["Purchase Order harus diisi"];
    }

    if (!form.value.date) {
        errors.value.date = ["Tanggal harus diisi"];
    }

    const validItems = form.value.items.filter(
        item => Number(item.quantity) > 0
    );

    if (!form.value.notes) {
        errors.value.notes = ["Catatan harus diisi"];
    }

    if (Object.keys(errors.value).length > 0) {
        loading.value = false;
        return;
    }

    if (validItems.length === 0) {
        message.value = "Minimal harus ada barang yang diterima.";
        loading.value = false;
        return;
    }

    loading.value = true;

    try {
        const payload = {
            ...form.value,
            items: validItems,
        }

        const response = await createGoodReceipt(payload);

        Swal.fire({
            toast: true,
            position: "top-end",
            icon: "success",
            title: response.data.message,
            showConfirmButton: false,
            timer: 3000
        });

        router.push({
            name: 'penerimaan-barang'
        });

    } catch (error) {
        if (error.response?.status === 422) {
            errors.value = error.response?.data?.errors || {};
            message.value = error.response?.data?.message || "Periksa kembali data yang diinpu";
        } else {
            console.log(error);

            Swal.fire({
                icon: "error",
                title: "Ooooopss...",
                text: error.response?.data?.message || "Terjadi kesalahan pada server.",
            });
        }
    } finally {
        loading.value = false;
    }
}

const selectedPurchaseOrder = computed(() => {
    return purchaseOrders.value.find(
        item => item.id == form.value.purchase_order_id
    );
});


watch(() => form.value.purchase_order_id, async (value) => {
    form.value.items = [];

    if (!value) return;

    const po = selectedPurchaseOrder.value;

    form.value.items = (po?.items || []).map(item => ({
        purchase_order_item_id: item.id,
        product: item.product,
        unit_price: Number(item.unit_price),
        quantity_ordered: Number(item.quantity),

        // Sisa barang yang belum diterima
        remaining_quantity: Number(item.quantity) - Number(item.good_receipt_items_sum_quantity || 0),

        // quantity yang diterima sekarang
        quantity: 0
    }));

});

// function format rupiah
const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value || 0);
}


onMounted(() => {
    fetchSupplier();
    fetchUser();
    fetchProduct();
    fetchPurchaseOrder();
    generateGoodReceiptNumber();
})
</script>

<template>
    <div class="container-fluid" style="margin-bottom: 8rem;">
        <div class="card">
            <div class="card-header p-3">
                <div class="card-title">
                    <h4>Catat penerimaan Barang</h4>
                </div>
            </div>
            <div class="card-body">
                <form @submit.prevent="saveData">
                    <div class="row">
                        <div class="card p-3">
                            <div class="row">
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label class="mb-2">No. Penerimaan Barang</label>
                                        <input type="text" v-model="form.code" class="form-control" disabled>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label class="mb-2">Purchase Order</label>
                                        <select class="form-control" v-model="form.purchase_order_id"
                                            :class="{ 'is-invalid': errors.purchase_order_id }">
                                            <option value="">---- Pilih ----</option>
                                            <option v-for="purchaseOrder in purchaseOrders" :value="purchaseOrder.id"
                                                :key="purchaseOrder.id">{{ purchaseOrder.code }}</option>
                                        </select>
                                        <small class="text-danger" v-if="errors.purchase_order_id">{{
                                            errors.purchase_order_id[0] }}</small>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label class="mb-2">Tanggal</label>
                                        <input type="date" v-model="form.date" class="form-control"
                                            :class="{ 'is-invalid': errors.date }">
                                        <small class="text-danger" v-if="errors.date">{{ errors.date[0] }}</small>
                                    </div>
                                </div>
                                <div class="col-md-6">
                                    <div class="form-group">
                                        <label class="mb-2">Diterima Oleh</label>
                                        <div class="input-group">
                                            <span class="input-group-text">
                                                <i class="fas fa-user text-secondary"></i>
                                            </span>
                                            <input type="text" class="form-control" :value="user?.name || ''" disabled>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div class="card p-3">
                            <h4 class="mb-3">Informasi Supplier</h4>
                            <div class="table-scroll">
                                <table class="table table-bordered table-striped">
                                    <thead>
                                        <tr>
                                            <th class="text-center">Nama Supplier</th>
                                            <th class="text-center">No.Supplier</th>
                                            <th class="text-center">No. Purchase Order</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr>
                                            <td class="text-center">{{ selectedPurchaseOrder?.supplier?.name || '-' }}
                                            </td>
                                            <td class="text-center">{{ selectedPurchaseOrder?.supplier?.code || '-' }}
                                            </td>
                                            <td class="text-center">{{ selectedPurchaseOrder?.code || '-' }}</td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="card p-3">
                            <h4 class="mb-3">Detail Barang</h4>
                            <div class="table-scroll">
                                <table class="table table-bordered table-striped">
                                    <thead>
                                        <tr>
                                            <th>No</th>
                                            <th>Kode/Barcode</th>
                                            <th>Nama product</th>
                                            <th class="text-end">Harga Satuan</th>
                                            <th class="text-center">Quantity PO</th>
                                            <th class="text-center">Sisa</th>
                                            <th class="text-center">Qty Diterima</th>
                                        </tr>
                                    </thead>
                                    <tbody>

                                        <template v-if="form.items.length > 0">
                                            <tr v-for="(item, index) in form.items" :key="item.purchase_order_item_id">
                                                <td class="text-center">{{ index + 1 }}</td>
                                                <td>{{ item.product?.code }}</td>
                                                <td>{{ item.product?.name }}</td>
                                                <td class="text-end">{{ formatRupiah(item.unit_price) }}</td>
                                                <td class="text-center">{{ item.quantity_ordered }}</td>
                                                <td class="text-center">{{ item.remaining_quantity }}</td>
                                                <td>
                                                    <span>
                                                        <input type="number" v-model.number="item.quantity" min="0"
                                                            :max="item.remaining_quantity"
                                                            class="form-control text-center">
                                                    </span>
                                                </td>
                                            </tr>
                                        </template>
                                        <tr v-else>
                                            <td colspan="8" class="text-center py-5">
                                                <p class="text-muted" style="font-size: 3.5rem;"><i
                                                        class="fas fa-cube"></i>
                                                </p>
                                                <p class="text-muted"
                                                    style="font-size:1.1rem; font-family: sans-serif;">{{
                                                        form.purchase_order_id ?
                                                            'Tidak ada detail barang pada purchase order ini.!'
                                                            : 'Silahkan pilih Purchase Order terlebih dahulu.!' }}</p>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div class="card p-3">
                            <div class="form-group">
                                <label class="mb-2">Catatan</label>
                                <textarea rows="3" v-model="form.notes" class="form-control"
                                    :class="{ 'is-invalid': errors.notes }"
                                    placeholder="Masukkan catatan penerimaan barang"></textarea>
                                <small class="text-danger" v-if="errors.notes">{{ errors.notes[0] }}</small>
                            </div>
                        </div>
                        <div class="save-good-receipt d-flex justify-content-end gap-2">
                            <RouterLink :to="{ name: 'penerimaan-barang' }" class="btn btn-warning"><i
                                    class="fas fa-arrow-left"></i> Kembali
                            </RouterLink>
                            <button type="submit" class="btn btn-primary"><i class="fas fa-save"></i> {{ loading ?
                                'Menyimpan...' :
                                'Simpan' }}</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<style scoped>
.table-scroll {
    width: 100%;
    overflow: auto;
    white-space: nowrap;
}
</style>