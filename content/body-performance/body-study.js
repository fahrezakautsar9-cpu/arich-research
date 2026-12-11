const CSV_URL = new URL('./final_deliverables/output_r/validasi_cv_bootstrap.csv', import.meta.url);
const format = (value) => value.toFixed(4).replace('.', ',');
const captions = {
  1: 'Pada pasangan 1, korelasi setelah pemusatan menurut gender lebih rendah. Perubahan struktur peubah dibaca melalui loading pada bagian temuan.',
  2: 'Pada pasangan 2, korelasi setelah pemusatan menurut gender lebih rendah. Pasangan ini menangkap pola lain setelah pasangan pertama.',
  3: 'Pada pasangan 3, korelasi setelah pemusatan menurut gender lebih tinggi. Arah perubahan dapat berbeda antar-pasangan.',
  4: 'Pada pasangan 4, kedua model memiliki korelasi lebih kecil dibanding tiga pasangan sebelumnya. Periksa interval dan validasi rinci untuk membaca kestabilannya.'
};

// The source has quoted model names and numeric fields, with no commas inside fields.
function readPairs(text) {
  const rows = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/).map((line) => line.split(',').map((field) => field.replace(/^"|"$/g, '')));
  const headers = rows.shift();
  const required = ['Model', 'Pasangan', 'Rho_Full', 'Boot_Lo', 'Boot_Hi'];
  if (required.some((header) => !headers.includes(header))) throw new Error('Kolom sumber tidak lengkap.');
  const pairs = new Map();
  for (const cells of rows) {
    const record = Object.fromEntries(headers.map((header, index) => [header, cells[index]]));
    const number = Number(record.Pasangan);
    const model = { Pooled: 'pooled', 'Gender-Adjusted': 'adjusted' }[record.Model];
    const values = { rho: Number(record.Rho_Full?.trim() || NaN), low: Number(record.Boot_Lo?.trim() || NaN), high: Number(record.Boot_Hi?.trim() || NaN) };
    if (!model || !Number.isInteger(number) || number < 1 || number > 4 || Object.values(values).some((value) => !Number.isFinite(value) || value < 0 || value > 1) || values.low > values.high) throw new Error('Nilai sumber tidak valid.');
    if (!pairs.has(number)) pairs.set(number, {});
    const pair = pairs.get(number);
    if (pair[model]) throw new Error('Pasangan sumber berulang.');
    pair[model] = values;
  }
  if (pairs.size !== 4 || [...pairs.values()].some((pair) => !pair.pooled || !pair.adjusted)) throw new Error('Empat pasangan belum lengkap.');
  return pairs;
}

async function enhanceComparison() {
  const control = document.querySelector('.pair-control');
  const select = document.querySelector('#rho-pair');
  const chart = document.querySelector('#rho-chart');
  const status = document.querySelector('#rho-selection-status');
  if (!control || !select || !chart || !status) return;
  control.hidden = false;
  status.textContent = 'Memuat empat pasangan dari tabel sumber.';
  try {
    const response = await fetch(CSV_URL);
    if (!response.ok) throw new Error('Tabel sumber tidak dapat dimuat.');
    const pairs = readPairs(await response.text());
    const render = (number, announce = true) => {
      const pair = pairs.get(number);
      if (!pair) return;
      for (const model of ['pooled', 'adjusted']) {
        const row = chart.querySelector(`[data-rho-model="${model}"]`);
        const value = pair[model];
        row.querySelector('[data-rho-value]').textContent = format(value.rho);
        row.querySelector('[data-rho-bar]').style.width = `${value.rho * 100}%`;
        row.querySelector('[data-rho-interval]').textContent = `${format(value.low)}–${format(value.high)}`;
      }
      const description = `Pasangan ${number}. Gabungan ${format(pair.pooled.rho)}. Setelah pemusatan menurut gender ${format(pair.adjusted.rho)}.`;
      chart.setAttribute('aria-label', `Korelasi kanonik ${description} Skala nol sampai satu. Interval bootstrap 95% gabungan ${format(pair.pooled.low)} sampai ${format(pair.pooled.high)}. Interval setelah pemusatan ${format(pair.adjusted.low)} sampai ${format(pair.adjusted.high)}.`);
      document.querySelector('#rho-pair-label').textContent = `Pasangan kanonik ${number}`;
      document.querySelector('#rho-reading').textContent = captions[number];
      if (announce) status.textContent = description;
    };
    select.disabled = false;
    render(Number(select.value), false);
    status.textContent = '';
    select.addEventListener('change', () => render(Number(select.value)));
  } catch {
    control.hidden = true;
    status.dataset.error = '';
    status.textContent = 'Pilihan pasangan belum tersedia. Pasangan 1 tetap ditampilkan. Seluruh delapan hasil dapat dibaca pada tabel validasi di bawah.';
  }
}

enhanceComparison();

