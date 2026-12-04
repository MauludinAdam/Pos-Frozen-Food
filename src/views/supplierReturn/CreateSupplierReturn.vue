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
                <form action="">
                    <div class="card p-3">
                        <h4 class="mb-4"><i class="fas fa-circle-exclamation" style="color: #016630;"></i> Informasi
                            Pengembalian
                        </h4>
                        <div class="row">
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Kode Return</label>
                                    <input type="text" class="form-control" disabled>
                                </div>
                                <div class="form-group">
                                    <label class="mb-2">Supplier</label>
                                    <input type="text" class="form-control" disabled>
                                </div>
                            </div>
                            <div class="col-md-6">
                                <div class="form-group">
                                    <label class="mb-2">Tanggal Return</label>
                                    <input type="date" class="form-control">
                                </div>
                                <div class="form-group">
                                    <label class="mb-2">Penerimaan Barang</label>
                                    <select class="form-control">
                                        <option value="">--- Pilih Penerimaan Barang ---</option>
                                    </select>
                                </div>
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
                                        <th>Product</th>
                                        <th class="text-center">Satuan</th>
                                        <th class="text-center">Diterima</th>
                                        <th class="text-center">Jumlah Pengembalian</th>
                                        <th>Alasan Pengembalian</th>
                                        <th class="text-center">#</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>Sosis Ayam</td>
                                        <td class="text-center">PCS</td>
                                        <td class="text-center">100</td>
                                        <td>
                                            <span>
                                                <input type="number" class="form-control text-center">
                                            </span>
                                        </td>
                                        <td>
                                            <span>
                                                <input type="text" class="form-control" placeholder="Masukkan Alasan">
                                            </span>
                                        </td>
                                        <td width="8%">
                                            <button class="btn btn-outline-danger"><i class="fas fa-trash"></i></button>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                        <div class="add-product text-end">
                            <button class="btn btn-outline-success" style="width: 18%;"><i class="fas fa-plus"></i>
                                Tambah
                                Product</button>
                        </div>
                    </div>
                    <div class="row d-flex gap-3 mx-1">
                        <div class="card p-3" style="width: 35rem; background: #D0FAE5;">
                            <h5 class="mb-3"><i class="fas fa-calculator" style="color: #016630;"></i> Ringkasan
                                Pengembalian</h5>
                            <div class="d-flex justify-content-between">
                                <span class="fw-bold">Total Barang</span>
                                <h4 class="fw-bold" style="color: #016630;">7 PCS</h4>
                            </div>
                            <div class="d-flex justify-content-between">
                                <span class="fw-bold">Total Nilai Return</span>
                                <h4 class="fw-bold" style="color: #016630;">Rp.105.000</h4>
                            </div>
                        </div>
                        <div class="card p-3" style="width: 36rem; background: #D0FAE5;">
                            <label class="fw-bold">Catatan</label>
                            <textarea rows="3" class="form-control" placeholder="Masukkan Catatan"></textarea>
                        </div>
                    </div>
                    <div class="save d-flex gap-2">
                        <RouterLink :to="{ name: 'supplier-return' }" class="btn btn-warning"><i
                                class="fas fa-arrow-left"></i> Kembali</RouterLink>
                        <button class="btn btn-primary"><i class="fas fa-save"></i> Simpan</button>
                    </div>
                </form>
            </div>
        </div>
    </div>
</template>