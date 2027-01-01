<p align="center"><a href="https://bc253181-coder.github.io/bilkira/?lang=ms"><img src="docs/hero-ms.png" alt="Bilkira: Hantar bil. Tak perlu segan." width="100%"></a></p>

<p align="center">
<b>Tukar hutang orang kepada anda menjadi satu pautan. Mereka boleh bayar, pilih tarikh atau bayar ansuran.</b><br>
Alat percuma, kod sumbernya boleh dilihat, untuk meminta wang anda semula tanpa rasa segan.
</p>

<p align="center">
<a href="https://bc253181-coder.github.io/bilkira/?lang=ms"><b>Buat pautan bil</b></a> ·
<a href="https://bc253181-coder.github.io/bilkira/app/?demo&lang=ms"><b>Cuba papan pemuka</b></a> ·
<a href="#jalankan-bot-peringatan-anda-sendiri"><b>Jalankan bot sendiri</b></a> ·
<a href="README.md"><b>English</b></a> ·
<a href="README.zh-CN.md"><b>华语</b></a>
</p>

<p align="center">
<a href="LICENSE"><img src="https://img.shields.io/badge/licence-MIT%20%2B%20Commons%20Clause-0b6a4b" alt="MIT + Commons Clause"></a>
</p>

<p align="center"><a href="https://bc253181-coder.github.io/bilkira/film/?lang=ms"><img src="docs/film/play-ms.jpg" alt="Tonton filem 80 saat" width="100%"></a><br><a href="https://bc253181-coder.github.io/bilkira/film/?lang=ms"><b>Tonton filem 80 saat</b></a></p>

![Pautan bil dibuat, dibuka dan dijawab](docs/demo.gif)

## Apa yang sudah diuji, dan perlu tahu dahulu

**Bukan untuk untung.** Bilkira ialah projek untuk kebaikan umum: percuma, tiada apa untuk dibeli dan tiada derma.

<p align="center"><a href="https://github.com/bc253181-coder/bilkira/releases/download/v0.1.0/Bilkira_test.mp4"><img src="docs/proof.gif" alt="Ujian: satu bil ujian tertunggak, kemudian peringatan tiba di Telegram" width="320"></a><br><a href="https://github.com/bc253181-coder/bilkira/releases/download/v0.1.0/Bilkira_test.mp4">Muat turun video ujian (23 saat, teks dalam bahasa Cina)</a></p>

Video ini disusun daripada tangkapan skrin sebenar satu ujian, dengan nama dan jumlah rekaan. Ia bukan rakaman skrin berterusan.

- **Sudah diuji:** ujian automatik; bot Telegram sebenar menghantar peringatan bil tertunggak, sekali sahaja, semasa Bilkira berjalan pada sebuah komputer.
- **Belum diuji:** pemasangan satu klik ke Cloudflare, jadi peringatan ketika komputer anda dimatikan belum terbukti.
- **Peringatan dihantar kepada anda.** Orang yang berhutang tidak menerima apa-apa sehingga anda menekan hantar. WhatsApp tidak diautomatikkan.
- **Guna kunci anda sendiri.** Cipta bot sendiri, dan jangan kongsi tokennya.
- **Tiada audit keselamatan pihak ketiga.** Kod ditulis dengan bantuan AI.
- Kami tidak mengendalikan sebarang perkhidmatan atau salinan orang lain: anda yang memasangnya, dan anda bertanggungjawab atas penggunaannya serta peraturan tempatan.
- Teks bahasa Melayu belum disemak oleh penutur asli.

## Mengapa

Kawan anda belum bayar duit makan malam. Anda taip mesej, padam, taip semula, kemudian diam seminggu lagi.

Yang susah bukan mengira hutang, tetapi memintanya. Jadi Bilkira menggantikan mesej itu dengan sekeping bil: untuk apa, berapa, cara bayar, dan empat jawapan jujur untuk pihak satu lagi.

| Mereka tekan | Apa yang berlaku |
|---|---|
| **Bayar sekarang** | Memaparkan kod QR atau butiran bank anda, dan mengingatkan mereka supaya menyemak nama akaun dahulu |
| **Pilih tarikh** | Tiada peringatan sehingga hari itu. Tarikh itu mereka sendiri yang pilih |
| **Bayar ansuran** | Mereka cadangkan ansuran bulanan. Anda terima atau tolak |
| **Jumlah tidak betul** | Peringatan berhenti sehingga perkara itu selesai |

