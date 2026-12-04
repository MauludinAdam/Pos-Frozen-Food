<script setup>
import { getProducts } from '@/services/ProductApi';
import { getSupplierOptions } from '@/services/SupplierApi';
import { getNumberSupplierReturn, getSupplierReturns } from '@/services/SupplierReturnApi';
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

onMounted(() => {
    getData();
    fetchSupplier();
    fetchProduct();
})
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
                <div class="table-scroll">
                    <table class="table table-bordered table-striped">
                        <thead>
                            <tr>
                                <th width="5%">No</th>
                                <th>Kode return</th>
                                <th>Tanggal</th>
                                <th>Supplier</th>
                                <th>Qty</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="(item, index) in supplierReturns" :key="item.id">
                                <td>{{ (currentPage - 1) * perPage + index + 1 }}</td>
                                <td>{{ item.code }}</td>
                                <td>{{ item.return_date }}</td>
                                <td>{{ item.supplier?.name }}</td>
                                <td>{{ item.quantity }}</td>
                                <td>{{ item.total }}</td>
                                <td>{{ item.status }}</td>
                                <td>
                                    <button class="btn btn-warning btn-sm"><i class="fas fa-pen-square"></i></button>
                                    <button class="btn btn-danger btn-sm"><i class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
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