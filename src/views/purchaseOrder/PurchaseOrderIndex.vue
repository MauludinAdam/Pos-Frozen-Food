<script setup>
import { deletePurchaseOrder, getPurchaseOrder } from '@/services/PurchaseOrderApi';
import { getSupplierOptions } from '@/services/SupplierApi';
import Swal from 'sweetalert2';
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const loading = ref(false);
const errors = ref({});
const message = ref("");

const purchaseOrders = ref([]);
const suppliers = ref([]);

const search = ref('');


// Mengambil data supplier
const fetchSupplier = async () => {
    try {
        const response = await getSupplierOptions();

        console.log(response.data.data);

        suppliers.value = response.data.data.data;
    } catch (error) {
        console, log(error);
    }
}

// Pagination
const currantePage = ref(1);
const perPage = ref(10);
const lastPage = ref(1);
const totalData = ref(0);

// ambil data dari database
const getData = async () => {
    loading.value = true;
    errors.value = {};
    message.value = "";

    try {
        const response = await getPurchaseOrder({
            page: currantePage.value,
            row_per_page: perPage.value,
            search: search.value || null,
        });

        console.log(response.data.data);

        purchaseOrders.value = response.data.data.data;

        currantePage.value = response.data.data.meta.current_page;
        lastPage.value = response.data.data.meta.last_page;
        totalData.value = response.data.data.meta.total

    } catch (error) {
        console.log(error);
    } finally {
        loading.value = false;
    }
}

const changePage = (page) => {
    if (page < 1 || page > lastPage.value) {
        return;
    }

    currantePage.value = page;
    getData();
}

let timeout = null;
const debounceSearch = () => {
    clearTimeout(timeout);

    timeout = setTimeout(() => {
        currantePage.value = 1;
        getData();
    }, 500);
}

const isSearching = computed(() => {
    return search.value.trim() !== "";
});

watch(search, () => {
    debounceSearch();
})

watch(perPage, () => {
    currantePage.value = 1;
    getData();
});

const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0
    }).format(value || 0);
}


const deleteData = async (id) => {
    const result = await Swal.fire({
        title: "Apakah Anda Yakin ?",
        text: "Data yang sudah di hapus tidak dapat dikembalikan.!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Ya, Hapus",
        cancelButtonText: "Batal",
    });

    if (!result.isConfirmed)
        return;

    try {
        await deletePurchaseOrder(id);

        Swal.fire({
            toast: true,
            position: "top-end",
            icon: "success",
            title: "Data berhasil dihapus",
            showConfirmButton: false,
            timer: 3000,
        });

        getData();
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Oooopsss...",
            text: "Gagal menghapus data.",
        });

        console.log(error);
    }
}

onMounted(() => {
    getData();
    fetchSupplier();
})

</script>

<template>
    <div class="container-fluid">
        <div class="card">
            <div class="card-header d-flex align-items-center justify-content-between p-3">
                <div class="card-title">
                    <h4>Data Purchase Order</h4>
                </div>
                <div class="add-purchase-order">
                    <RouterLink :to="{ name: 'create-purchase-order' }" class="btn btn-primary"><i
                            class="fas fa-plus"></i> Tambah Purchase Order</RouterLink>
                </div>
            </div>
            <div class="card-body">
                <div class="d-flex align-items-center justify-content-between mb-3">
                    <div class="perPage d-flex gap-2 align-items-center">
                        <label for="">Show:</label>
                        <select class="form-select" v-model="perPage">
                            <option :value="10">10</option>
                            <option :value="25">25</option>
                            <option :value="50">50</option>
                            <option :value="100">100</option>
                        </select>
                    </div>
                    <div class="searching d-flex gap-2 align-items-center">
                        <label for="">Cari</label>
                        <input type="text" v-model="search" class="form-control" placeholder="Cari disini...">
                    </div>
                </div>
                <div class="table-scroll">
                    <table class="table table-bordered table-striped">
                        <thead>
                            <tr>
                                <th width="5%">No</th>
                                <th>No. PO</th>
                                <th>Supplier</th>
                                <th>Pembuat PO</th>
                                <th>Tanggal Order</th>
                                <th>Tanggal Pengiriman</th>
                                <th>Status</th>
                                <th>Biaya Pengiriman</th>
                                <th>Subtotal</th>
                                <th>Total</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="loading">
                                <td colspan="11" class="text-center py-5">
                                    <p class="spinner-border text-primary"></p>
                                    <p class="text-muted">Sedang Memuat....</p>
                                </td>
                            </tr>
                            <tr v-else-if="purchaseOrders.length > 0" v-for="(item, index) in purchaseOrders"
                                :key="item.id">
                                <td>{{ (currantePage - 1) * perPage + index + 1 }}</td>
                                <td>{{ item.code }}</td>
                                <td>{{ item.supplier?.name }}</td>
                                <td>{{ item.user?.name }}</td>
                                <td>{{ item.order_date }}</td>
                                <td>{{ item.expected_date }}</td>
                                <td>{{ item.status }}</td>
                                <td class="text-center">{{ formatRupiah(item.shipping_cost) }}</td>
                                <td class="text-center">{{ formatRupiah(item.subtotal) }}</td>
                                <td class="text-center">{{ formatRupiah(item.total) }}</td>
                                <td>
                                    <RouterLink :to="{ name: 'edit-purchase-order', params: { id: item.id } }"
                                        class="btn btn-warning btn-sm mx-1"><i class="fas fa-pen-square"></i>
                                    </RouterLink>
                                    <button @click="deleteData(item.id)" class="btn btn-danger btn-sm"><i
                                            class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                            <tr v-else class="text-center py-5">
                                <td colspan="11" class="text-center">
                                    <p class="text-muted fs-1"><i class="fas fa-folder-closed"></i></p>
                                    <p class="text-muted fs-4">{{ isSearching ? 'Data tidak ditemukan' :
                                        'Data masih kosong.!'
                                        }}</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="d-flex align-items-center justify-content-between mt-3">
                    <div class="page">
                        <span>Halaman {{ currantePage }} dari {{ lastPage }}</span>
                    </div>
                    <div class="pagination">
                        <nav aria-label="...">
                            <ul class="pagination">
                                <li class="page-item" :class="{ disabled: currantePage === 1 }">
                                    <button class="page-link" @click="changePage(currantePage - 1)">Previous</button>
                                </li>
                                <li class="page-item" v-for="page in lastPage" :key="page"
                                    :class="{ active: currantePage === page }">
                                    <button class="page-link" @click="changePage(page)">{{ page
                                        }}</button>
                                </li>
                                <li class="page-item" :class="{ disabled: currantePage === lastPage }">
                                    <button class="page-link" @click="changePage(currantePage + 1)">Next</button>
                                </li>
                            </ul>
                        </nav>
                    </div>
                </div>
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