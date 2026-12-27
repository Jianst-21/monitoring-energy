export function mountFooter(container) {
  container.innerHTML = `
    <div class="container footer-grid">
      <div>
        <h2 class="footer-heading">Sumber Data</h2>
        <p class="footer-text">
          <a class="inline-link" href="https://github.com/owid/energy-data" target="_blank" rel="noopener noreferrer">Our World in Data Energy Dataset</a>
          (Ember &amp; Energy Institute), subset 10 negara ASEAN tahun 2000-2024. Nilai kosong ditampilkan apa adanya.
        </p>
      </div>

      <div>
        <h2 class="footer-heading">Satuan</h2>
        <ul class="unit-inline">
          <li><strong>TWh</strong> = 1 miliar kWh</li>
          <li><strong>MtCO2e</strong> = juta ton setara CO2</li>
          <li><strong>gCO2/kWh</strong> = intensitas karbon listrik</li>
        </ul>
      </div>
    </div>
  `;
}
