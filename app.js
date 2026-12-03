const { createApp, ref, computed, onMounted } = Vue;

createApp({
  setup() {
    const API_URL = "http://127.0.0.1:8000/api/barang";

    const barangList = ref([]);
    const searchQuery = ref("");
    const sortOrder = ref("asc");
    const isLoading = ref(false);
    const errorMessage = ref("");

    const showModal = ref(false);
    const isEditMode = ref(false);
    const editId = ref(null);
    const isSubmitting = ref(false);
    const formError = ref("");
    const formData = ref({
      nama: "",
      kategori: "",
      jumlah_stok: 0,
      lokasi_gudang: ""
    });

    const filteredBarang = computed(() => {
      const keyword = searchQuery.value.trim().toLowerCase();
      if (!keyword) return barangList.value;

      return barangList.value.filter((item) => {
        const matchNama = item.nama.toLowerCase().includes(keyword);
        const matchKategori = item.kategori.toLowerCase().includes(keyword);
        return matchNama || matchKategori;
      });
    });

    const sortedBarang = computed(() => {
      return [...filteredBarang.value].sort((a, b) => {
        const comparison = a.nama.localeCompare(b.nama, "id", { sensitivity: "base" });
        return sortOrder.value === "asc" ? comparison : -comparison;
      });
    });

    const totalBarang = computed(() => barangList.value.length);

    const stokMenipisDanHabis = computed(() => {
      return barangList.value.filter((item) => item.jumlah_stok <= 10).length;
    });

    const jumlahKategori = computed(() => {
      const daftarKategori = barangList.value.map((item) => item.kategori.trim().toLowerCase());
      return new Set(daftarKategori).size;
    });

    const totalUnit = computed(() => {
      return barangList.value.reduce((acc, item) => acc + Number(item.jumlah_stok || 0), 0);
    });

    const stokPerKategori = computed(() => {
      const totalSemua = totalUnit.value;
      if (totalSemua === 0) return [];

      const grouped = barangList.value.reduce((acc, item) => {
        acc[item.kategori] = (acc[item.kategori] || 0) + item.jumlah_stok;
        return acc;
      }, {});

      return Object.entries(grouped)
        .map(([kategori, total]) => ({
          kategori,
          total,
          persentase: Math.round((total / totalSemua) * 100)
        }))
        .sort((a, b) => b.total - a.total);
    });

    const getStatusLabel = (stok) => {
      if (stok === 0) return "Habis";
      if (stok <= 10) return "Menipis";
      return "Aman";
    };

    const getStatusClass = (stok) => {
      if (stok === 0) return "badge-habis";
      if (stok <= 10) return "badge-menipis";
      return "badge-aman";
    };

    const toggleSort = () => {
      sortOrder.value = sortOrder.value === "asc" ? "desc" : "asc";
    };

    const fetchBarang = async () => {
      isLoading.value = true;
      errorMessage.value = "";
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error(`Gagal mengambil data (HTTP ${response.status})`);
        }
        barangList.value = await response.json();
      } catch (err) {
        errorMessage.value = err.message || "Tidak dapat terhubung ke server FastAPI.";
      } finally {
        isLoading.value = false;
      }
    };

    const bukaModalTambah = () => {
      isEditMode.value = false;
      editId.value = null;
      formError.value = "";
      formData.value = {
        nama: "",
        kategori: "",
        jumlah_stok: 0,
        lokasi_gudang: ""
      };
      showModal.value = true;
    };

    const bukaModalEdit = (item) => {
      isEditMode.value = true;
      editId.value = item.id;
      formError.value = "";
      formData.value = {
        nama: item.nama,
        kategori: item.kategori,
        jumlah_stok: item.jumlah_stok,
        lokasi_gudang: item.lokasi_gudang
      };
      showModal.value = true;
    };

    const tutupModal = () => {
      showModal.value = false;
    };

    const simpanBarang = async () => {
      isSubmitting.value = true;
      formError.value = "";
      try {
        const url = isEditMode.value ? `${API_URL}/${editId.value}` : API_URL;
        const method = isEditMode.value ? "PUT" : "POST";

        const response = await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(formData.value)
        });

        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.detail?.[0]?.msg || errData.detail || "Gagal menyimpan data");
        }

        tutupModal();
        await fetchBarang();
      } catch (err) {
        formError.value = err.message;
      } finally {
        isSubmitting.value = false;
      }
    };

    const hapusBarang = async (id, nama) => {
      const konfirmasi = confirm(`Yakin ingin menghapus "${nama}" dari inventaris?`);
      if (!konfirmasi) return;

      try {
        const response = await fetch(`${API_URL}/${id}`, {
          method: "DELETE"
        });
        if (!response.ok) {
          throw new Error("Gagal menghapus barang di server.");
        }
        await fetchBarang();
      } catch (err) {
        alert(err.message);
      }
    };

    onMounted(() => {
      fetchBarang();
    });

    return {
      barangList,
      searchQuery,
      sortOrder,
      isLoading,
      errorMessage,
      sortedBarang,
      totalBarang,
      stokMenipisDanHabis,
      jumlahKategori,
      totalUnit,
      stokPerKategori,
      showModal,
      isEditMode,
      isSubmitting,
      formData,
      formError,
      getStatusLabel,
      getStatusClass,
      toggleSort,
      fetchBarang,
      bukaModalTambah,
      bukaModalEdit,
      tutupModal,
      simpanBarang,
      hapusBarang
    };
  }
}).mount("#app");