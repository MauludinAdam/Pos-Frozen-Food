<script setup>
import { getGoodReceipt } from '@/services/PenerimaanBarangApi';
import { getProducts } from '@/services/ProductApi';
import { getSuppliers } from '@/services/SupplierApi';
import { getSupplierReturn, updateSupplierReturn } from '@/services/SupplierReturnApi';
import { getMe } from '@/services/userApi';
import { toast } from '@/utils/Swal';
import Swal from 'sweetalert2';
import { ref, onMounted, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const errors = ref({});
const message = ref('');

const porducts = ref([]);
const suppliers = ref([]);
const goodReceipts = ref([]);
const user = ref(null);

const form = ref({
    code: '',
    good_receipt_id: '',
    user: '',
    return_date: '',
    supplier_id: '',
    total_quantity: '',
    total: '',
    status: '',
    notes: '',
    items: [],
});

const fetchProduct = async () => {
    try {
        const response = await getProducts();

        console.log(response.data.data);

        porducts.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const fetchSupplier = async () => {
    try {
        const response = await getSuppliers();

        console.log(response.data.data);

        suppliers.value = response.data.data.data;
    } catch (error) {
        console.log(error)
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

const fetchUser = async () => {
    try {
        const response = await getMe();

        console.log(response.data.data);

        user.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const selectedGoodReceipt = computed(() => {
    return goodReceipts.value.find(
        item => String(item.id) === String(form.value.good_receipt_id)
    ) || null;
});

const selectedSupplier = computed(() => {
    return selectedGoodReceipt.value?.purchaseOrder?.supplier || suppliers.value.find(
        item => String(item.id) === String(form.value.supplier_id)
    ) || null;
});

// const selectedGoodReceiptItems = computed(() => {
//     return selectedGoodReceipt.value?.items || [];
// });

const getData = async () => {
    loading.value = true;
    errors.value = {};
    message.value = '';

    try {
        const response = await getSupplierReturn(route.params.id);

        const data = response.data.data;

        form.value = {
            code: data.code,
            good_receipt_id: data.goodReceipt?.id ?? '',
            return_date: data.return_date,
            supplier_id: data.supplier?.id ?? '',
            user: data.user ?? '-',
            total_quantity: data.total_quantity,
            total: data.total,
            status: data.status,
            notes: data.notes,

            items: (data.items || []).map(item => ({
                id: item.id,
                good_receipt_item_id: item.good_receipt_item_id,
                product_id: item.product?.id ?? null,
                product_name: item.product?.name ?? '',
                quantity: Number(item.quantity || 0),
                unit_price: Number(item.unit_price || 0),
                subtotal: Number(item.quantity || 0) * Number(item.unit_price || 0),
                reason: item.reason ?? '',
            })),

        }


    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
}

const totalBarang = computed(() => {
    return form.value.items.reduce((total, item) => {
        return total + Number(item.quantity || 0)
    }, 0);
});

const subtotal = computed(() => {
    return form.value.items.reduce((total, item) => {
        return total + (Number(item.quantity || 0) * Number(item.unit_price || 0));
    }, 0);
});

// Update Data Supplier Return
const updateData = async () => {
    errors.value = {};
    message.value = '';

    if (!form.value.good_receipt_id) {
        errors.value.good_receipt_id = ["Kode penerimaa barang harus diisi"]
    }

    if (!form.value.return_date) {
        errors.value.return_date = ["Tanggal pengembalian barang harus diisi"]
    }

    if (!form.value.items.length) {
        errors.value.items = ["Minimal harus satu produk yang dikembalikan"]
    }

    form.value.items.forEach((item, index) => {
        if (!item.good_receipt_item_id) {
            errors.value[`items.${index}.good_receipt_item_id`] = ["Barang harus dipilih"];
        }

        if (!item.quantity || Number(item.quantity) <= 0) {
            errors.value[`items.${index}.quantity`] = ["Jumblah pengembalian produk minimal 1"];
        }

    });

    const emptyReason = form.value.items.find(
        item => !item.reason?.trim()
    );

    if (emptyReason) {
        Swal.fire({
            icon: 'warning',
            title: 'Oooopss...',
            text: `Silahkan isi alasan pengembalian product ${emptyReason.product_name}.`,
            confirmButtonText: 'Mengerti!',
        });

        loading.value = false;
        return;
    }

    if (Object.keys(errors.value).length > 0) {
        return;
    }

    loading.value = true;

    try {
        const payload = {
            code: form.value.code,
            good_receipt_id: form.value.good_receipt_id,
            supplier_id: form.value.supplier_id,
            return_date: form.value.return_date,
            status: form.value.status,
            total_quantity: totalBarang.value,
            total: subtotal.value,
            notes: form.value.notes,

            items: form.value.items.map(item => ({
                id: item.id ?? null,
                good_receipt_item_id: item.good_receipt_item_id,
                product_id: item.product_id,
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price || 0),
                subtotal: Number(item.quantity || 0) * Number(item.unit_price || 0),
                reason: item.reason,
            })),
        };

        await updateSupplierReturn(route.params.id, payload);

        toast("success", "Data pengembalian product berhasil diupdate");

        router.push({
            name: 'supplier-return',
        });
    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
}

const removeProduct = (index) => {
    if (form.value.items.length > 1) {
        form.value.items.splice(index, 1);
    }
}

onMounted(() => {
    getData();
    fetchGoodReceipt();
    fetchProduct();
    fetchSupplier();
    fetchUser();
})

</script>

<template>
    <div class="container-fluid" style="margin-bottom: 8rem;">
        <div class="card">
            <div class="card-header p-3">
                <div class="card-title">
                    <h4>Edit Pengembalian Data</h4>
                    <small class="text-muted">Edit pengajuan pengembalian barang kepada supplier</small>
                </div>
            </div>
            <div class="card-body">
                <form @submit.prevent="updateData">
                    <div class="card p-3">
                        <h4 class="mb-4"><i class="fas fa-info-circle" style="color: green;"></i> Informasi Pengembalian
                        </h4>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Kode Penerimaan Barang</label>
                                    <select class="form-control" v-model="form.good_receipt_id"
                                        :class="{ 'is-invalid': errors.good_receipt_id }">
                                        <option value="" disabled>---- Pilih ----</option>
                                        <option v-for="goodReceipt in goodReceipts" :value="goodReceipt.id"
                                            :key="goodReceipt.id">{{ goodReceipt.code }}</option>
                                    </select>
                                    <small class="text-danger" v-if="errors.good_receipt_id">{{
                                        errors.good_receipt_id[0] }}</small>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Status</label>
                                    <select v-model="form.status" class="form-control">
                                        <option value="draft">Draft</option>
                                        <option value="completed">Selesai</option>
                                        <option value="cancelled">Batal</option>
                                    </select>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Kode Return</label>
                                    <input type="text" v-model="form.code" class="form-control" disabled>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Supplier</label>
                                    <input type="text" class="form-control" :value="selectedSupplier?.name || ''"
                                        disabled>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Tanggal Return</label>
                                    <input type="date" v-model="form.return_date" class="form-control"
                                        :class="{ 'is-invalid': errors.return_date }">
                                    <small class="text-danger" v-if="errors.return_date">{{ errors.return_date
                                        }}</small>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Penerima Barang</label>
                                    <input type="text" class="form-control" :value="form.user?.name || '-'" disabled>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="card p-3">
                        <h4><i class="fas fa-cube" style="color: green;"></i> Detail Barang yang Diterima</h4>
                        <small class="text-muted">Pilih penerimaan barang untuk menampilkan daftar barang yang dapat
                            direturn</small>
                        <div class="table-scroll mt-3">
                            <table class="table table-bordered">
                                <thead style="background: #F1F5F9;">
                                    <tr>
                                        <th width="5%">No</th>
                                        <th>Prodcut</th>
                                        <th class="text-center">Qty</th>
                                        <th class="text-end">Harga Satuan</th>
                                        <th>Jumlah Pengembalian</th>
                                        <th>Alasan</th>
                                        <th class="text-center">#</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr v-for="(item, index) in form.items" :key="item.good_receipt_item_id">
                                        <td class="text-center">{{ index + 1 }}</td>
                                        <td>{{ item.product_name || '-' }}</td>
                                        <td class="text-center">{{ item.quantity }}</td>
                                        <td class="text-end">Rp.{{ Number(item.unit_price).toLocaleString('id-ID') }}
                                        </td>
                                        <td>
                                            <span>
                                                <input type="number" v-model="form.items[index].quantity"
                                                    class="form-control text-center">
                                            </span>
                                        </td>
                                        <td>
                                            <span>
                                                <input type="text" v-model="form.items[index].reason"
                                                    class="form-control">
                                            </span>
                                        </td>
                                        <td width="8%">
                                            <button type="button" @click="removeProduct(index)"
                                                class="btn btn-outline-danger" :disabled="form.items.length <= 1"><i
                                                    class="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div class="add-product text-end">
                            <button type="button" class="btn btn-outline-success"><i class="fas fa-plus"></i> Tambah
                                Product</button>
                        </div>
                    </div>
                    <div class="row">
                        <div class="col-md-6">
                            <div class="card p-3" style="background: #ECFDF5;">
                                <h4 class="mb-4"><i class="fas fa-building" style="color: green;"></i> Ringkasan
                                    Pengembalian</h4>
                                <div class="d-flex align-items-center justify-content-between">
                                    <h5 class="fw-bold" style="color: green;">Total Produk</h5>
                                    <h5 class="fw-bold" style="color: green;">{{ totalBarang }} Produk</h5>
                                </div>
                                <hr>
                                <div class="d-flex align-items-center justify-content-between">
                                    <h5 class="fw-bold" style="color: green;">Total Nilai Return</h5>
                                    <h5 class="fw-bold" style="color: green;">Rp.{{
                                        Number(subtotal).toLocaleString('id-ID') }}</h5>
                                </div>
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="card p-3" style="background: #ECFDF5;">
                                <label class="mb-2">Catatan</label>
                                <textarea rows="4" v-model="form.notes" class="form-control"></textarea>
                            </div>
                        </div>
                    </div>
                    <div class="d-flex gap-2">
                        <RouterLink :to="{ name: 'supplier-return' }" class="btn btn-info"><i
                                class="fas fa-arrow-left"></i> Kembali</RouterLink>
                        <button type="submit" class="btn btn-primary" :disabled="loading"><i class="fas fa-save"></i> {{
                            loading ?
                                'Sedang proses' : 'Update' }}</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>