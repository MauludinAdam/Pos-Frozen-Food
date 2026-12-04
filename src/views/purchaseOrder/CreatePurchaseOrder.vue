<script setup>
import { getProducts } from '@/services/ProductApi';
import { createPurchaseOrder, getPurchaseOrderNumber } from '@/services/PurchaseOrderApi';
import { getSupplierOptions } from '@/services/SupplierApi';
import { getMe } from '@/services/userApi';
import { toast } from '@/utils/Swal';
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const errors = ref({});
const message = ref("");

const user = ref(null);

const products = ref([]);

const suppliers = ref([]);

const fetchSupplier = async () => {
    try {
        const response = await getSupplierOptions();

        console.log(response.data.data);

        suppliers.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const fetchUser = async () => {
    try {
        const response = await getMe();

        console.log(response.data.data);

        user.value = response.data.data;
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

const generatePurchaseOrderNumber = async () => {
    try {
        const response = await getPurchaseOrderNumber();

        form.value.code = response.data.data.code;
    } catch (error) {
        console.log(error);
    }
}

const form = ref({
    code: '',
    supplier_id: '',
    order_date: new Date().toISOString().slice(0, 10),
    expected_date: '',
    subtotal: 0,
    total: 0,
    shipping_cost: 0,
    notes: '',
    items: [
        {
            product_id: '',
            quantity: 1,
            unit_price: 0
        }
    ]
})

const handleShippingCost = (event) => {
    const value = event.target.value.replace(/\D/g, '');

    form.value.shipping_cost = Number(value);
}

const selectProduct = (index) => {
    const item = form.value.items[index];

    const product = products.value.find
        (product => product.id == item.product_id);

    item.unit_price = product ? product.price : 0;
}

const saveData = async () => {
    errors.value = {};
    message.value = "";

    if (!form.value.supplier_id) {
        errors.value.supplier_id = ["Supplier harus diisi"];
    }

    if (!form.value.order_date) {
        errors.value.order_date = ["Tanggal pemesanan harus diisi"];
    }

    if (!form.value.expected_date) {
        errors.value.expected_date = ["Tanggal pengiriman harus diisi"];
    }

    if (!form.value.notes) {
        errors.value.notes = ["Catatan harus diisi"];
    }

    if (Object.keys(errors.value).length > 0) {
        loading.value = false;
        return;
    }

    loading.value = true;
    try {
        const payload = {
            ...form.value,
            subtotal: subtotal.value,
            total: grandTotal.value,
            shipping_cost: Number(form.value.shipping_cost || 0),
        };

        console.log(payload);

        await createPurchaseOrder(payload);

        toast("success", "Data purchase order berhasil dibuat");

        router.push({
            name: 'purchase-order',
        });
    } catch (error) {
        console.log(error.response?.data);
    } finally {
        loading.value = false;
    }
}


const addProduct = () => {
    form.value.items.push({
        product_id: '',
        quantity: 1,
        unit_price: 0,
    })
}

const removeProduct = (index) => {
    if (form.value.items.length > 1) {
        form.value.items.splice(index, 1);
    }
}


// Hitung jumlah product yang sudah dipilih
const totalProduct = computed(() => {
    return form.value.items.filter(item => item.product_id).length;
});


// Hitung total pembelian
const grandTotal = computed(() => {
    return subtotal.value + Number(form.value.shipping_cost || 0);
});

// Subtotal 
const subtotal = computed(() => {
    return form.value.items.reduce((total, item) => {
        return total + (Number(item.quantity || 0) * Number(item.unit_price || 0));
    }, 0);
});


// Format Rupiah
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
    generatePurchaseOrderNumber();
    fetchProduct();
    fetchUser();
})

</script>

<template>
    <div class="container-fluid" style="margin-bottom: 8rem;">
        <div class="card">
            <div class="card-header d-flex align-items-center justify-content-between p-3">
                <div class="card-title">
                    <h4>Buat Purchase Order</h4>
                </div>
                <div class="back">
                    <RouterLink :to="{ name: 'purchase-order' }" class="btn btn-info"><i class="fas fa-arrow-left"></i>
                        Kembali</RouterLink>
                </div>
            </div>
            <div class="card-body">
                <form @submit.prevent="saveData">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="mb-2">No. Purchase Order</label>
                                <input type="text" v-model="form.code" class="form-control" readonly>
                            </div>
                            <div class="form-group">
                                <label class="mb-2">Supplier</label>
                                <select v-model="form.supplier_id" class="form-control"
                                    :class="{ 'is-invalid': errors.supplier_id }">
                                    <option value="">---- Pilih ----</option>
                                    <option v-for="supplier in suppliers" :key="supplier.id" :value="supplier.id">{{
                                        supplier.name }}
                                    </option>
                                </select>
                                <small class="text-danger" v-if="errors.supplier_id">{{ errors.supplier_id[0] }}</small>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="form-group">
                                <label class="mb-2">Tanggal Pemesanan</label>
                                <input type="date" v-model="form.order_date" class="form-control"
                                    :class="{ 'is-invalid': errors.order_date }">
                                <small class="text-danger" v-if="errors.order_date">{{ errors.order_date }}</small>
                            </div>
                            <div class="form-group">
                                <label class="mb-2">Tanggal Pengiriman</label>
                                <input type="date" v-model="form.expected_date" class="form-control"
                                    :class="{ 'is-invalud': errors.expected_date }">
                                <small class="text-danger" v-if="errors.expected_date">{{ errors.expected_date[0]
                                }}</small>
                            </div>
                        </div>
                    </div>
                    <div class="form-group">
                        <label class="mb-2">Dibuat Oleh</label>
                        <input type="text" class="form-control" :value="user?.name || ''" readonly>
                    </div>
                    <div class="form-group">
                        <label class="mb-2">Catatan</label>
                        <textarea rows="2" v-model="form.notes" class="form-control"
                            :class="{ 'is-invalid': errors.notes }" placeholder="Masukkan Catatan"></textarea>
                        <small class="text-danger" v-if="errors.notes">{{ errors.notes[0] }}</small>
                    </div>

                    <div class="tambah-baris-product text-end mt-5 mb-3">
                        <button type="button" @click="addProduct" class="btn btn-primary"><i class="fas fa-plus"></i>
                            Tambah
                            Product</button>
                    </div>
                    <div class="table-scroll">
                        <table class="table table-bordered table-striped">
                            <thead class="bg-primary">
                                <tr>
                                    <th class="text-white" width="5%">No</th>
                                    <th class="text-white">Nama Product</th>
                                    <th class="text-white">Harga Satuan</th>
                                    <th class="text-white text-center">Quantity</th>
                                    <th class="text-white">Subtotal</th>
                                    <th class="text-white">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                <tr v-for="(item, index) in form.items" :key="index">
                                    <td class="text-center">{{ index + 1 }}</td>
                                    <td>
                                        <select v-model="item.product_id" @change="selectProduct(index)"
                                            class="form-control">
                                            <option value="">---- Pilih Product----</option>
                                            <option v-for="product in products" :key="product.id" :value="product.id">
                                                {{ product.name }}
                                            </option>
                                        </select>
                                    </td>
                                    <td>
                                        <input type="text" :value="formatRupiah(item.unit_price)" class="form-control"
                                            disabled>
                                    </td>
                                    <td>
                                        <input type="number" v-model.number="item.quantity"
                                            class="form-control text-center" min="1">
                                    </td>

                                    <td class="text-end">
                                        <input type="text" :value="formatRupiah(item.quantity * item.unit_price)"
                                            class="form-control" disabled>
                                    </td>
                                    <td class="text-center">
                                        <button @click="removeProduct(index)" class="btn btn-danger btn-sm"
                                            :disabled="form.items.length <= 1"><i class="fas fa-trash"></i></button>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                    <div class="col-12 col-lg-4 ms-auto mt-4 mx-4">
                        <div class="d-flex justify-content-between total-sub">
                            <h5>Total Product</h5>
                            <h5>{{ totalProduct }}</h5>
                        </div>
                        <hr>
                        <div class="d-flex justify-content-between mt-4 total-sub">
                            <h5>Subtotal</h5>
                            <h5>{{ formatRupiah(subtotal) }}</h5>
                        </div>
                        <hr>
                        <div class="row align-items-center justify-content-between mt-4">
                            <div class="col-auto">
                                <label for="">
                                    <h5>Biaya Pengiriman</h5>
                                </label>
                            </div>
                            <div class="col-auto">
                                <input type="text" :value="formatRupiah(form.shipping_cost)" @input="handleShippingCost"
                                    class="form-control">
                            </div>
                        </div>
                        <hr>
                        <div class="d-flex justify-content-between mt-3 p-3 total-pembelian">
                            <h4>Total Pembelian</h4>
                            <h4>{{ formatRupiah(grandTotal) }}</h4>
                        </div>
                        <div class="save mt-3">
                            <button type="submit" class="btn btn-primary w-100" :disabled="loading"><i
                                    class="fas fa-save"></i>
                                {{ loading ? 'Menyimpan' : 'Simpan' }}</button>
                        </div>
                    </div>

                </form>
            </div>
        </div>
    </div>

</template>

<style scoped>
.total-sub {
    font-weight: bold;
}

.total-pembelian {
    padding: 1rem;
}

.total-pembelian h4 {
    font-weight: 800;
    color: #000080;
}

.table-scroll {
    width: 100%;
    overflow: auto;
    white-space: nowrap;
}
</style>