Bilkira sesuai untuk sesiapa yang mahu wangnya kembali tanpa merosakkan hubungan: kawan yang belum bayar duit makan, pelanggan yang lewat membuat bayaran akhir, atau pelanggan tetap yang berhutang di kedai anda.

## Percuma, dan anda jalankan sendiri

Bilkira ialah projek untuk kebaikan umum. Tiada bayaran, tiada versi berbayar, tiada iklan dan tiada butang derma. Tiada siapa mendapat untung daripadanya, termasuk pembuatnya.

- **Anda jalankan sendiri.** Pasang salinan anda sendiri, dengan akaun dan kunci API anda sendiri.
- **Kami tidak mengendalikan apa-apa untuk anda.** Tiada syarikat, tiada khidmat pelanggan dan tiada pelayan pusat. Kami tidak dapat melihat bil anda, tidak menyentuh wang anda, dan tidak mengurus salinan sesiapa.
- **Guna dan ubah, tetapi jangan jual.** Guna untuk diri sendiri atau untuk kutip hutang perniagaan anda sendiri, dan ubah sesuka hati. Anda tidak boleh menjualnya, atau mengenakan bayaran untuk produk atau perkhidmatan yang pada dasarnya ialah perisian ini.

Ia disediakan seadanya, tanpa jaminan. Pembaikan dan jawapan bergantung pada masa lapang sukarelawan.

| | Apa yang diperlukan | Kos |
|---|---|---|
| **Pautan sahaja** | Tiada. Tanpa akaun, tanpa kunci | Percuma |
| **Bot peringatan sendiri** | Akaun Cloudflare, akaun GitHub, kata laluan pilihan anda, dan token bot Telegram jika mahu peringatan di telefon | Pelan percuma cukup untuk kegunaan peribadi |

## Dua cara menggunakannya

**1. Pautan sahaja.** Buka [laman web](https://bc253181-coder.github.io/bilkira/new/?lang=ms), isi nama dan jumlah, kemudian hantar. Bil itu disimpan di dalam pautan, jadi tiada pelayan dan tidak perlu mendaftar. Jawapan mereka kembali kepada anda sebagai mesej WhatsApp, Telegram, SMS atau e-mel. Anda juga boleh menambah enam tarikh peringatan ke dalam kalendar telefon.

**2. Bot peringatan anda sendiri.** Pasang satu salinan dalam akaun Cloudflare anda. Ia menyimpan setiap bil, menukar jadual apabila seseorang memilih tarikh, dan memberitahu anda di Telegram apabila tiba masanya. Mesejnya sudah siap ditulis.

<p align="center"><img src="docs/bill.png" alt="Halaman bil di telefon" width="270"> &nbsp; <img src="docs/date.png" alt="Memilih tarikh bayaran" width="270"> &nbsp; <img src="docs/phone-dashboard.png" alt="Papan pemuka di telefon" width="270"></p>

## Jalankan bot peringatan anda sendiri

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/bc253181-coder/bilkira)

