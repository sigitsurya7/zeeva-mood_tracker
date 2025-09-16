export default function tanggal() {
    const date = new Date();

    const bulan = [
        'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
        'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];

    return bulan[date.getMonth()] + ' ' + date.getFullYear();
}