const LOADING_VARIABLES = [
  { id: 'age', source: 'Usia', label: 'Usia', set: 'X', unit: 'tahun' },
  { id: 'height', source: 'Tinggi Badan', label: 'Tinggi badan', set: 'X', unit: 'cm' },
  { id: 'weight', source: 'Berat Badan', label: 'Berat badan', set: 'X', unit: 'kg' },
  { id: 'fat', source: 'Lemak Tubuh', label: 'Lemak tubuh', set: 'X', unit: '%' },
  { id: 'diastolic', source: 'Diastolik', label: 'Diastolik', set: 'X', unit: 'mmHg' },
  { id: 'systolic', source: 'Sistolik', label: 'Sistolik', set: 'X', unit: 'mmHg' },
  { id: 'grip', source: 'Grip Force', label: 'Grip force', set: 'Y', unit: 'kg' },
  { id: 'bend', source: 'Sit & Bend', label: 'Sit & bend', set: 'Y', unit: 'cm' },
  { id: 'situp', source: 'Sit-up', label: 'Sit-up', set: 'Y', unit: 'kali/menit menurut artikel' },
  { id: 'jump', source: 'Broad Jump', label: 'Broad jump', set: 'Y', unit: 'cm' }
];
const loadingSource = (set, model) => new URL(`./final_deliverables/output_r/loading_${set}_${model}.csv`, import.meta.url);
const formatLoading = (value) => `${value < 0 ? '−' : value > 0 ? '+' : ''}${Math.abs(value).toFixed(3).replace('.', ',')}`;

function readLoadings(text, set) {
  const rows = text.replace(/^\uFEFF/, '').trim().split(/\r?\n/).map((line) => line.split(',').map((field) => field.replace(/^"|"$/g, '')));
  const headers = rows.shift();
  const nameIndex = headers.indexOf('Variabel');
  const valueIndex = headers.indexOf(set === 'X' ? 'L_U1' : 'L_V1');
  if (nameIndex < 0 || valueIndex < 0) throw new Error('Kolom loading tidak lengkap.');
  const expected = LOADING_VARIABLES.filter((variable) => variable.set === set);
  const values = new Map();
  for (const row of rows) {
    const name = row[nameIndex];
    const value = Number(row[valueIndex]?.trim() || NaN);
    if (!expected.some((variable) => variable.source === name) || values.has(name) || !Number.isFinite(value) || value < -1 || value > 1) throw new Error('Nilai loading tidak valid.');
    values.set(name, value);
  }
  if (values.size !== expected.length) throw new Error('Peubah loading belum lengkap.');
  return values;
}

async function enhanceLoadingReader() {
  const control = document.querySelector('.loading-control');
  const select = document.querySelector('#loading-variable');
  const status = document.querySelector('#loading-status');
  control.hidden = false;
  status.textContent = 'Memuat loading sepuluh peubah dari tabel sumber.';
  try {
    const sources = await Promise.all(['X', 'Y'].flatMap((set) => ['pooled', 'adj'].map(async (model) => {
      const response = await fetch(loadingSource(set, model));
      if (!response.ok) throw new Error('Tabel loading tidak dapat dimuat.');
      return [`${set}-${model}`, readLoadings(await response.text(), set)];
    })));
    const values = new Map(sources);
    const render = (id, announce = true) => {
      const variable = LOADING_VARIABLES.find((entry) => entry.id === id);
      if (!variable) return;
      const pooled = formatLoading(values.get(`${variable.set}-pooled`).get(variable.source));
      const adjusted = formatLoading(values.get(`${variable.set}-adj`).get(variable.source));
      document.querySelector('#loading-variable-title').textContent = variable.label;
      document.querySelector('#loading-variable-context').textContent = `Set ${variable.set} · satuan pengukuran peubah dalam ${variable.unit}`;
      document.querySelector('#loading-pooled').textContent = pooled;
      document.querySelector('#loading-adjusted').textContent = adjusted;
      const variate = variable.set === 'X' ? 'U₁' : 'V₁';
      document.querySelector('#loading-explanation').textContent = `Untuk ${variable.label.toLowerCase()}, loading adalah korelasi peubah dengan variat ${variate} pada setiap model. Koefisien ini tanpa satuan. Tanda mengikuti orientasi variat dalam analisis.`;
      document.querySelector('#loading-source-pooled').href = loadingSource(variable.set, 'pooled').href;
      document.querySelector('#loading-source-adjusted').href = loadingSource(variable.set, 'adj').href;
      if (announce) status.textContent = `${variable.label}, pasangan 1. Loading gabungan ${pooled}. Setelah pemusatan ${adjusted}.`;
    };
    select.disabled = false;
    render(select.value, false);
    status.textContent = '';
    select.addEventListener('change', () => render(select.value));
  } catch {
    control.hidden = true;
    status.dataset.error = '';
    status.textContent = 'Pilihan peubah belum tersedia. Loading usia tetap ditampilkan. Grafik dan tautan CSV sumber dapat digunakan.';
  }
}

const loadingReader = document.querySelector('#loading-reader');
let loadingReaderStarted = false;
loadingReader?.addEventListener('toggle', () => {
  if (loadingReader.open && !loadingReaderStarted) {
    loadingReaderStarted = true;
    enhanceLoadingReader();
  }
});
