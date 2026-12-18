const ADMIN_WA = '6289602917800';
const STORAGE_KEY = 'kritahu_cart';

// Daftar Produk Kritahu
const PRODUCTS = [
  {
    id: 'kt-ori-gurih',
    name: 'Kritahu Original Gurih',
    category: 'Original',
    tone: 'original',
    icon: '🍘',
    weight: '150 gr',
    price: 10000,
    desc: 'Keripik tahu susu pilihan digoreng garing dengan racikan bawang putih & ketumbar tradisional.'
  },
  {
    id: 'kt-ori-jeruk',
    name: 'Kritahu Daun Jeruk Wangi',
    category: 'Original',
    tone: 'original',
    icon: '🍃',
    weight: '150 gr',
    price: 12000,
    desc: 'Renyahnya keripik tahu berpadu dengan taburan irisan daun jeruk purut segar yang harum menggoda.'
  },
  {
    id: 'kt-ori-bawang',
    name: 'Kritahu Bawang',
    category: 'Original',
    tone: 'original',
    icon: '🧄',
    weight: '150 gr',
    price: 12000,
    desc: 'Gurih klasik dengan taburan bawang merah goreng yang renyah dan kaya aroma.'
  },
  {
    id: 'kt-pds-balado',
    name: 'Kritahu Balado Pedas Manis',
    category: 'Pedas',
    tone: 'pedas',
    icon: '🌶️',
    weight: '150 gr',
    price: 12000,
    desc: 'Balutan bumbu balado cabai merah asli dengan sentuhan manis gurih yang pas untuk semua lidah.'
  },
  {
    id: 'kt-pds-rawit',
    name: 'Kritahu Cabai Rawit Jeruk',
    category: 'Pedas',
    tone: 'pedas',
    icon: '🔥',
    weight: '150 gr',
    price: 13000,
    desc: 'Sensasi pedas nampol cabai rawit tumbuk berpadu dengan segarnya rempah daun jeruk pilihan.'
  },
  {
    id: 'kt-pds-lava',
    name: 'Kritahu Extra Hot Level 5',
    category: 'Pedas',
    tone: 'pedas',
    icon: '🌋',
    weight: '150 gr',
    price: 14000,
    desc: 'Khusus pecinta pedas ekstrem! Bumbu cabai rawit setan panggang melimpah di setiap kepingan.'
  },
  {
    id: 'kt-pkt-keluarga',
    name: 'Paket Kumpul Keluarga (4 Pouch)',
    category: 'Paket',
    tone: 'paket',
    icon: '🎁',
    weight: '4 × 150 gr',
    price: 42000,
    desc: 'Bundling hemat 4 pouch (2 varian Original + 2 varian Pedas). Cocok untuk camilan santai di rumah.'
  },
  {
    id: 'kt-pkt-komplit',
    name: 'Paket Borong Semua Rasa (6 Pouch)',
    category: 'Paket',
    tone: 'paket',
    icon: '📦',
    weight: '6 × 150 gr',
    price: 62000,
    desc: 'Nikmati seluruh 6 varian rasa terbaik Kritahu dalam satu paket spesial. Lebih hemat & puas!'
  }
];

// Daftar Pilihan Metode Pembayaran beserta Hint Otomatis
const PAYMENTS = [
  {
    id: 'Transfer Bank',
    label: 'Transfer Bank',
    short: 'BCA / Mandiri / BRI',
    icon: '🏦',
    hint: 'Nomor rekening BCA / Mandiri / BRI akan dikirimkan admin lewat WhatsApp setelah pesanan masuk.'
  },
  {
    id: 'QRIS',
    label: 'QRIS',
    short: 'Scan Semua Aplikasi',
    icon: '📱',
    hint: 'Kode QRIS dikirim admin lewat WhatsApp (mendukung semua m-banking & dompet digital).'
  },
  {
    id: 'E-Wallet',
    label: 'E-Wallet',
    short: 'GoPay / OVO / DANA',
    icon: '💳',
    hint: 'Nomor tujuan GoPay, OVO, DANA, atau ShopeePay dikirim admin lewat WhatsApp.'
  },
  {
    id: 'Bayar di Tempat / COD',
    label: 'Bayar di Tempat / COD',
    short: 'Bayar saat barang tiba',
    icon: '🤝',
    hint: 'Siapkan uang tunai pas saat kurir mengantarkan pesanan Kritahu ke alamat Anda.'
  }
];

