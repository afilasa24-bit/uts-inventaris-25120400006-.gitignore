# uts-inventaris-gitignore
//Mini Dashboard Full-Stack Inventaris Gudang (UTS Web Application Development)
Tech Stack: FastAPI (Python) + Vue 3 (Composition API) + Vanilla CSS
 Ambang Batas (Threshold) Status Stok
Penentuan badge status stok pada dashboard didasarkan pada jumlah unit yang tersedia di gudang:
1. Aman (`jumlah_stok > 10`): Stok barang mencukupi untuk operasional normal dan belum memerlukan pemesanan ulang.
2. Menipis (`1 <= jumlah_stok <= 10`): Stok berada pada batas minimum (safety stock) sehingga tim logistik perlu segera melakukan pengadaan ulang (*restock*).
3. Habis (`jumlah_stok == 0`): Barang kosong di gudang dan tidak dapat didistribusikan.
