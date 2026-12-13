<script setup>
import { getGoodReceipt } from '@/services/PenerimaanBarangApi';
import { getProducts } from '@/services/ProductApi';
import { createSupplierReturn } from '@/services/SupplierReturnApi';
import { getNumberSupplierReturn } from '@/services/SupplierReturnApi';
import { getSupplierOptions, getSuppliers } from '@/services/SupplierApi'
import { getMe } from '@/services/userApi';
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import Swal from 'sweetalert2';
import { toast } from '@/utils/Swal';

const route = useRoute();
const router = useRouter();

const loading = ref(false);
const errors = ref({});
const message = ref('');

const products = ref([]);
const goodReceipts = ref([]);
const goodReceiptItems = ref([]);
const suppliers = ref([]);
const supplierReturns = ref([]);

const user = ref(null);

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

const fetchGoodReceipt = async () => {
    try {
        const response = await getGoodReceipt();

        console.log(response.data.data);

        goodReceipts.value = response.data.data.data;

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
        console.log(error);
    }
}


const supplierReturnNumber = async () => {
    try {
        const response = await getNumberSupplierReturn();

        console.log(response.data.data);

        form.value.code = response.data.data.code;
    } catch (error) {
        console.log(error);
    }
}

const form = ref({
    code: '',
    good_receipt_id: '',
    return_date: new Date().toISOString().slice(0, 10),
    supplier_id: '',
    total_quantity: '',
    total: '',
    status: '',
    notes: '',
    items: []
});

const selectedGoodReceipt = computed(() => {
    return goodReceipts.value.find(
        item => item.id == form.value.good_receipt_id
    ) || null;
});

const selectedSupplier = computed(() => {
    return selectedGoodReceipt.value?.purchaseOrder?.supplier || null;

});

const selectedGoodReceiptItems = computed(() => {
    return selectedGoodReceipt.value?.items || [];
});

const loadItems = () => {
    const items = selectedGoodReceipt.value?.items || [];

    form.value.items = items.map(item => ({
        good_receipt_item_id: item.id,
        product_id: item.purchaseOrderItem?.product?.id ?? null,
        product_name: item.purchaseOrderItem?.product?.name ?? '',
        quantity: 1,
        unit_price: Number(item.unit_price || 0),
        subtotal: Number(item.quantity || 0) * Number(item.unit_price || 0),
        reason: item.reason,
    }));
}

watch(
    () => form.value.good_receipt_id,
    () => {
        loadItems();
    }
);

const saveData = async () => {
    errors.value = {};
    message.value = "";

    if (!form.value.return_date) {
        errors.value.return_date = ["Tanggal harus diisi"];
    }

    if (!form.value.good_receipt_id) {
        errors.value.good_receipt_id = ["pengembalian barang harus diisi"];
    }

    if (!form.value.items.length) {
        errors.value.items = ["Minimal harus ada satu barang yang dikembalikan"]
    }

    form.value.items.forEach((item, index) => {
        if (!item.good_receipt_item_id) {
            errors.value[`items.${index}.good_receipt_item_id`] = ["Barang harus dipilih"];
        }

        if (!item.quantity || Number(item.quantity) <= 0) {
            errors.value[`items.${index}.quantity`] = ["Jumlah pengembalian barang minimal 1"
            ];
        }

        const emptyReason = form.value.items.find(
            item => !item.reason?.trim()
        );

        if (emptyReason) {
            Swal.fire({
                icon: 'warning',
                title: 'Ooooppss...',
                text: `Silahkan isi alasan pengembalian product ${emptyReason.product_name}.`,
                confirmButtonText: 'Mengerti.!',
            });

            return;
        }
    });

    if (Object.keys(errors.value).length > 0) {
        return;
    }

    loading.value = true;

    try {
        const payload = {
            code: form.value.code,
            good_receipt_id: form.value.good_receipt_id,
            return_date: form.value.return_date,
            status: 'draft',
            total_quantity: totalBarang.value,
            total: subtotal.value,
            notes: form.value.notes,

            items: form.value.items.map(item => ({
                good_receipt_item_id: item.good_receipt_item_id,
                product_id: item.product_id,
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price || 0),
                subtotal: Number(item.quantity || 0) * Number(item.unit_price || 0),
                reason: item.reason,
            })),
        };

        console.log(payload);

        await createSupplierReturn(payload);

        toast("success", "Data pengembalian barang berhasil dibuat");

        router.push({
            name: 'supplier-return',
        });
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
})

const subtotal = computed(() => {
    return form.value.items.reduce((total, item) => {
        return total + (Number(item.quantity || 0) * Number(item.unit_price || 0));
    }, 0);
});

// Forma Rupiah
const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value || 0);
}

const addProduct = () => {
    form.value.items.push({
        good_receipt_item_id: '',
        product_id: '',
        quantity: '',
        unit_price: '',
        subtotal: '',
        reason: '',
    })
}

const removeProduct = (index) => {
    if (form.value.items.length > 1) {
        form.value.items.splice(index, 1);
    }
}

onMounted(() => {
    fetchGoodReceipt();
    fetchProduct();
    fetchUser();
    supplierReturnNumber();
    fetchSupplier();
})

</script>