function kritahuApp() {
  return {
    products: PRODUCTS,
    PAYMENTS: PAYMENTS,
    q: '',
    activeCat: 'Semua',
    cart: {},
    popAnim: false,
    showPreview: false,

    form: {
      name: '',
      address: '',
      note: '',
      payment: ''
    },
    errors: {
      name: '',
      address: '',
      payment: ''
    },

    init() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            const validIds = new Set(this.products.map(p => p.id));
            const cleaned = {};
            for (const [id, qty] of Object.entries(parsed)) {
              const num = parseInt(qty, 10);
              if (validIds.has(id) && num > 0) {
                cleaned[id] = num;
              }
            }
            this.cart = cleaned;
          }
        }
      } catch (e) {
        console.warn('Gagal memuat keranjang dari localStorage:', e);
        this.cart = {};
      }
    },

    saveCart() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.cart));
      } catch (e) {
        console.warn('Gagal menyimpan keranjang ke localStorage:', e);
      }
    },

    triggerPop() {
      this.popAnim = false;
      setTimeout(() => {
        this.popAnim = true;
      }, 10);
      setTimeout(() => {
        this.popAnim = false;
      }, 360);
    },

    get categories() {
      const unique = [...new Set(this.products.map(p => p.category))];
      return ['Semua', ...unique];
    },

    get filteredProducts() {
      const keyword = this.q.trim().toLowerCase();
      return this.products.filter(p => {
        const matchCat = this.activeCat === 'Semua' || p.category === this.activeCat;
        const matchQuery = !keyword ||
          p.name.toLowerCase().includes(keyword) ||
          p.desc.toLowerCase().includes(keyword) ||
          p.category.toLowerCase().includes(keyword);
        return matchCat && matchQuery;
      });
    },

    countByCategory(cat) {
      if (cat === 'Semua') return this.products.length;
      return this.products.filter(p => p.category === cat).length;
    },

    categoryIcon(cat) {
      const map = {
        'Semua': '✨',
        'Original': '🍘',
        'Pedas': '🌶️',
        'Paket': '🎁'
      };
      return map[cat] || '🏷️';
    },

    toneClass(tone) {
      if (tone === 'pedas') return 'tone-pedas';
      if (tone === 'paket') return 'tone-paket';
      return 'tone-original';
    },

    toneBadgeClass(tone) {
      if (tone === 'pedas') return 'tone-badge-pedas';
      if (tone === 'paket') return 'tone-badge-paket';
      return 'tone-badge-original';
    },

    rupiah(amount) {
      const num = Number(amount) || 0;
      return 'Rp' + new Intl.NumberFormat('id-ID').format(num);
    },

    qty(productId) {
      return this.cart[productId] || 0;
    },

    add(productId) {
      const current = this.qty(productId);
      this.cart = {
        ...this.cart,
        [productId]: current + 1
      };
      this.saveCart();
      this.triggerPop();
    },

    dec(productId) {
      const current = this.qty(productId);
      if (current <= 1) {
        const updated = { ...this.cart };
        delete updated[productId];
        this.cart = updated;
      } else {
        this.cart = {
          ...this.cart,
          [productId]: current - 1
        };
      }
      this.saveCart();
      this.triggerPop();
    },

    clearCart() {
      this.cart = {};
      this.saveCart();
      this.triggerPop();
    },

    get items() {
      return Object.entries(this.cart)
        .map(([id, qty]) => {
          const prod = this.products.find(p => p.id === id);
          if (!prod || qty <= 0) return null;
          return {
            ...prod,
            qty: qty,
            subtotal: prod.price * qty
          };
        })
        .filter(Boolean);
    },

    get count() {
      return this.items.reduce((acc, item) => acc + item.qty, 0);
    },

    get total() {
      return this.items.reduce((acc, item) => acc + item.subtotal, 0);
    },

    selectPayment(paymentId) {
      this.form.payment = paymentId;
      if (this.errors.payment) {
        this.errors.payment = '';
      }
    },

    get selectedPaymentHint() {
      if (!this.form.payment) return '';
      const found = this.PAYMENTS.find(p => p.id === this.form.payment);
      return found ? found.hint : '';
    },

    scrollToCheckout() {
      const el = document.getElementById('panel-checkout');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },

    validateForm() {
      this.errors = {
        name: '',
        address: '',
        payment: ''
      };

      let isValid = true;

      if (!this.form.name || this.form.name.trim().length < 2) {
        this.errors.name = 'Nama pemesan wajib diisi (minimal 2 karakter).';
        isValid = false;
      }

      if (!this.form.address || this.form.address.trim().length < 8) {
        this.errors.address = 'Alamat lengkap pengiriman wajib diisi agar kurir tidak nyasar.';
        isValid = false;
      }

      if (!this.form.payment) {
        this.errors.payment = 'Silakan pilih salah satu metode pembayaran di atas.';
        isValid = false;
      }

      return isValid;
    },

    buildWhatsAppMessage() {
      const lines = [
        'Halo Admin *Kritahu* 👋,',
        'Saya ingin memesan Keripik Tahu dengan rincian berikut:',
        '',
        '*📋 DAFTAR PESANAN:*'
      ];

      this.items.forEach((item, idx) => {
        lines.push(`${idx + 1}. *${item.name}* (${item.qty}x ${this.rupiah(item.price)}) = *${this.rupiah(item.subtotal)}*`);
      });

      lines.push('--------------------------------');
      lines.push(`*Total Item:* ${this.count} pcs`);
      lines.push(`*TOTAL TAGIHAN: ${this.rupiah(this.total)}*`);
      lines.push('--------------------------------');
      lines.push('');
      lines.push('*👤 DATA PEMESAN:*');
      lines.push(`• Nama: ${this.form.name.trim() || '-'}`);
      lines.push(`• Alamat: ${this.form.address.trim() || '-'}`);
      lines.push(`• Pembayaran: *${this.form.payment || '-'}*`);
      lines.push(`• Catatan: ${this.form.note.trim() ? this.form.note.trim() : '-'}`);
      lines.push('');
      lines.push('Mohon konfirmasi ketersediaan & total pembayarannya ya kak. Terima kasih! 🙏');

      return lines.join('\n');
    },

    checkout() {
      if (this.count === 0) return;

      if (!this.validateForm()) {
        return;
      }

      const message = this.buildWhatsAppMessage();
      const encodedMessage = encodeURIComponent(message);
      const waUrl = `https://wa.me/${ADMIN_WA}?text=${encodedMessage}`;

      window.open(waUrl, '_blank');
    }
  };
}
