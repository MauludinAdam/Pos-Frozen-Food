<script setup>
import { getProducts } from '@/services/ProductApi';
import { getPurchaseOrderById, updatePurchaseOrder } from '@/services/PurchaseOrderApi';
import { getSupplierOptions } from '@/services/SupplierApi';
import { toast } from '@/utils/Swal';
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const errors = ref({});
const message = ref("");

const products = ref([]);

const user = ref(null);

const suppliers = ref([]);

const form = ref({
    code: '',
    supplier_id: '',
    user: null,
    order_date: '',
    expected_date: '',
    status: '',
    shipping_cost: '',
    subtotal: 0,
    total: 0,
    notes: '',
    items: [
        {
            product_id: '',
            quantity: 1,
            unit_price: 0,
        }
    ]
})

// Ambil Data product
const fetchProduct = async () => {
    try {
        const response = await getProducts();

        products.value = response.data.data.data;

    } catch (error) {
        console.log(error);
    }
}

// Ambil Data Supplier
const fetchSupplier = async () => {
    try {
        const response = await getSupplierOptions();

        console.log(response.data.data);

        suppliers.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const getData = async () => {
    try {
        loading.value = true;

        const response = await getPurchaseOrderById(route.params.id);

        const data = response.data.data;

        form.value = {
            code: data.code,
            supplier_id: data.supplier_id ?? data.supplier?.id ?? '',
            user: data.user,
            order_date: data.order_date,
            expected_date: data.expected_date,
            status: data.status,
            shipping_cost: Number(data.shipping_cost || 0),
            subtotal: Number(data.subtotal || 0),
            total: Number(data.total || 0),
            notes: data.notes,
            items: (data.items || []).map(item => ({
                id: item.id,
                product_id: Number(item.product?.id),
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price),
            }))
        };

    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
}

// Tambah Baris porduct
const addProduct = () => {
    form.value.items.push({
        product_id: '',
        quantity: 1,
        unit_price: 0,
    });
}

// Hapus Baris Product
const removePrduct = (index) => {
    if (form.value.items.length > 1) {
        form.value.items.splice(index, 1);
    }
}


// Saat product dipilih
const selectProduct = (index) => {
    const item = form.value.items[index];

    const product = products.value.find(
        product => product.id == item.product_id
    );

    item.unit_price = product ? Number(product.price) : 0
};


// Hitung subtotal produk
const subtotal = computed(() => {
    return form.value.items.reduce((total, item) => {
        return total + (Number(item.quantity || 0) * Number(item.unit_price || 0))
    }, 0);
})


// Hitung Total Pembelian
const grandTotal = computed(() => {
    return subtotal.value + Number(form.value.shipping_cost || 0);
});


// format Rupiah
const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value || 0);
}

// Update Data Purchase Order
const updateData = async () => {
    errors.value = {};
    message.value = "";
    loading.value = true;

    if (!form.value.supplier_id) {
        errors.value.supplier_id = ["Supplier harus diisi"];
    }

    if (!form.value.order_date) {
        errors.value.order_date = ["Tanggal pemesanan harus diisi"];
    }

    if (!form.value.expected_date) {
        errors.value.expected_date = ["Estimasi pemesanan harus diisi"]
    }

    if (!form.value.status) {
        errors.value.status = ["Status harus diisi"];
    }

    if (!form.value.notes) {
        errors.value.notes = ["Catatan harus diisi"];
    }

    try {
        const payload = {
            ...form.value,
            subtotal: subtotal.value,
            total: grandTotal.value,
            shipping_cost: Number(form.value.shipping_cost || 0),
        };

        await updatePurchaseOrder(route.params.id, payload);

        toast("success", "Data purchase order berhasil diperbarui");

        router.push({
            name: 'purchase-order',
        })
    } catch (error) {
        if (error.response?.status === 422) {
            errors.value = error.response.data.errors;
        } else {
            console.log(error);
        }
    } finally {
        loading.value = false;
    }
}


onMounted(() => {
    fetchProduct();
    fetchSupplier();
    getData();
})
</script>

