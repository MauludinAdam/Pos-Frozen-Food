<script setup>
import { deleteGoodReceipt, getGoodReceipt } from '@/services/PenerimaanBarangApi';
import { getPurchaseOrder } from '@/services/PurchaseOrderApi';
import Swal from 'sweetalert2';
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const loading = ref(false);
const errors = ref({});
const message = ref("");

const search = ref('');

const goodReceipts = ref([]);

const purchaseOrders = ref([]);

const user = ref(null);

// Pagination
const currentPage = ref(1);
const perPage = ref(10);
const lastPage = ref(1);
const totalData = ref(0);

const fetchPurchaseOrder = async () => {
    try {
        const response = await getPurchaseOrder();

        console.log(response.data.data);

        purchaseOrders.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}

const getData = async () => {
    loading.value = true;
    errors.value = {};
    message.value = "";

    try {
        const response = await getGoodReceipt({
            page: currentPage.value,
            row_per_page: perPage.value,
            search: search.value || null,
        });

        console.log(response.data);

        goodReceipts.value = response.data.data.data;

        currentPage.value = response.data.data.meta.current_page;
        lastPage.value = response.data.data.meta.last_page;
        totalData.value = response.data.data.meta.total;

    } catch (error) {
        console.log(error)
    } finally {
        loading.value = false;
    }
}

const changePage = () => {
    if (page < 1 || page > lastPage.value) {
        return;
    }

    currentPage.value = page;

    getData();
}

let timeout = null;
const debounceSearch = () => {
    clearTimeout(timeout)

    timeout = setTimeout(() => {
        currentPage.value = 1;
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
    currentPage.value = 1;
    getData();
})

const deleteData = async (id) => {
    const result = await Swal.fire({
        title: "Apakah Anda Yakin ?",
        text: "Data yang sudah dihapus tidak dapat dikembalikan.",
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
        await deleteGoodReceipt(id);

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
            title: "Oooopss...",
            text: "Gagal menghapus data.",
        });

        console(error);
    }
}

onMounted(() => {
    getData();
    fetchPurchaseOrder()
})

</script>

<template>
    <div class="container-fluid">
        <div class="card">
            <div class="card-header p-3 d-flex align-items-center justify-content-between">
                <div class="card-title">
                    <h4>Data Penerimaan Barang</h4>
                </div>
                <div class="card-tools">
                    <RouterLink :to="{ name: 'create-penerimaan-barang' }" class="btn btn-primary"><i
                            class="fas fa-plus"></i> Tambah Penerimaah Barang</RouterLink>
                </div>
            </div>
            <div class="card-body">
                <div class="d-flex align-items-center justify-content-between">
                    <div class="perPage d-flex gap-2 justify-content-center align-items-center">
                        <label for="">Show:</label>
                        <select v-model="perPage" class="form-select">
                            <option :value="10">10</option>
                            <option :value="25">25</option>
                            <option :value="50">50</option>
                            <option :value="100">100</option>
                        </select>
                    </div>
                    <div class="searching d-flex gap-2 justify-content-center algin-items-center">
                        <label class="mt-2  ">Cari:</label>
                        <input type="text" v-model="search" class="form-control" placeholder="Cari....">
                    </div>
                </div>
                <div class="table-scroll">
                    <table class="table table-bordered table-striped">
                        <thead>
                            <tr>
                                <th width="5%">No</th>
                                <th>No. Penerimaan B</th>
                                <th>No. PO</th>
                                <th>Penerima Barang</th>
                                <th>Suppliers</th>
                                <th>Tanggal</th>
                                <th class="text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="loading">
                                <td colspan="7" class="text-center py-5">
                                    <p class="spinner-border text-primary"></p>
                                    <p class="text-muted">Sedang Memuat....</p>
                                </td>
                            </tr>
                            <tr v-else-if="goodReceipts.length > 0" v-for="(item, index) in goodReceipts"
                                :key="item.id">
                                <td>{{ (currentPage - 1) * perPage + index + 1 }}</td>
                                <td>{{ item.code }}</td>
                                <td>{{ item.purchaseOrder?.code }}</td>
                                <td>{{ item.user?.name }}</td>
                                <td>{{ item.purchaseOrder?.supplier?.name }}</td>
                                <td>{{ item.date }}</td>
                                <td class="text-center">
                                    <RouterLink :to="{ name: 'detail-penerimaan-barang', params: { id: item.id } }"
                                        class="btn btn-info btn-sm mx-1"><i class="fas fa-eye"></i></RouterLink>
                                    <button @click="deleteData(id)" class="btn btn-danger btn-sm"><i
                                            class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                            <tr v-else>
                                <td colspan="7" class="text-center py-5">
                                    <p class="text-muted fs-1"><i class="fas fa-folder-closed"></i></p>
                                    <p class="text-muted fs-5">{{ isSearching ? 'Data tidak ditemukan' :
                                        'Data masih kosong.!'
                                        }}</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="d-flex align-items-center justify-content-between">
                    <div class="page">
                        <span>Halaman {{ currentPage }} dari {{ lastPage }}</span>
                    </div>
                    <div class="pagination">
                        <nav aria-label="nav">
                            <ul class="pagination">
                                <li class="page-item" :class="{ disabled: currentPage === 1 }">
                                    <button class="page-link" @click="changePage(currentPage - 1)">Previous</button>
                                </li>

                                <li class="page-item" v-for="page in lastPage" :key="page"
                                    :class="{ active: currentPage === page }">
                                    <button class="page-link" @click="changePage(page)">{{ page
                                    }}</button>
                                </li>
                                <li class="page-item" :class="{ disabled: currentPage === lastPage }">
                                    <button class="page-link" @click="changePage(currentPage + 1)">Next</button>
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