<div align="center">

[English](README.md) · **Türkçe**

</div>

<div align="center">

# Argun Focus

**Tarayıcıda 100 ücretsiz odak aracı: zamanla, sakinleş, planla, zihnini çalıştır.**

[focus.argun.dev](https://focus.argun.dev) · [argun.dev](https://argun.dev)

</div>

---

## Bölümler

| Bölüm | Araç | Örnekler |
|---|---:|---|
| Zaman | 17 | Pomodoro, derin çalışma, akış sayacı, kum saati |
| Sakinlik | 17 | Nefes, mum bakışı, odak gürültüsü, bırak gitsin |
| Plan | 18 | Tek şey, Eisenhower matrisi, kurbağayı ye, zihin boşaltma |
| Antrenman | 19 | Schulte tablosu, Stroop testi, tepki süresi, N-geri |
| Kelime | 11 | Zen yazıcı, hızlı okuyucu, günlük soruları |
| Takip | 11 | Dikkat sayacı, sekme bekçisi, odak serisi |
| Oyun | 7 | Fidget çarkı, kaleydoskop, Newton beşiği |

## Öne çıkanlar

- **Sade ve sessiz:** Reklamsız, dikkat dağıtmayan arayüz.
- **Gizlilik önce:** Her şey tarayıcıda çalışır; verilerin cihazında kalır.
- **İki dil:** Türkçe ve İngilizce.
- **Mobil uyumlu:** Telefonda da aynı rahatlıkla kullanılır.

## Proje yapısı

```
index.html          Ana sayfa
<araç>/index.html   Her araç kendi klasöründe
assets/             Ortak stil, yardımcılar ve araç kataloğu (catalog.js)
legal/              Gizlilik ve kullanım koşulları
build.mjs           Katalogdan araç sayfalarını ve site haritasını üretir
```

## Yerelde çalıştırma

```bash
node build.mjs            # araç sayfalarını üret
python3 -m http.server 8080
```

## Yayın

Dockerfile ile `nginx` üzerinde statik olarak yayınlanır.

---

<div align="center">

Argun tarafından yapıldı · [argun.dev](https://argun.dev)

© Argun. Tüm hakları saklıdır.

</div>