<template>
    <div class="container-fluid" style="margin-bottom: 8rem;">
        <div class="card">
            <div class="card-header p-3">
                <div class="card-title">
                    <h4>Edit Purchase Order</h4>
                    <span>Informasi perbarui pemesanan barang kepada supplier</span>
                </div>
            </div>
            <div class="card-body">
                <form @submit.prevent="updateData">
                    <div class="card p-3">
                        <h5 class="mb-4" style="color: #4169E1;"><i class="fas fa-file-lines"></i> Informasi Purchase
                            Order</h5>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">No. Purchase Order</label>
                                    <input type="text" class="form-control" :value="form.code" readonly>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Supplier</label>
                                    <select class="form-control" v-model="form.supplier_id">
                                        <option v-for="supplier in suppliers" :value="supplier.id" :key="supplier.id">{{
                                            supplier.name }}</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Tanggal Pemesanan</label>
                                    <input type="date" v-model="form.order_date" class="form-control">
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Estimasi Pengiriman</label>
                                    <input type="date" v-model="form.expected_date" class="form-control">
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label for="">Status</label>
                                    <select v-model="form.status" class="form-control">
                                        <option value="draft">Draft</option>
                                        <option value="ordered">Ordered</option>
                                        <option value="partial">Partial</option>
                                        <option value="delivered">Delivered</option>
                                        <option value="cancelled">Cancelled</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label for="">Pembuat Purchase Order</label>
                                    <input type="text" class="form-control" :value="form.user?.name || '-'" disabled>
                                </div>
                            </div>
                            <div class="form-group">
                                <label class="mb-2">Catatan</label>
                                <textarea rows="2" v-model="form.notes" class="form-control"
                                    placeholder="Masukkan Catatan"></textarea>
                            </div>
                        </div>
                    </div>
                    <div class="card p-3">
                        <div class="mb-3 d-flex align-items-center justify-content-between">
                            <div class="title">
                                <h5 style="color: #4169E1;"><i class="fas fa-cubes"></i> Daftar Product</h5>
                                <span>Tambahkan atau ubah produk yang dipesan</span>
                            </div>
                            <div class="add-product">
                                <button @click="addProduct" class="btn btn-outline-primary"><i class="fas fa-plus"></i>
                                    Tambah
                                    Product</button>
                            </div>
                        </div>
                        <div class="tables">
                            <table class="table table-bordered">
                                <thead>
                                    <tr>
                                        <th>No</th>
                                        <th>Nama Product</th>
                                        <th>Harga Satuan</th>
                                        <th>Quantity</th>
                                        <th>Subtotal</th>
                                        <th class="text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(item, index) in form.items" :key="index">
                                        <td>{{ index + 1 }}</td>
                                        <td>
                                            <select v-model="item.product_id" class="form-control"
                                                @change="selectProduct(index)">
                                                <option v-for="product in products" :value="Number(product.id)"
                                                    :key="product.id">{{ product.name }}</option>
                                            </select>
                                        </td>
                                        <td>
                                            <span>
                                                <input type="text" class="form-control text-end"
                                                    :value="formatRupiah(item.unit_price)" disabled>
                                            </span>
                                        </td>
                                        <td>
                                            <span>
                                                <input type="number" v-model="item.quantity"
                                                    class="form-control text-center">
                                            </span>
                                        </td>
                                        <td>
                                            <span>
                                                <input type="text" class="form-control text-end"
                                                    :value="formatRupiah(item.quantity * item.unit_price)" disabled>
                                            </span>
                                        </td>
                                        <td class="text-center">
                                            <button @click="removePrduct(index)"
                                                class="btn btn-outline-danger btn-sm"><i
                                                    class="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                </tbody>
                                <tfoot>
                                    <tr>
                                        <td colspan="5" class="text-end fw-bold">
                                            <h5>Total Pembelian</h5>
                                        </td>
                                        <td colspan="2" class="text-center fw-bold mx-5">
                                            <h5>{{ formatRupiah(subtotal) }}</h5>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        </div>
                    </div>
                    <div class="card p-3">
                        <div class="row">
                            <div class="col-md-4">
                                <div class="card total p-3">
                                    <h5>Total Pembelian Product</h5>
                                    <p>{{ formatRupiah(subtotal) }}</p>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="card biaya p-3">
                                    <h5>Biaya Pengiriman</h5>
                                    <p>{{ formatRupiah(form.shipping_cost || 0) }}</p>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="card pembelian p-3">
                                    <h5>Total Pembelian</h5>
                                    <p>{{ formatRupiah(grandTotal) }}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="save-back d-flex justify-content-end gap-2">
                        <RouterLink :to="{ name: 'purchase-order' }" class="btn btn-warning"><i
                                class="fas fa-arrow-left"></i> Kembali</RouterLink>
                        <button type="submit" class="btn btn-primary" :disabled="loading"><i class="fas fa-save"></i> {{
                            loading ? 'Menyimpan...' : 'Simpan' }}</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>

<style scoped>
.card p {
    font-size: 1.3rem;
    font-weight: 700;
}

.pembelian {
    background: #7BCCB5;
    color: #008000;
}

.pembelian h5 {
    font-weight: 800;
}

.biaya {
    background: #AF9B60;
}

.biaya h5 {
    font-weight: 800;
}

.total {
    background: #5865F2;
}

.total h5 {
    color: #fff;
    font-weight: 800;
}

.total p {
    color: #fff;
}
</style>