Anda memerlukan akaun percuma [GitHub](https://github.com/signup) dan [Cloudflare](https://dash.cloudflare.com/sign-up).

1. **Dapatkan token Telegram (pilihan, tetapi peringatan sampai melalui Telegram).** Buka [@BotFather](https://t.me/BotFather) di Telegram, hantar `/newbot` dan jawab soalannya. Salin token yang diberikan.
2. **Tekan butang di atas.** Cloudflare menyalin kod ke GitHub anda, membuat pangkalan data dan meminta dua nilai:
   - `ADMIN_PASSWORD`: kata laluan pilihan anda, sekurang-kurangnya 10 aksara.
   - `TELEGRAM_BOT_TOKEN`: token dari langkah 1. Biarkan kosong jika tidak menggunakan Telegram.
3. **Buka `https://<worker-anda>.workers.dev/app/`** dan log masuk.
4. Dalam **tetapan Telegram**, buka bot anda, tekan Start, kemudian kembali dan sahkan.
5. Tambah kod QR atau butiran bank anda, kemudian buat bil pertama.

Langkah melalui baris arahan ada dalam [README bahasa Inggeris](README.md#run-your-own-reminder-bot).

## Cara peringatan berfungsi

- **Dibayar dengan cara lain?** Tekan **Tandakan sudah dibayar** di papan pemuka, atau pada halaman bil semasa anda log masuk, dan sahkan. Peringatan terus berhenti. **Batalkan “sudah dibayar”** jika tersilap. Orang yang berhutang hanya nampak “Saya sudah bayar”.
- **Ansuran kekal pada satu pautan.** Rekod setiap bayaran apabila diterima; pautan yang sama menunjukkan jumlah, sudah dibayar dan baki, dan bertukar kepada sudah dibayar apabila baki sifar. Tiada pautan baharu.
- Kedua-duanya perlukan pemasangan anda sendiri. Pautan daripada halaman percuma tanpa pelayan menyimpan bil di dalam pautan, jadi ia tidak boleh berubah.

- Paling banyak enam peringatan, pada hari ke-0, 3, 7, 14, 21 dan 35 selepas tarikh akhir. Selepas itu ia berhenti.
- Tiga nada: mesra, jelas, rasmi. Nada rasmi pun hanya menyatakan fakta. Tiada ugutan.
- Hanya antara 10:00 pagi hingga 8:00 malam mengikut zon waktu anda, dan tidak lebih tiga kali dalam tujuh hari.
- Jika mereka memilih tarikh, tiada peringatan sehingga hari itu. Jika tarikh itu terlepas, pusingan seterusnya lebih tegas satu tahap.
- Bil yang sudah dibayar, dipertikaikan atau dijeda tidak menghantar apa-apa.

## Mengapa ia tidak menghantar mesej sendiri

Memang sengaja. Bot Telegram [tidak boleh memulakan perbualan](https://core.telegram.org/bots) dengan orang yang belum pernah menghubunginya. [Dasar perniagaan WhatsApp](https://whatsappbusiness.com/policy/) tidak membenarkan kutipan hutang. Jadi Bilkira mengingatkan **anda**. Anda baca mesej itu, ubah jika perlu, dan tekan hantar sendiri melalui WhatsApp, Telegram, SMS, e-mel atau aplikasi lain.

## Data anda

| | Pautan sahaja | Bot sendiri |
|---|---|---|
| Wang | Terus ke akaun anda | Terus ke akaun anda |
| Nama dan jumlah | Di dalam pautan, selepas `#`, yang tidak dihantar oleh pelayar kepada pelayan | Dalam pangkalan data di akaun Cloudflare anda |
| Kata laluan dan token | Tidak diperlukan | Disulitkan dalam akaun Cloudflare anda |
| Penjejakan | Tiada | Tiada |

- **Sesiapa yang ada pautan bil boleh membaca bil itu.** Jangan masukkan perkara yang anda tidak akan tulis dalam sembang.
- Pautan boleh dipalsukan, sama seperti mana-mana permintaan bayaran. Sebab itu halaman bil mengingatkan mereka supaya menyemak nama akaun dalam aplikasi bank sebelum membayar.
- Bilkira tidak dapat melihat bank anda. Apabila seseorang berkata sudah bayar, anda yang semak dan sahkan.

## Apa yang ia tidak boleh buat

Ia tidak boleh memaksa orang yang memang tidak mahu membayar. Ia membantu apabila orang terlupa, segan, atau kesempitan bulan ini. Ia bukan nasihat undang-undang dan bukan untuk syarikat kutipan hutang.

## Soalan

Ini projek untuk dipamerkan, bukan perniagaan. Tiada wang dibelanjakan untuk pelayan atau API. Kami tidak menawarkan khidmat rundingan atau sokongan, dan tidak menyediakan kunci API atau perkhidmatan API.

Buka [isu di GitHub](https://github.com/bc253181-coder/bilkira/issues). Isu boleh dibaca oleh semua orang, jadi jangan tulis nama, nombor telefon, pautan bil atau kunci. Untuk masalah keselamatan, lihat [SECURITY.md](SECURITY.md).

[Lesen MIT dengan Commons Clause](LICENSE): bebas diguna dan diubah, tidak boleh dijual. Fail pihak ketiga disenaraikan dalam [THIRD-PARTY.md](THIRD-PARTY.md).
