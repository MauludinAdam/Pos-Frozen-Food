<script setup>
import { getProducts } from '@/services/ProductApi';
import { getSupplierOptions } from '@/services/SupplierApi';
import { deleteSupplierReturn, getNumberSupplierReturn, getSupplierReturns } from '@/services/SupplierReturnApi';
import Swal from 'sweetalert2';
import { ref, onMounted, computed, watch } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();

const loading = ref(false);
const errors = ref({});
const message = ref("");

const suppliers = ref([]);
const user = ref(null);
const products = ref([]);

const supplierReturns = ref([]);

const search = ref('');

// pagination
const currentPage = ref(1);
const perPage = ref(10);
const lastPage = ref(1);
const totalData = ref(0);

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
        const response = await getProducts()

        console.log(response.data.data);

        products.value = response.data.data.data;
    } catch (error) {
        console.log(error);
    }
}


const getData = async () => {
    loading.value = true;
    errors.value = {};
    message.value = "";

    try {
        const response = await getSupplierReturns({
            page: currentPage.value,
            row_per_page: perPage.value,
            search: search.value || null,
        });

        console.log(response.data.data);

        supplierReturns.value = response.data.data.data;

        currentPage.value = response.data.data.meta.current_page;
        lastPage.value = response.data.data.meta.last_page;
        totalData.value = response.data.data.meta.total;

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

    currentPage.value = page;

    getData();
}

let timeout = null;
const debounceSearch = () => {
    clearTimeout(timeout);

    timeout = setTimeout(() => {
        currentPage.value = 1;
        getData();
    }, 500);
}

const isSearching = () => {
    return search.value.trim() !== "";
}

watch(search, () => {
    debounceSearch();
})

watch(perPage, () => {
    currentPage.value = 1;
    getData();
});

const formatRupiah = (value) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
    }).format(value || 0);
}


const deleteData = async (id) => {
    const result = await Swal.fire({
        title: "Apakah Anda Yakin ?",
        text: "Data yang sudah dihapus tidak dapat dikembalikan!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#d33",
        cancelButtonColor: "#6c757d",
        confirmButtonText: "Ya, Batal",
        cancelButtonText: "Batal",
    });

    if (!result.isConfirmed)
        return;

    try {
        await deleteSupplierReturn(id);

        Swal.fire({
            toast: true,
            position: "top-end",
            icon: "success",
            title: "Data berhasil dihapus",
            showConfirmButton: false,
            timer: 3000
        });

        getData();
    } catch (error) {
        Swal.fire({
            icon: "error",
            title: "Ooooopss...",
            text: "Gagal menghapus data.",
        });

        console.log(error);
    }
}

onMounted(() => {
    getData();
    fetchSupplier();
    fetchProduct();
});

</script>

<template>
    <div class="conatiner-fluid">
        <div class="card">
            <div class="card-header p-3 d-flex justify-content-between">
                <div class="card-title">
                    <h4>Data Pengembalian Barang</h4>
                </div>
                <div class="card-tools">
                    <RouterLink :to="{ name: 'create-supplier-return' }" class="btn text-white"
                        style="background: #016630;"><i class="fas fa-plus"></i> Tambah Data</RouterLink>
                </div>
            </div>
            <div class="card-body">
                <div class="d-flex justify-content-between mb-2">
                    <div class="perpage d-flex align-items-center gap-2">
                        <label for="">Show:</label>
                        <select class="form-select" v-model="perPage">
                            <option :value="10">10</option>
                            <option :value="25">25</option>
                            <option :value="50">50</option>
                            <option :value="100">100</option>
                        </select>
                    </div>
                    <div class="searching d-flex align-items-center gap-2">
                        <label for="">Cari:</label>
                        <input type="text" v-model="search" class="form-control" placeholder="Cari Disini....">
                    </div>
                </div>
                <div class="table-scroll">
                    <table class="table table-bordered table-striped">
                        <thead>
                            <tr>
                                <th width="5%">No</th>
                                <th>Kode return</th>
                                <th>Tanggal</th>
                                <th>Supplier</th>
                                <th class="text-center">Qty</th>
                                <th class="text-end">Total</th>
                                <th class="text-center">Status</th>
                                <th class="text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-if="loading">
                                <td colspan="8" class="text-center py-5">
                                    <p class="spinner-border text-primary"></p>
                                    <p class="text-muted">Sedang Memuat....</p>
                                </td>
                            </tr>
                            <tr v-else-if="supplierReturns.length > 0" v-for="(item, index) in supplierReturns"
                                :key="item.id">
                                <td class="text-center">{{ (currentPage - 1) * perPage + index + 1 }}</td>
                                <td>{{ item.code }}</td>
                                <td>{{ item.return_date }}</td>
                                <td>{{ item.supplier?.name }}</td>
                                <td class="text-center">{{ item.total_quantity }}</td>
                                <td class="text-end">{{ formatRupiah(item.total) }}</td>
                                <td class="text-center">
                                    <span class="badge" :class="{
                                        'bg-warning': item.status === 'draft',
                                        'bg-success': item.status === 'completed',
                                        'bg-danger': item.status === 'cancelled'
                                    }">
                                        {{ item.status === 'draft' ? 'Draft' :
                                            item.status === 'completed' ? 'Selesai' :
                                                item.status === 'cancelled' ? 'Batal' : '-'
                                        }}</span>
                                </td>
                                <td class="text-center">
                                    <RouterLink :to="{ name: 'detail-supplier-return', params: { id: item.id } }"
                                        class="btn btn-info btn-sm"><i class="fas fa-eye"></i></RouterLink>
                                    <RouterLink :to="{ name: 'edit-supplier-return', params: { id: item.id } }"
                                        class="btn btn-warning btn-sm mx-1"><i class="fas fa-pen-square"></i>
                                    </RouterLink>
                                    <button @click="deleteData(item.id)" class="btn btn-danger btn-sm"><i
                                            class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                            <tr v-else>
                                <td colspan="8" class="text-center py-5">
                                    <p><i class="fas fa-folder-closed fa-3x"></i></p>
                                    <p class="text-muted">{{ isSearching ? 'Data tidak ditemukan' : 'Data masih kosong!'
                                    }}</p>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
                <div class="d-flex justify-content-between">
                    <div class="page">
                        <span>Halaman {{ currentPage }} dari {{ lastPage }}</span>
                    </div>
                    <div class="pagination">
                        <nav aria-label="...">
                            <ul class="pagination">
                                <li class="page-item" :class="{ disabled: currentPage === 1 }">
                                    <button class="page-link" @click="changePage(currentPage + 1)">Previous</button>
                                </li>

                                <li class="page-item" v-for="page in lastPage" :key="page"
                                    :class="{ active: currentPage === page }">
                                    <button class="page-link" @click="changePage(page)">{{ page }}</button>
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