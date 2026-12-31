/** ALET TÜRLERİ. m, sn, °C. Dünya: +x izleyicinin sağı, +y yukarı, +z kameraya. */
import type { Bag, Gpu } from '../ortak/gpu.ts';
import type { Kaynaklar } from '../cizici/boru.ts';
import type { Ek } from '../cizici/cizici.ts';
import type { Fizik } from '../fizik/kur.ts';
import type { GiysiEk } from '../giysi/ek.ts';
import type { Hal } from '../sayfa/hal.ts';
import type { Bolge, Kafa, V3 } from '../sozlesme/kafa.ts';
import type { Kisi } from '../sozlesme/kisi.ts';
import type { Poz } from '../su/bardak.ts';

/** Çocuk payı: 16 altı 1, 18'de 0. Aletlerin bütün yaş sınırları bununla (nazikPay yalnız mimiğin). */
export const cocukPay = (yas: number): number => { const t = Math.max(0, Math.min(1, (18 - yas) / 2)); return t * t * (3 - 2 * t); };
export type AletAd = 'fener' | 'su' | 'fon' | 'tuy';
export type ParcaAd = 'isi' | 'hava' | 'ter' | 'kar' | 'su' | 'bugu' | 'fener' | 'tuy';
export type Yan = 'L' | 'R';
/** hiz 2,2–3,8 m/sn; varis: kestirim, sn */
export interface Atim { hedef: V3; hiz: number; burgu: number; varis: number; tohum: number }
/** agiz, yon: dünya, aletten yüze. guc: 0–1 çalışma. elde: 0–1 kadraja giriş; 0 iken çizilmez, etkilemez. serp: bu karede, ml */
export interface AletHal { ad: AletAd; agiz: V3; yon: V3; nisan: V3; normal: V3 | null; bolge: Bolge | 'goz' | null; yan: Yan; uzak: number; hiz: V3; guc: number; elde: number; su?: { kip: 'bardak' | 'serpinti'; poz: Poz; atis: Atim | null; serp: number } }
export interface AletGoren { isin(x: number, y: number): { o: V3; d: V3 }; vur(o: V3, d: V3): { yer: V3; bolge: Bolge | 'goz'; yan: Yan } | null; normal(yer: V3): V3; bas: V3; sag: V3; ust: V3; ileri: V3; yas: number }
/** kol.ts: aletKoluKur(): AletKolu. Saf; kart ve saat yok. */
export interface AletKolu { sec(ad: AletAd | null, hemen: boolean): void; bas(x: number, y: number, dokunmatik: boolean): void; oyna(x: number, y: number): void; birak(iptal?: boolean): void; cik(): void; teker(kat: number): void; kaydir(dx: number, dy: number): void; adim(dt: number, g: AletGoren): AletHal | null }
/** 0–1, süzülmüş, yaş payı içinde; 21 °C'de hepsi tam 0. konfor −1 üşür … 1 bunalır; ilik: ılık su ya da fönün ısıttığı pay */
export interface IsiHal { C: number; sure: number; konfor: number; al: number; nem: number; ter: number; soluk: number; sol: number; burun: number; tuy: number; bugu: number; titre: number; kar: number; gozyasi: number; ilik: number }
/** isi/isi.ts: isiKur(): Isi. Saf. yerel: yüze değen ılık su ve fön, 0–1 */
export interface Isi { adim(dt: number, hedefC: number, yas: number, yerel: { su: number; fon: number }): IsiHal }
/** Parçaların huya söylediği; sayfa birleştirir, bir kare geç okunur. Yönler dünya. */
export interface AracGirdi { atis?: { varis: number; miktar: number; yan: Yan }; carpti?: { miktar: number; goz: [number, number]; agiz: number }; akis?: number; islak?: number; fon?: { yon: V3; siddet: number; goz: [number, number]; sac: number }; isik?: { yon: V3; lux: [number, number] }; tuy?: { bolge: Bolge; yan: Yan }; yildiz?: V3 | null }
/** x → M x + T; Mo, To: önceki kare (`k.konumH` onundur); v, w: hız, açısal hız; mil: dönme merkezi */
export interface BasHareketi { M: number[][]; T: V3; Mo: number[][]; To: V3; v: V3; w: V3; mil: V3 }
/** cocuk: cocukPay. konum: kapaklı deri köşeleri, baş uzayı. los: 0 tam stüdyo, 1 loş */
export interface AletKare { e: GPUCommandEncoder; dt: number; t: number; fps: number; yas: number; cocuk: number; kol: AletHal | null; isi: IsiHal; hal: Hal; bas: BasHareketi; k: Kaynaklar; konum: GPUBuffer; fizik: Fizik | null; giysi: GiysiEk; los: number; vur(o: V3, d: V3): V3 | null }
/** tepeMs: en ağır anın kart süresi (kademe önceden iner). golge: köşeler yazıldıktan sonra, `isikla`dan önce */
export interface Parca { readonly ad: ParcaAd; readonly etkin: boolean; readonly tepeMs: number; readonly ekler: { ek: Ek; sira: 'opak' | 'ust' | 'son' }[]; golge?(e: GPUCommandEncoder, k: Kaynaklar): void; ac(): Promise<void>; adim(q: AletKare): void; duyu?(): AracGirdi | null; birak(): void; mb(): number }
export type PaylasAd = 'fenerU' | 'fenerG' | 'havaU' | 'havaH' | 'isiH' | 'terH' | 'suEk' | 'damlaEk' | 'damlaNo' | 'kumasEk' | 'islakV';
/** Parçalar arası ortak WGSL */
export interface AletMetin { fener?: string; hava?: string }
/** kafa: dinlenme kopyası, kumaşsız. aralik: k.ucgen'de deri ve göz dizin sayısı; k.vekilU'da kumaş dilimi [ilk, adet]. paylas null: kukla geri konur */
export interface Ortam { g: Gpu; kafa: Kafa; kisi: Kisi; k: Kaynaklar; TEMEL: string; metin: AletMetin; aralik: { deri: number; goz: number; kumas: [number, number] }; paylas(ad: PaylasAd, b: Bag | null): void; parca(ad: ParcaAd): Parca | undefined }
/** src/alet/<ad>/parca.ts `export default` */
export type ParcaKur = (o: Ortam) => Promise<Parca>;
/** yama/*.ts `export const KIL = (m: AletMetin): KilYama | null`. bag: '@bag var …' satırları; gor: işlev adı, (l, p, N, w, t) → görünürlük ('' ise yok) */
export interface KilYama { ad: string; bag: string; kod: string; gor: string; degis: { bul: string; koy: string }[] }
export type AletGiden = { t: 'alet'; ad: AletAd | null; hemen: boolean } | { t: 'aletKaydir'; dx: number; dy: number } | { t: 'aletBas'; basili: boolean } | { t: 'isi'; C: number } | { t: 'agir'; acik: boolean };
/** `aletVar`: tepsideki aletler; `bekler`dekilerin hatları daha derleniyor, her biri bitince `aletKuruldu`. Beklerken seçilen alet hazır olunca kendiliğinden ele gelir. */
export type AletGelen = { t: 'aletVar'; ad: AletAd[]; bekler?: AletAd[]; /** açılamayanlar: düğmesi soluk durur */ olmadi?: AletAd[] } | { t: 'aletKuruldu'; ad: AletAd } | { t: 'aletHazir'; ad: AletAd } | { t: 'aletOlmadi'; ad: AletAd } | { t: 'aletCalisiyor'; acik: boolean } | AletSes;
/** Aletin sesi (src/ses/haber.ts yollar, src/sayfa/ses.ts çalar). fon: guc 0–1, uzak m, yer, yan −1…1 · savur: atış, su `sn` sonra varır · su: yüze dökülenin debisi 0–1 · damla: adet · tik: fenerin düğmesi · dis: titreyen çenenin kapanışı · isi: C, titre, soluk */
export interface AletSes { t: 'aletSes'; ad: 'fon' | 'su' | 'savur' | 'damla' | 'tik' | 'isi' | 'dis'; guc: number; uzak?: number; yer?: 'bos' | 'deri' | 'sac' | 'kumas'; yan?: number; sn?: number; adet?: number; C?: number; titre?: number; soluk?: number }
/** arayuz.ts: aletArayuzu(o: ArayuzOrtam): AletArayuzu */
export interface AletArayuzu { gelen(m: AletGelen): void; yas(y: number): void; kaldir(): void }
export interface ArayuzOrtam { ana: HTMLElement; tuval: HTMLElement; dil: 'tr' | 'en' | 'es' | 'zh' | 'ja' | 'ko'; yolla(m: AletGiden): void; /** Aletin sözü altta açılıyor / kapandı: sayfa kendi sözünü çeker. Dönen: eskisi silinene dek beklenecek süre, ms. */ soz?(acik: boolean): number }