<template>
    <div class="container-fluid" style="margin-bottom: 8rem;">
        <div class="card">
            <div class="card-header p-3">
                <div class="card-title">
                    <h4>Tambah Pengembalian Barang</h4>
                    <small>Buat pengajuan pengembalian barang kepada supplier</small>
                </div>
            </div>
            <div class="card-body">
                <form @submit.prevent="saveData">
                    <div class="card p-3">
                        <h4 class="mb-4"><i class="fas fa-circle-exclamation" style="color: #016630;"></i> Informasi
                            Pengembalian
                        </h4>
                        <div class="row">
                            <div class="form-group">
                                <label class="mb-2">Kode Penerimaan Barang</label>
                                <select v-model="form.good_receipt_id" class="form-control"
                                    :class="{ 'is-invalid': errors.good_receipt_id }">
                                    <option value="">--- Pilih Penerimaan Barang ---</option>
                                    <option v-for="goodReceipt in goodReceipts" :key="goodReceipt.id"
                                        :value="goodReceipt.id">{{ goodReceipt.code }}</option>
                                </select>
                                <small class="text-danger" v-if="errors.good_receipt_id">{{
                                    errors.good_receipt_id[0]
                                }}</small>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="mb-2">Kode Return</label>
                                    <input type="text" v-model="form.code" class="form-control" disabled>
                                </div>
                            </div>
                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="mb-2">Supplier</label>
                                    <input type="text" class="form-control" :value="selectedSupplier?.name || ''"
                                        disabled>
                                </div>
                            </div>

                            <div class="col-md-4">
                                <div class="form-group">
                                    <label class="mb-2">Tanggal Return</label>
                                    <input type="date" v-model="form.return_date" class="form-control">
                                </div>
                            </div>
                        </div>
                        <div class="card p-3">
                            <h4><i class="fas fa-cube" style="color: #016630;"></i> Detail Barang yang Diterima</h4>
                            <small class="p-3" style="background: #CAD5E2; border-radius: .5rem;"><i
                                    class="fas fa-circle-exclamation" style="color: #016630;"></i> Pilih
                                Penerimaan Barang untuk menampilkan daftar barang yang dapat diatur.</small>

                            <div class="table-scroll mt-3">
                                <table class="table table-bordered">
                                    <thead style="background-color: #E2E8F0;">
                                        <tr>
                                            <th>No</th>
                                            <th>Product</th>
                                            <th class="text-center">Qty Diterima</th>
                                            <th class="text-center">Harga Satuan</th>
                                            <th class="text-center">Jumlah Pengembalian</th>
                                            <th>Alasan Pengembalian</th>
                                            <th class="text-center">#</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        <tr v-for="(item, index) in form.items" :key="item.good_receipt_item_id">
                                            <td>{{ index + 1 }}</td>
                                            <td>{{ item.product_name }}</td>
                                            <td class="text-center">{{ item.quantity }}</td>
                                            <td class="text-center">{{
                                                Number(item.unit_price).toLocaleString('id-ID')
                                            }}
                                            </td>
                                            <td>
                                                <span>
                                                    <input type="number" v-model="form.items[index].quantity"
                                                        class="form-control text-center" min="1">
                                                </span>
                                            </td>
                                            <td>
                                                <span>
                                                    <input type="text" v-model="form.items[index].reason"
                                                        :class="{ 'is-invalid': errors.reason }" class="form-control"
                                                        placeholder="Alasan Pengembalian">
                                                    <small class="text-danger" v-if="errors.reason">{{
                                                        errors.reason[0]
                                                    }}</small>
                                                </span>
                                            </td>
                                            <td width="8%">
                                                <button @click="removeProduct(index)" class="btn btn-outline-danger"
                                                    :disabled="form.items.length <= 1"><i
                                                        class="fas fa-trash"></i></button>
                                            </td>
                                        </tr>
                                        <tr v-if="!selectedGoodReceiptItems.length">
                                            <td colspan="7" class="text-center">
                                                <p>Pilih penerimaan barang terlebih dahulu</p>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <div class="add-product text-end">
                                <button type="button" @click="addProduct" class="btn btn-outline-success"
                                    style="width: 18%;"><i class="fas fa-plus"></i>
                                    Tambah
                                    Product</button>
                            </div>
                        </div>
                        <div class="row d-flex">
                            <div class="col-md-6">
                                <div class="card p-4" style="width: 34rem; background: #D0FAE5;">
                                    <h5 class="mb-4"><i class="fas fa-calculator" style="color: #016630;"></i> Ringkasan
                                        Pengembalian</h5>
                                    <div class="d-flex justify-content-between">
                                        <span class="fw-bold">Total Barang</span>
                                        <h4 class="fw-bold" style="color: #016630;">{{ totalBarang }}</h4>
                                    </div>
                                    <hr>
                                    <div class="d-flex justify-content-between">
                                        <span class="fw-bold">Total Nilai Return</span>
                                        <h4 class="fw-bold" style="color: #016630;">{{ formatRupiah(subtotal) }}</h4>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="card p-4" style="width: 34rem; background: #D0FAE5;">
                                    <label class="fw-bold">Catatan</label>
                                    <textarea rows="4" v-model="form.notes" class="form-control"
                                        :class="{ 'is-invalid': errors.notes }"
                                        placeholder="Masukkan Catatan"></textarea>
                                    <small class="text-danger" v-if="errors.notes">{{ errors.notes[0] }}</small>
                                </div>
                            </div>
                        </div>
                        <div class="save d-flex gap-2">
                            <RouterLink :to="{ name: 'supplier-return' }" class="btn btn-info"><i
                                    class="fas fa-arrow-left"></i>
                                Kembali</RouterLink>
                            <button type="button" @click="saveData" class="btn btn-primary" :disabled="loading"><i
                                    class="fas fa-save"></i> {{ loading ? 'Menyimpan' : 'Simpan' }}</button>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    </div>

</template>